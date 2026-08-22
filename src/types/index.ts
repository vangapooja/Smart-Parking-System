/**
 * ParkIQ Types & Interface Definitions
 * Prepared for future API & Microsoft Fabric integration.
 */

export type UserRole = 'driver' | 'admin' | null;

export interface SignupData {
  fullName: string;
  email: string;
  phoneNumber: string;
  password: string;
  confirmPassword?: string;
  vehicleNumber: string;
  vehicleType: string;
  vehicleModel: string;
  vehicleColor: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface Vehicle {
  id?: string;
  vehicleId?: string;
  vehicle_id?: string;
  userId?: string;
  user_id?: string;
  vehicleNumber: string;
  vehicleType: string;
  vehicleModel: string;
  vehicleColor: string;
  createdAt?: string;
  created_at?: string;
}

export interface AuthUser {
  id?: string;
  userId?: string;
  user_id?: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  role: 'driver' | 'admin';
  isActive?: boolean;
  is_active?: boolean;
  createdAt?: string;
  created_at?: string;
  updatedAt?: string;
  updated_at?: string;
}

export interface ParkingSlot {
  slot_id: string;
  slot_number?: string;
  floor?: string | number;
  zone?: string;
  row_number?: number | string;
  column_number?: number | string;
  slot_type?: string;
  is_enabled?: boolean;
}

export interface ParkingSlotLayout {
  slot_id: string;
  slot_number: string;
  floor: string | number;
  zone: string;
  row_number?: number | string;
  column_number?: number | string;
  slot_type: string;
  is_enabled: boolean;
}

export interface ParkingSlotLiveStatus {
  slot_id: string;
  status: 'AVAILABLE' | 'RESERVED' | 'OCCUPIED' | 'MAINTENANCE' | string;
  last_updated?: string;
}

export interface LiveParkingSlot {
  slot_id: string;
  slot_number: string;
  floor: string | number;
  zone: string;
  row_number?: number | string;
  column_number?: number | string;
  slot_type: string;
  is_enabled: boolean;
  status: 'AVAILABLE' | 'RESERVED' | 'OCCUPIED' | 'MAINTENANCE';
  last_updated?: string;
}

export interface ParkingStatus {
  status_id?: string;
  slot_id: string;
  status: 'AVAILABLE' | 'RESERVED' | 'OCCUPIED' | 'MAINTENANCE' | 'available' | 'occupied' | 'reserved' | 'maintenance' | string;
  last_updated?: string;
  updated_at?: string;
}

export interface Reservation {
  reservation_id: string;
  user_id: string;
  slot_id: string;
  vehicle_id?: string;
  start_time: string;
  end_time?: string;
  status: 'active' | 'completed' | 'cancelled';
  created_at?: string;
}

export interface ParkingEvent {
  event_id: string;
  user_id?: string;
  slot_id?: string;
  vehicle_id?: string;
  event_type: 'entry' | 'exit' | 'violation' | 'payment';
  timestamp: string;
}

export interface AuthResponse {
  success: boolean;
  token?: string;
  role?: 'driver' | 'admin';
  message?: string;
  error?: string;
  user?: AuthUser;
  vehicle?: Vehicle;
}

export type NavigationPage =
  | 'landing'
  | 'sign-in'
  | 'sign-up'
  | 'driver-dashboard'
  | 'parking-availability'
  | 'map-reservation'
  | 'entry-simulation'
  | 'admin-dashboard'
  | 'users-access'
  | 'analytics'
  | 'settings';

export interface UserProfile {
  id?: string;
  name?: string;
  email?: string;
  role?: UserRole;
  vehiclePlate?: string;
}

export interface FacilityUser {
  id: string;
  name: string;
  email: string;
  role: 'driver' | 'admin';
  vehiclePlate: string;
  status: 'active' | 'pending' | 'suspended';
  lastActive: string;
}

export interface ParkingFloor {
  id: string;
  name: string;
  level: number;
}

export interface PowerBIConfig {
  workspaceId?: string;
  reportId?: string;
  embedUrl?: string;
  datasetId?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}
