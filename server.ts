import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

dotenv.config();

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'parkiq_enterprise_jwt_secure_secret_key_2026';

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ----------------------------------------------------
// Database Schema Interfaces (Supabase PostgreSQL)
// ----------------------------------------------------
export interface DbUser {
  user_id: string;
  full_name: string;
  email: string;
  password_hash: string;
  phone_number: string;
  role: 'driver' | 'admin';
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DbVehicle {
  vehicle_id: string;
  user_id: string;
  vehicle_number: string;
  vehicle_type: string;
  vehicle_model: string;
  vehicle_color: string;
  created_at: string;
}

export interface DbParkingSlot {
  slot_id: string;
}

export interface DbParkingStatus {
  status_id: string;
}

export interface DbReservation {
  reservation_id: string;
  user_id: string;
  vehicle_id: string;
  slot_id: string;
  reservation_time?: string;
  reservation_status?: string;
  expected_entry?: string;
  expected_exit?: string;
  created_at?: string;
}

export interface DbParkingEvent {
  event_id: string;
}

// ----------------------------------------------------
// Vehicle Type Normalization for Supabase PostgreSQL
// ----------------------------------------------------
/**
 * Normalizes user-facing vehicle type strings into allowed PostgreSQL vehicle_type values.
 * Allowed database values: 'car' | 'bike' | 'suv' | 'truck' | 'ev' | 'other'
 * 
 * Mapping:
 * - Sedan → car
 * - Hatchback → car
 * - SUV → suv
 * - Truck / Van → truck
 * - Motorcycle → bike
 * - EV / Electric Vehicle → ev
 * - Other → other
 */
export function normalizeVehicleType(type: string): 'car' | 'bike' | 'suv' | 'truck' | 'ev' | 'other' {
  if (!type) return 'other';
  const clean = type.trim().toLowerCase();

  switch (clean) {
    case 'sedan':
    case 'hatchback':
    case 'car':
      return 'car';
    case 'suv':
      return 'suv';
    case 'truck / van':
    case 'truck/van':
    case 'truck':
    case 'van':
      return 'truck';
    case 'motorcycle':
    case 'bike':
    case 'motorbike':
    case 'scooter':
      return 'bike';
    case 'ev / electric vehicle':
    case 'ev / electric':
    case 'ev/electric':
    case 'ev':
    case 'electric':
    case 'electric vehicle':
      return 'ev';
    case 'other':
      return 'other';
    default: {
      if (clean.includes('sedan') || clean.includes('hatchback') || clean.includes('car')) return 'car';
      if (clean.includes('suv')) return 'suv';
      if (clean.includes('truck') || clean.includes('van')) return 'truck';
      if (clean.includes('motorcycle') || clean.includes('bike')) return 'bike';
      if (clean.includes('ev') || clean.includes('electric')) return 'ev';
      return 'other';
    }
  }
}

// ----------------------------------------------------
// Supabase PostgreSQL Database Client Initialization
// ----------------------------------------------------
let supabaseClient: SupabaseClient | null = null;

export const getSupabase = (): SupabaseClient => {
  if (!supabaseClient) {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      throw new Error(
        'Supabase configuration missing: SUPABASE_URL and SUPABASE_ANON_KEY or SUPABASE_SERVICE_ROLE_KEY environment variables must be defined.'
      );
    }

    supabaseClient = createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
  return supabaseClient;
};

// ----------------------------------------------------
// Authentication API Endpoints (/api/v1/auth/*)
// ----------------------------------------------------

// 1. Sign Up Endpoint: POST /api/v1/auth/signup
app.post('/api/v1/auth/signup', async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      fullName,
      email,
      phoneNumber,
      password,
      vehicleNumber,
      vehicleType,
      vehicleModel,
      vehicleColor,
    } = req.body;

    // Strict field validation
    if (
      !fullName ||
      !email ||
      !phoneNumber ||
      !password ||
      !vehicleNumber ||
      !vehicleType ||
      !vehicleModel ||
      !vehicleColor
    ) {
      res.status(400).json({
        success: false,
        error: 'All fields are required (Full Name, Email, Phone, Password, Vehicle Number, Type, Model, and Color).',
      });
      return;
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    if (password.length < 6) {
      res.status(400).json({
        success: false,
        error: 'Password must be at least 6 characters in length.',
      });
      return;
    }

    const supabase = getSupabase();

    // 1. Check if user already exists in PostgreSQL users table using user_id
    const { data: existingUser, error: checkError } = await supabase
      .from('users')
      .select('user_id, email')
      .ilike('email', normalizedEmail)
      .maybeSingle();

    if (checkError && checkError.code !== 'PGRST116') {
      console.error('Supabase query error checking existing user:', checkError);
      res.status(500).json({
        success: false,
        error: `Database error: ${checkError.message}`,
      });
      return;
    }

    if (existingUser) {
      res.status(409).json({
        success: false,
        error: 'Email already exists. Please log in or use a different email address.',
      });
      return;
    }

    // 2. Hash password using bcrypt
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // 3. Insert into Supabase PostgreSQL 'users' table using user_id primary key
    const { data: insertedUser, error: userInsertError } = await supabase
      .from('users')
      .insert({
        full_name: fullName.trim(),
        email: normalizedEmail,
        phone_number: phoneNumber.trim(),
        password_hash: passwordHash,
        role: 'driver',
        is_active: true,
      })
      .select('user_id, full_name, email, phone_number, role, is_active, created_at, updated_at')
      .single();

    if (userInsertError || !insertedUser) {
      console.error('Supabase user insert error:', userInsertError);
      res.status(500).json({
        success: false,
        error: userInsertError?.message || 'Failed to create user record in Supabase.',
      });
      return;
    }

    const userId = insertedUser.user_id;

    // 4. Normalize vehicle type according to Supabase PostgreSQL constraint
    const normalizedVehicleType = normalizeVehicleType(vehicleType);

    // 5. Insert vehicle into Supabase PostgreSQL 'vehicles' table using vehicle_id PK and user_id FK
    const { data: insertedVehicle, error: vehicleInsertError } = await supabase
      .from('vehicles')
      .insert({
        user_id: userId,
        vehicle_number: vehicleNumber.trim().toUpperCase(),
        vehicle_type: normalizedVehicleType,
        vehicle_model: vehicleModel.trim(),
        vehicle_color: vehicleColor.trim(),
      })
      .select('vehicle_id, user_id, vehicle_number, vehicle_type, vehicle_model, vehicle_color, created_at')
      .single();

    if (vehicleInsertError) {
      console.error('Supabase vehicle insert error:', vehicleInsertError);
      // Clean up user record if vehicle insertion failed
      await supabase.from('users').delete().eq('user_id', userId);
      res.status(500).json({
        success: false,
        error: vehicleInsertError.message || 'Failed to register vehicle in Supabase.',
      });
      return;
    }

    // 5. Return success
    res.status(201).json({
      success: true,
      message: 'Account and vehicle registered successfully. Please log in to proceed.',
      user: {
        id: insertedUser.user_id,
        user_id: insertedUser.user_id,
        userId: insertedUser.user_id,
        fullName: insertedUser.full_name,
        email: insertedUser.email,
        phoneNumber: insertedUser.phone_number,
        role: insertedUser.role,
        isActive: insertedUser.is_active,
        createdAt: insertedUser.created_at,
      },
      vehicle: {
        id: insertedVehicle.vehicle_id,
        vehicle_id: insertedVehicle.vehicle_id,
        vehicleId: insertedVehicle.vehicle_id,
        userId: insertedVehicle.user_id,
        user_id: insertedVehicle.user_id,
        vehicleNumber: insertedVehicle.vehicle_number,
        vehicleType: insertedVehicle.vehicle_type,
        vehicleModel: insertedVehicle.vehicle_model,
        vehicleColor: insertedVehicle.vehicle_color,
        createdAt: insertedVehicle.created_at,
      },
    });
  } catch (error: any) {
    console.error('Error during signup:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'An internal server error occurred while processing your registration.',
    });
  }
});

// 2. Login Endpoint: POST /api/v1/auth/login
app.post('/api/v1/auth/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        error: 'Please provide both email address and password.',
      });
      return;
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const supabase = getSupabase();

    // 1. Query users table by email from Supabase PostgreSQL using user_id schema
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('user_id, full_name, email, password_hash, phone_number, role, is_active, created_at, updated_at')
      .ilike('email', normalizedEmail)
      .maybeSingle();

    if (userError || !user) {
      res.status(401).json({
        success: false,
        error: 'Invalid email or password.',
      });
      return;
    }

    // 2. Compare password using bcrypt
    const passwordHash = user.password_hash;
    if (!passwordHash) {
      res.status(401).json({
        success: false,
        error: 'Invalid email or password.',
      });
      return;
    }

    const isPasswordValid = await bcrypt.compare(password, passwordHash);
    if (!isPasswordValid) {
      res.status(401).json({
        success: false,
        error: 'Invalid email or password.',
      });
      return;
    }

    // Query vehicle for this user using user_id FK and vehicle_id PK
    const userId = user.user_id;
    const { data: vehicle } = await supabase
      .from('vehicles')
      .select('vehicle_id, user_id, vehicle_number, vehicle_type, vehicle_model, vehicle_color, created_at')
      .eq('user_id', userId)
      .maybeSingle();

    // 3. Generate JWT Token (expires in 24 hours)
    const userRole = user.role || 'driver';
    const tokenPayload = {
      user_id: userId,
      userId: userId,
      id: userId,
      email: user.email,
      role: userRole,
      fullName: user.full_name || '',
      phoneNumber: user.phone_number || '',
    };

    const token = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: '24h' });

    // 4. Return JWT and role
    res.status(200).json({
      success: true,
      token,
      role: userRole,
      user: {
        id: userId,
        user_id: userId,
        userId: userId,
        email: user.email,
        fullName: user.full_name,
        phoneNumber: user.phone_number,
        role: userRole,
        isActive: user.is_active,
      },
      vehicle: vehicle
        ? {
            id: vehicle.vehicle_id,
            vehicle_id: vehicle.vehicle_id,
            vehicleId: vehicle.vehicle_id,
            userId: vehicle.user_id,
            user_id: vehicle.user_id,
            vehicleNumber: vehicle.vehicle_number,
            vehicleType: vehicle.vehicle_type,
            vehicleModel: vehicle.vehicle_model,
            vehicleColor: vehicle.vehicle_color,
            createdAt: vehicle.created_at,
          }
        : null,
    });
  } catch (error: any) {
    console.error('Error during login:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'An internal server error occurred while processing your login.',
    });
  }
});

// 3. Me / Profile Verification Endpoint: GET /api/v1/auth/me
app.get('/api/v1/auth/me', async (req: Request, res: Response): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      error: 'Authorization header missing or invalid format. Please log in.',
    });
    return;
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    const supabase = getSupabase();

    // Query user by user_id or Email from Supabase PostgreSQL
    let query = supabase
      .from('users')
      .select('user_id, full_name, email, phone_number, role, is_active, created_at, updated_at');
      
    const decodedUserId = decoded.user_id || decoded.userId || decoded.id;
    if (decodedUserId) {
      query = query.eq('user_id', decodedUserId);
    } else if (decoded.email) {
      query = query.ilike('email', decoded.email.toLowerCase());
    }

    const { data: user, error: userError } = await query.maybeSingle();

    if (userError || !user) {
      res.status(401).json({
        success: false,
        error: 'User account not found or session revoked.',
      });
      return;
    }

    const userId = user.user_id;
    const { data: vehicle } = await supabase
      .from('vehicles')
      .select('vehicle_id, user_id, vehicle_number, vehicle_type, vehicle_model, vehicle_color, created_at')
      .eq('user_id', userId)
      .maybeSingle();

    res.status(200).json({
      success: true,
      role: user.role,
      user: {
        id: userId,
        user_id: userId,
        userId: userId,
        email: user.email,
        fullName: user.full_name,
        phoneNumber: user.phone_number,
        role: user.role,
        isActive: user.is_active,
      },
      vehicle: vehicle
        ? {
            id: vehicle.vehicle_id,
            vehicle_id: vehicle.vehicle_id,
            vehicleId: vehicle.vehicle_id,
            userId: vehicle.user_id,
            user_id: vehicle.user_id,
            vehicleNumber: vehicle.vehicle_number,
            vehicleType: vehicle.vehicle_type,
            vehicleModel: vehicle.vehicle_model,
            vehicleColor: vehicle.vehicle_color,
            createdAt: vehicle.created_at,
          }
        : null,
    });
  } catch (err: any) {
    res.status(401).json({
      success: false,
      error:
        err.name === 'TokenExpiredError'
          ? 'JWT session expired. Please log in again.'
          : 'Invalid authentication token.',
    });
  }
});

// ----------------------------------------------------
// Feature 2: Live Parking System Endpoints
// ----------------------------------------------------

// 4. Live Parking Layout Endpoint: GET /api/v1/parking/layout
// Reads directly from Supabase `parking_slots` table
app.get('/api/v1/parking/layout', async (req: Request, res: Response): Promise<void> => {
  const supabaseUrl = process.env.SUPABASE_URL || 'NOT_SET';
  let projectRef = 'UNKNOWN';
  try {
    if (supabaseUrl && supabaseUrl.startsWith('http')) {
      const parsed = new URL(supabaseUrl);
      projectRef = parsed.hostname.split('.')[0];
    }
  } catch (e) {
    projectRef = 'INVALID_URL';
  }

  const queryDescription = "supabase.from('parking_slots').select('slot_id, slot_number, floor, zone, row_number, column_number, slot_type, is_enabled').order('floor', { ascending: true }).order('slot_number', { ascending: true })";
  const tableTarget = 'public.parking_slots';

  try {
    const supabase = getSupabase();

    // Query parking_slots table with exact schema fields from public schema
    const { data: slots, error } = await supabase
      .from('parking_slots')
      .select('slot_id, slot_number, floor, zone, row_number, column_number, slot_type, is_enabled')
      .order('floor', { ascending: true })
      .order('slot_number', { ascending: true });

    const rowCount = slots ? slots.length : 0;

    if (error) {
      console.error('Error fetching parking layout from Supabase:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to retrieve parking slots from database.',
        supabase_error: error,
        debug: {
          query: queryDescription,
          table: tableTarget,
          supabase_url: supabaseUrl,
          project_ref: projectRef,
          rows_returned: rowCount,
          error: error,
        },
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: slots || [],
      slots: slots || [],
      debug: {
        query: queryDescription,
        table: tableTarget,
        supabase_url: supabaseUrl,
        project_ref: projectRef,
        rows_returned: rowCount,
        supabase_error: null,
      },
    });
  } catch (error: any) {
    console.error('Exception in /api/v1/parking/layout:', error);
    console.log('5. Exception Object:', error?.message || error);
    console.log('====================================================');
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error while fetching parking layout.',
      exception: {
        message: error?.message,
        stack: error?.stack,
      },
      debug: {
        query: queryDescription,
        table: tableTarget,
        supabase_url: supabaseUrl,
        project_ref: projectRef,
        rows_returned: 0,
        supabase_error: error?.message || 'Exception during query execution',
      },
    });
  }
});

// 5. Live Parking Status Endpoint: GET /api/v1/parking/status
// Reads directly from Supabase `parking_status` table
app.get('/api/v1/parking/status', async (req: Request, res: Response): Promise<void> => {
  try {
    const supabase = getSupabase();

    // Query parking_status table with exact schema fields
    const { data: statuses, error } = await supabase
      .from('parking_status')
      .select('slot_id, status, last_updated');

    if (error) {
      console.error('Error fetching parking status from Supabase:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to retrieve parking status from database.',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: statuses || [],
      statuses: statuses || [],
    });
  } catch (error: any) {
    console.error('Error in /api/v1/parking/status:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error while fetching parking status.',
    });
  }
});

// ----------------------------------------------------
// Feature 3: Reservation System Endpoints
// ----------------------------------------------------

// 6. Create Reservation Endpoint: POST /api/v1/reservations
app.post('/api/v1/reservations', async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      user_id,
      userId,
      vehicle_id,
      vehicleId,
      slot_id,
      slotId,
      reservation_start,
      reservationStart,
      start_time,
      reservation_end,
      reservationEnd,
      end_time,
    } = req.body;

    const targetUserId = user_id || userId;
    const targetVehicleId = vehicle_id || vehicleId;
    const targetSlotId = slot_id || slotId;
    const targetStart = reservation_start || reservationStart || start_time;
    const targetEnd = reservation_end || reservationEnd || end_time;

    // 1. Validate required fields
    if (!targetUserId || !targetVehicleId || !targetSlotId || !targetStart || !targetEnd) {
      res.status(400).json({
        success: false,
        error: 'All fields are required: user_id, vehicle_id, slot_id, reservation_start, reservation_end.',
      });
      return;
    }

    const supabase = getSupabase();

    // 2. Validate that parking slot exists in parking_slots table
    const { data: slot, error: slotError } = await supabase
      .from('parking_slots')
      .select('slot_id, slot_number, floor, zone, is_enabled')
      .eq('slot_id', targetSlotId)
      .maybeSingle();

    if (slotError) {
      console.error('Error checking parking slot existence:', slotError);
      res.status(500).json({
        success: false,
        error: `Database error verifying parking slot: ${slotError.message}`,
      });
      return;
    }

    if (!slot) {
      res.status(404).json({
        success: false,
        error: `Parking slot not found with slot_id '${targetSlotId}'.`,
      });
      return;
    }

    // 3. Validate that parking slot status is AVAILABLE
    const { data: slotStatus, error: statusError } = await supabase
      .from('parking_status')
      .select('status_id, slot_id, status')
      .eq('slot_id', targetSlotId)
      .maybeSingle();

    if (statusError && statusError.code !== 'PGRST116') {
      console.error('Error checking parking status:', statusError);
      res.status(500).json({
        success: false,
        error: `Database error checking slot status: ${statusError.message}`,
      });
      return;
    }

    if (slotStatus) {
      const currentStatus = String(slotStatus.status || '').toUpperCase();
      if (currentStatus === 'RESERVED' || currentStatus === 'OCCUPIED' || currentStatus === 'MAINTENANCE') {
        res.status(409).json({
          success: false,
          error: `Parking slot ${slot.slot_number || targetSlotId} is currently ${currentStatus} and cannot be reserved.`,
        });
        return;
      }
    }

    // 4. Validate that user does not already have an active reservation (PENDING or CONFIRMED)
    const { data: activeReservations, error: activeResError } = await supabase
      .from('reservations')
      .select('reservation_id, user_id, reservation_status, expected_entry, expected_exit')
      .eq('user_id', targetUserId)
      .in('reservation_status', ['PENDING', 'CONFIRMED']);

    if (activeResError && activeResError.code !== 'PGRST116') {
      console.warn('Warning checking active reservations for user:', activeResError);
    }

    if (activeReservations && activeReservations.length > 0) {
      res.status(409).json({
        success: false,
        error: 'User already has an active reservation. Each user is limited to one active reservation.',
      });
      return;
    }

    // 5. Insert new reservation record into `reservations` table
    const reservationTimeIso = new Date().toISOString();
    const expectedEntryIso = new Date(targetStart).toISOString();
    const expectedExitIso = new Date(targetEnd).toISOString();

    const insertPayload = {
      user_id: targetUserId,
      vehicle_id: targetVehicleId,
      slot_id: targetSlotId,
      reservation_time: reservationTimeIso,
      expected_entry: expectedEntryIso,
      expected_exit: expectedExitIso,
      reservation_status: 'PENDING',
    };

    const { data: insertedReservation, error: insertError } = await supabase
      .from('reservations')
      .insert(insertPayload)
      .select()
      .maybeSingle();

    if (insertError) {
      console.error('Error inserting reservation into database:', insertError);
      res.status(500).json({
        success: false,
        error: insertError.message || 'Failed to create reservation record in database.',
      });
      return;
    }

    // 6. Update `parking_status` from AVAILABLE -> RESERVED
    const nowIso = new Date().toISOString();
    if (slotStatus?.status_id) {
      await supabase
        .from('parking_status')
        .update({
          status: 'RESERVED',
          last_updated: nowIso,
        })
        .eq('slot_id', targetSlotId);
    } else {
      await supabase
        .from('parking_status')
        .insert({
          slot_id: targetSlotId,
          status: 'RESERVED',
          last_updated: nowIso,
        });
    }

    const reservationResult = insertedReservation || {
      reservation_id: `res-${Date.now()}`,
      ...insertPayload,
      reservation_start: targetStart,
      reservation_end: targetEnd,
      created_at: nowIso,
    };

    res.status(201).json({
      success: true,
      reservation: {
        ...reservationResult,
        reservation_start: targetStart,
        reservation_end: targetEnd,
      },
      message: 'Reservation created successfully.',
    });
  } catch (error: any) {
    console.error('Exception in POST /api/v1/reservations:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error while creating reservation.',
    });
  }
});

// ----------------------------------------------------
// 7. Gate Entry Simulation Endpoint: POST /api/v1/gate/entry
// ----------------------------------------------------
app.post('/api/v1/gate/entry', async (req: Request, res: Response): Promise<void> => {
  try {
    const supabase = getSupabase();
    const { reservation_id, user_id, slot_id } = req.body;

    if (!reservation_id && !user_id && !slot_id) {
      res.status(400).json({
        success: false,
        error: 'At least one identifier (reservation_id, user_id, or slot_id) is required for gate entry.',
      });
      return;
    }

    // 1. Fetch the reservation
    let query = supabase.from('reservations').select('*');
    if (reservation_id) {
      query = query.eq('reservation_id', reservation_id);
    } else if (user_id && slot_id) {
      query = query.eq('user_id', user_id).eq('slot_id', slot_id);
    } else if (slot_id) {
      query = query.eq('slot_id', slot_id);
    } else if (user_id) {
      query = query.eq('user_id', user_id);
    }

    const { data: reservations, error: resError } = await query
      .order('created_at', { ascending: false })
      .limit(1);

    if (resError) {
      console.error('Error querying reservation for gate entry:', resError);
      res.status(500).json({
        success: false,
        error: 'Database error querying reservation record.',
      });
      return;
    }

    const targetReservation = reservations && reservations.length > 0 ? reservations[0] : null;

    if (!targetReservation) {
      res.status(404).json({
        success: false,
        error: 'Reservation record not found for the provided details.',
      });
      return;
    }

    // 2. Validate that reservation exists and reservation_status = 'PENDING'
    if (targetReservation.reservation_status !== 'PENDING') {
      res.status(400).json({
        success: false,
        error: `Gate entry requires reservation in PENDING status. Current status is '${targetReservation.reservation_status}'.`,
      });
      return;
    }

    const targetSlotId = slot_id || targetReservation.slot_id;
    const targetReservationId = targetReservation.reservation_id;

    // 3. Validate that parking_status.status = 'RESERVED'
    const { data: slotStatus, error: slotStatusError } = await supabase
      .from('parking_status')
      .select('status_id, slot_id, status')
      .eq('slot_id', targetSlotId)
      .maybeSingle();

    if (slotStatusError && slotStatusError.code !== 'PGRST116') {
      console.warn('Warning checking parking status:', slotStatusError);
    }

    if (!slotStatus || slotStatus.status !== 'RESERVED') {
      res.status(400).json({
        success: false,
        error: `Slot must be in RESERVED state for gate clearance. Current slot status is '${slotStatus?.status || 'UNKNOWN'}'.`,
      });
      return;
    }

    const currentUtcTimestamp = new Date().toISOString();

    // 4. Update the reservation:
    //    - reservation_status = 'CONFIRMED'
    //    - actual_entry = current UTC timestamp
    const { data: updatedReservationDb, error: updateResError } = await supabase
      .from('reservations')
      .update({
        reservation_status: 'CONFIRMED',
        actual_entry: currentUtcTimestamp,
      })
      .eq('reservation_id', targetReservationId)
      .select()
      .maybeSingle();

    if (updateResError) {
      console.error('Error updating reservation in database:', updateResError);
    }

    const updatedReservation = {
      ...(updatedReservationDb || targetReservation),
      reservation_status: 'CONFIRMED',
      actual_entry: currentUtcTimestamp,
    };

    // 5. Update parking_status:
    //    - status = 'OCCUPIED'
    //    - last_updated = current UTC timestamp
    let updatedParkingStatus: any = null;
    let psResponseData: any = null;
    let psResponseError: any = null;

    if (slotStatus?.status_id) {
      const { data: psDb, error: psUpdateErr } = await supabase
        .from('parking_status')
        .update({
          status: 'OCCUPIED',
          last_updated: currentUtcTimestamp,
        })
        .eq('slot_id', targetSlotId)
        .select()
        .maybeSingle();

      psResponseData = psDb;
      psResponseError = psUpdateErr;
      console.log('parking_status UPDATE Supabase response - data:', psDb, 'error:', psUpdateErr);

      if (psUpdateErr) {
        console.error('Error updating parking status to OCCUPIED:', psUpdateErr);
        res.status(500).json({
          success: false,
          supabase_error: psUpdateErr,
        });
        return;
      }
      updatedParkingStatus = psDb || {
        status_id: slotStatus.status_id,
        slot_id: targetSlotId,
        status: 'OCCUPIED',
        last_updated: currentUtcTimestamp,
      };
    } else {
      const { data: psInserted, error: psInsertErr } = await supabase
        .from('parking_status')
        .insert({
          slot_id: targetSlotId,
          status: 'OCCUPIED',
          last_updated: currentUtcTimestamp,
        })
        .select()
        .maybeSingle();

      psResponseData = psInserted;
      psResponseError = psInsertErr;
      console.log('parking_status INSERT Supabase response - data:', psInserted, 'error:', psInsertErr);

      if (psInsertErr) {
        console.error('Error inserting parking status as OCCUPIED:', psInsertErr);
        res.status(500).json({
          success: false,
          supabase_error: psInsertErr,
        });
        return;
      }
      updatedParkingStatus = psInserted || {
        slot_id: targetSlotId,
        status: 'OCCUPIED',
        last_updated: currentUtcTimestamp,
      };
    }

    // 6. Return HTTP 200 with the updated reservation and parking status
    res.status(200).json({
      success: true,
      message: 'Gate barrier opened successfully. Vehicle entry recorded.',
      actual_entry: currentUtcTimestamp,
      reservation: updatedReservation,
      parking_status: updatedParkingStatus,
    });
  } catch (error: any) {
    console.error('Exception in POST /api/v1/gate/entry:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error processing gate barrier entry.',
    });
  }
});

// ----------------------------------------------------
// 8. Gate Exit Simulation Endpoint: POST /api/v1/gate/exit
// ----------------------------------------------------
app.post('/api/v1/gate/exit', async (req: Request, res: Response): Promise<void> => {
  try {
    const supabase = getSupabase();
    const { reservation_id, user_id, slot_id } = req.body;

    // 1. At least one identifier must be provided.
    if (!reservation_id && !user_id && !slot_id) {
      res.status(400).json({
        success: false,
        error: 'At least one identifier (reservation_id, user_id, or slot_id) is required for gate exit.',
      });
      return;
    }

    // 2. Find the latest reservation using reservation_id OR (user_id + slot_id) OR slot_id OR user_id.
    let query = supabase.from('reservations').select('*');
    if (reservation_id) {
      query = query.eq('reservation_id', reservation_id);
    } else if (user_id && slot_id) {
      query = query.eq('user_id', user_id).eq('slot_id', slot_id);
    } else if (slot_id) {
      query = query.eq('slot_id', slot_id);
    } else if (user_id) {
      query = query.eq('user_id', user_id);
    }

    const { data: reservations, error: resError } = await query
      .order('created_at', { ascending: false })
      .limit(1);

    if (resError) {
      console.error('Error querying reservation for gate exit:', resError);
      res.status(500).json({
        success: false,
        error: 'Database error querying reservation record.',
      });
      return;
    }

    const targetReservation = reservations && reservations.length > 0 ? reservations[0] : null;

    // 3. Return 404 if no reservation exists.
    if (!targetReservation) {
      res.status(404).json({
        success: false,
        error: 'Reservation record not found for the provided details.',
      });
      return;
    }

    // 4. Reservation must have reservation_status = 'CONFIRMED'. Otherwise return HTTP 400.
    if (targetReservation.reservation_status !== 'CONFIRMED') {
      res.status(400).json({
        success: false,
        error: `Gate exit requires reservation in CONFIRMED status. Current status is '${targetReservation.reservation_status}'.`,
      });
      return;
    }

    const targetSlotId = slot_id || targetReservation.slot_id;
    const targetReservationId = targetReservation.reservation_id;

    // 5. Find parking_status for the slot.
    const { data: slotStatus, error: slotStatusError } = await supabase
      .from('parking_status')
      .select('status_id, slot_id, status')
      .eq('slot_id', targetSlotId)
      .maybeSingle();

    if (slotStatusError && slotStatusError.code !== 'PGRST116') {
      console.warn('Warning checking parking status for gate exit:', slotStatusError);
    }

    // 6. parking_status.status must equal 'OCCUPIED'. Otherwise return HTTP 400.
    if (!slotStatus || slotStatus.status !== 'OCCUPIED') {
      res.status(400).json({
        success: false,
        error: `Slot must be in OCCUPIED state for gate exit. Current slot status is '${slotStatus?.status || 'UNKNOWN'}'.`,
      });
      return;
    }

    // 7. Store current UTC timestamp as actual_exit.
    const currentUtcTimestamp = new Date().toISOString();

    // 8. Update reservations:
    //    reservation_status = 'COMPLETED'
    //    actual_exit = current UTC timestamp
    const { data: updatedReservationDb, error: updateResError } = await supabase
      .from('reservations')
      .update({
        reservation_status: 'COMPLETED',
        actual_exit: currentUtcTimestamp,
      })
      .eq('reservation_id', targetReservationId)
      .select()
      .maybeSingle();

    if (updateResError) {
      console.error('Error updating reservation in database for gate exit:', updateResError);
    }

    const updatedReservation = {
      ...(updatedReservationDb || targetReservation),
      reservation_status: 'COMPLETED',
      actual_exit: currentUtcTimestamp,
    };

    // 9. Update parking_status:
    //    status = 'AVAILABLE'
    //    last_updated = current UTC timestamp
    let updatedParkingStatus: any = null;

    if (slotStatus?.status_id) {
      const { data: psDb, error: psUpdateErr } = await supabase
        .from('parking_status')
        .update({
          status: 'AVAILABLE',
          last_updated: currentUtcTimestamp,
        })
        .eq('slot_id', targetSlotId)
        .select()
        .maybeSingle();

      if (psUpdateErr) {
        console.error('Error updating parking status to AVAILABLE:', psUpdateErr);
        res.status(500).json({
          success: false,
          supabase_error: psUpdateErr,
        });
        return;
      }
      updatedParkingStatus = psDb || {
        status_id: slotStatus.status_id,
        slot_id: targetSlotId,
        status: 'AVAILABLE',
        last_updated: currentUtcTimestamp,
      };
    } else {
      const { data: psInserted, error: psInsertErr } = await supabase
        .from('parking_status')
        .insert({
          slot_id: targetSlotId,
          status: 'AVAILABLE',
          last_updated: currentUtcTimestamp,
        })
        .select()
        .maybeSingle();

      if (psInsertErr) {
        console.error('Error inserting parking status as AVAILABLE:', psInsertErr);
        res.status(500).json({
          success: false,
          supabase_error: psInsertErr,
        });
        return;
      }
      updatedParkingStatus = psInserted || {
        slot_id: targetSlotId,
        status: 'AVAILABLE',
        last_updated: currentUtcTimestamp,
      };
    }

    // 10. Return HTTP 200
    res.status(200).json({
      success: true,
      message: 'Gate exit completed successfully.',
      actual_exit: currentUtcTimestamp,
      reservation: updatedReservation,
      parking_status: updatedParkingStatus,
    });
  } catch (error: any) {
    console.error('Exception in POST /api/v1/gate/exit:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error processing gate exit.',
    });
  }
});

// ----------------------------------------------------
// Feature 6: Admin Dashboard Backend Endpoints (/api/v1/admin/*)
// ----------------------------------------------------

/**
 * 1. GET /api/v1/admin/dashboard
 * Return:
 * {
 *   total_slots,
 *   available_slots,
 *   reserved_slots,
 *   occupied_slots,
 *   today's_entries,
 *   today's_exits
 * }
 */
app.get('/api/v1/admin/dashboard', async (req: Request, res: Response): Promise<void> => {
  try {
    const supabase = getSupabase();

    // 1. Fetch total parking slots
    const { data: slots, error: slotsError } = await supabase
      .from('parking_slots')
      .select('slot_id, is_enabled');

    if (slotsError) {
      console.error('Error querying parking slots for admin dashboard:', slotsError);
      res.status(500).json({
        success: false,
        error: slotsError.message || 'Database error querying parking slots.',
      });
      return;
    }

    const total_slots = slots ? slots.length : 0;

    // 2. Fetch parking status
    const { data: statuses, error: statusError } = await supabase
      .from('parking_status')
      .select('slot_id, status');

    if (statusError) {
      console.error('Error querying parking status for admin dashboard:', statusError);
      res.status(500).json({
        success: false,
        error: statusError.message || 'Database error querying parking status.',
      });
      return;
    }

    const statusMap = new Map<string, string>();
    if (statuses) {
      for (const st of statuses) {
        statusMap.set(st.slot_id, (st.status || 'AVAILABLE').toUpperCase());
      }
    }

    let occupied_slots = 0;
    let reserved_slots = 0;
    let available_slots = 0;

    if (slots) {
      for (const slot of slots) {
        const status = statusMap.get(slot.slot_id) || 'AVAILABLE';
        if (status === 'OCCUPIED') {
          occupied_slots++;
        } else if (status === 'RESERVED') {
          reserved_slots++;
        } else {
          available_slots++;
        }
      }
    }

    // 3. Compute today's entries and exits (UTC)
    const todayStart = new Date();
    todayStart.setUTCHours(0, 0, 0, 0);
    const todayStartIso = todayStart.toISOString();

    // Query reservations with actual_entry today
    const { data: todayEntryReservations, error: entryError } = await supabase
      .from('reservations')
      .select('reservation_id, actual_entry')
      .gte('actual_entry', todayStartIso);

    if (entryError) {
      console.warn('Warning querying today entries for admin dashboard:', entryError);
    }

    const todays_entries = todayEntryReservations ? todayEntryReservations.length : 0;

    // Query reservations with actual_exit today
    const { data: todayExitReservations, error: exitError } = await supabase
      .from('reservations')
      .select('reservation_id, actual_exit')
      .gte('actual_exit', todayStartIso);

    if (exitError) {
      console.warn('Warning querying today exits for admin dashboard:', exitError);
    }

    const todays_exits = todayExitReservations ? todayExitReservations.length : 0;

    res.status(200).json({
      success: true,
      total_slots,
      available_slots,
      reserved_slots,
      occupied_slots,
      "today's_entries": todays_entries,
      "today's_exits": todays_exits,
      todays_entries,
      todays_exits,
      today_entries: todays_entries,
      today_exits: todays_exits,
    });
  } catch (error: any) {
    console.error('Exception in GET /api/v1/admin/dashboard:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error fetching admin dashboard metrics.',
    });
  }
});

/**
 * 2. GET /api/v1/admin/reservations
 * Return all reservations ordered by created_at DESC.
 * Include:
 * - reservation_id
 * - user_id
 * - vehicle_id
 * - slot_id
 * - reservation_status
 * - reservation_time
 * - expected_entry
 * - actual_entry
 * - expected_exit
 * - actual_exit
 * - created_at
 */
app.get('/api/v1/admin/reservations', async (req: Request, res: Response): Promise<void> => {
  try {
    const supabase = getSupabase();

    const { data: reservations, error } = await supabase
      .from('reservations')
      .select(
        'reservation_id, user_id, vehicle_id, slot_id, reservation_status, reservation_time, expected_entry, actual_entry, expected_exit, actual_exit, created_at'
      )
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching admin reservations:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Database error fetching reservations.',
      });
      return;
    }

    res.status(200).json({
      success: true,
      count: reservations ? reservations.length : 0,
      reservations: reservations || [],
      data: reservations || [],
    });
  } catch (error: any) {
    console.error('Exception in GET /api/v1/admin/reservations:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error fetching reservations.',
    });
  }
});

/**
 * 3. GET /api/v1/admin/live-slots
 * Return every parking slot joined with parking_status.
 */
app.get('/api/v1/admin/live-slots', async (req: Request, res: Response): Promise<void> => {
  try {
    const supabase = getSupabase();

    // 1. Fetch all parking slots
    const { data: slots, error: slotsError } = await supabase
      .from('parking_slots')
      .select('*')
      .order('floor', { ascending: true })
      .order('slot_number', { ascending: true });

    if (slotsError) {
      console.error('Error fetching parking slots for live-slots:', slotsError);
      res.status(500).json({
        success: false,
        error: slotsError.message || 'Database error fetching parking slots.',
      });
      return;
    }

    // 2. Fetch all parking status entries
    const { data: statuses, error: statusError } = await supabase
      .from('parking_status')
      .select('*');

    if (statusError) {
      console.error('Error fetching parking status for live-slots:', statusError);
      res.status(500).json({
        success: false,
        error: statusError.message || 'Database error fetching parking status.',
      });
      return;
    }

    const statusMap = new Map<string, any>();
    if (statuses) {
      for (const st of statuses) {
        statusMap.set(st.slot_id, st);
      }
    }

    // Join each slot with parking_status
    const liveSlots = (slots || []).map((slot) => {
      const statusRecord = statusMap.get(slot.slot_id);
      return {
        slot_id: slot.slot_id,
        slot_number: slot.slot_number,
        floor: slot.floor,
        zone: slot.zone,
        row_number: slot.row_number,
        column_number: slot.column_number,
        slot_type: slot.slot_type,
        is_enabled: slot.is_enabled,
        status_id: statusRecord?.status_id || null,
        status: statusRecord?.status || 'AVAILABLE',
        last_updated: statusRecord?.last_updated || null,
        parking_status: statusRecord || {
          slot_id: slot.slot_id,
          status: 'AVAILABLE',
          last_updated: null,
        },
      };
    });

    res.status(200).json({
      success: true,
      count: liveSlots.length,
      slots: liveSlots,
      data: liveSlots,
    });
  } catch (error: any) {
    console.error('Exception in GET /api/v1/admin/live-slots:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error fetching live parking slots.',
    });
  }
});

/**
 * 4. GET /api/v1/admin/vehicles
 * Return vehicles currently parked.
 * A vehicle is currently parked when:
 * reservation_status = 'CONFIRMED'
 * AND
 * parking_status.status = 'OCCUPIED'
 */
app.get('/api/v1/admin/vehicles', async (req: Request, res: Response): Promise<void> => {
  try {
    const supabase = getSupabase();

    // 1. Fetch active reservations where reservation_status = 'CONFIRMED'
    const { data: confirmedReservations, error: resError } = await supabase
      .from('reservations')
      .select(
        'reservation_id, user_id, vehicle_id, slot_id, reservation_status, reservation_time, expected_entry, actual_entry, expected_exit, actual_exit, created_at'
      )
      .eq('reservation_status', 'CONFIRMED');

    if (resError) {
      console.error('Error fetching confirmed reservations for admin vehicles:', resError);
      res.status(500).json({
        success: false,
        error: resError.message || 'Database error querying reservations.',
      });
      return;
    }

    if (!confirmedReservations || confirmedReservations.length === 0) {
      res.status(200).json({
        success: true,
        count: 0,
        vehicles: [],
        data: [],
      });
      return;
    }

    // 2. Fetch parking_status for these slots
    const slotIds = confirmedReservations.map((r) => r.slot_id).filter(Boolean);
    const { data: slotStatuses, error: statusError } = await supabase
      .from('parking_status')
      .select('status_id, slot_id, status, last_updated')
      .in('slot_id', slotIds);

    if (statusError) {
      console.warn('Warning querying parking status for admin vehicles:', statusError);
    }

    const occupiedSlotMap = new Map<string, any>();
    if (slotStatuses) {
      for (const st of slotStatuses) {
        if ((st.status || '').toUpperCase() === 'OCCUPIED') {
          occupiedSlotMap.set(st.slot_id, st);
        }
      }
    }

    // Filter to only those reservations whose slot has parking_status.status = 'OCCUPIED'
    const parkedReservations = confirmedReservations.filter((r) => occupiedSlotMap.has(r.slot_id));

    if (parkedReservations.length === 0) {
      res.status(200).json({
        success: true,
        count: 0,
        vehicles: [],
        data: [],
      });
      return;
    }

    // 3. Fetch vehicle details, user details, and parking slot details for parked vehicles
    const vehicleIds = parkedReservations.map((r) => r.vehicle_id).filter(Boolean);
    const userIds = parkedReservations.map((r) => r.user_id).filter(Boolean);

    const [{ data: vehicles }, { data: users }, { data: slots }] = await Promise.all([
      supabase.from('vehicles').select('*').in('vehicle_id', vehicleIds),
      supabase.from('users').select('user_id, full_name, email, phone_number').in('user_id', userIds),
      supabase.from('parking_slots').select('*').in('slot_id', slotIds),
    ]);

    const vehicleMap = new Map<string, any>();
    if (vehicles) {
      for (const v of vehicles) {
        vehicleMap.set(v.vehicle_id, v);
      }
    }

    const userMap = new Map<string, any>();
    if (users) {
      for (const u of users) {
        userMap.set(u.user_id, u);
      }
    }

    const slotMap = new Map<string, any>();
    if (slots) {
      for (const s of slots) {
        slotMap.set(s.slot_id, s);
      }
    }

    const parkedVehicles = parkedReservations.map((resItem) => {
      const v = vehicleMap.get(resItem.vehicle_id);
      const u = userMap.get(resItem.user_id);
      const s = slotMap.get(resItem.slot_id);
      const ps = occupiedSlotMap.get(resItem.slot_id);

      return {
        vehicle_id: resItem.vehicle_id,
        vehicle_number: v?.vehicle_number || 'UNKNOWN',
        vehicle_type: v?.vehicle_type || 'car',
        vehicle_model: v?.vehicle_model || '',
        vehicle_color: v?.vehicle_color || '',
        user_id: resItem.user_id,
        user_name: u?.full_name || '',
        user_email: u?.email || '',
        user_phone: u?.phone_number || '',
        slot_id: resItem.slot_id,
        slot_number: s?.slot_number || '',
        floor: s?.floor || '',
        zone: s?.zone || '',
        reservation_id: resItem.reservation_id,
        reservation_status: resItem.reservation_status,
        actual_entry: resItem.actual_entry,
        expected_exit: resItem.expected_exit,
        parking_status: ps?.status || 'OCCUPIED',
        last_updated: ps?.last_updated || null,
        created_at: resItem.created_at,
      };
    });

    res.status(200).json({
      success: true,
      count: parkedVehicles.length,
      vehicles: parkedVehicles,
      data: parkedVehicles,
    });
  } catch (error: any) {
    console.error('Exception in GET /api/v1/admin/vehicles:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error fetching parked vehicles.',
    });
  }
});

/**
 * 5. GET /api/v1/admin/users
 * Read all users from public.users ordered by full_name ASC.
 * Calculate vehiclesCount for each user by counting rows in public.vehicles.
 */
app.get('/api/v1/admin/users', async (req: Request, res: Response): Promise<void> => {
  try {
    const supabase = getSupabase();

    // 1. Fetch users from public.users ordered by full_name ASC
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('user_id, full_name, email, phone_number, role, is_active')
      .order('full_name', { ascending: true });

    if (usersError) {
      console.error('Error querying users in GET /api/v1/admin/users:', usersError);
      res.status(500).json({
        success: false,
        error: usersError.message || 'Database error querying users.',
      });
      return;
    }

    // 2. Fetch vehicles to count per user
    const { data: vehicles, error: vehiclesError } = await supabase
      .from('vehicles')
      .select('user_id');

    if (vehiclesError) {
      console.error('Error querying vehicles in GET /api/v1/admin/users:', vehiclesError);
      res.status(500).json({
        success: false,
        error: vehiclesError.message || 'Database error querying vehicles.',
      });
      return;
    }

    const vehicleCountMap = new Map<string, number>();
    if (vehicles) {
      for (const v of vehicles) {
        if (v.user_id) {
          vehicleCountMap.set(v.user_id, (vehicleCountMap.get(v.user_id) || 0) + 1);
        }
      }
    }

    // 3. Format response according to requirements
    const formattedUsers = (users || []).map((user) => ({
      id: user.user_id,
      name: user.full_name || '',
      email: user.email || '',
      role: user.role || 'driver',
      lastActive: 'Unknown',
      vehiclesCount: vehicleCountMap.get(user.user_id) || 0,
      isOnline: false,
      phoneNumber: user.phone_number || '',
      isActive: user.is_active !== undefined ? user.is_active : true,
    }));

    res.status(200).json({
      success: true,
      users: formattedUsers,
    });
  } catch (error: any) {
    console.error('Exception in GET /api/v1/admin/users:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error fetching admin users.',
    });
  }
});

// Health check endpoint
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'ParkIQ Supabase Auth Engine',
    database: 'Supabase PostgreSQL',
    timestamp: new Date().toISOString(),
  });
});

// ----------------------------------------------------
// Vite & Static Asset Handling
// ----------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ParkIQ Server running on port ${PORT}`);
  });
}

startServer();
