import { api } from './api';
import { ParkingSlotLayout, ParkingSlotLiveStatus, LiveParkingSlot } from '../types';

export const parkingService = {
  /**
   * Fetch all parking slots layout from GET /api/v1/parking/layout
   * Reads from Supabase `parking_slots` table
   */
  async getLayout(): Promise<ParkingSlotLayout[]> {
    const response = await api.get('/parking/layout');
    const result = response.data;
    console.log('Parking Layout Response:', result);
    const data = result?.data || result?.slots || result;
    console.log('Layout Array Length:', Array.isArray(data) ? data.length : 'Not Array');
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.slots)) return data.slots;
    if (Array.isArray(data?.data)) return data.data;
    return [];
  },

  /**
   * Fetch live slot statuses from GET /api/v1/parking/status
   * Reads from Supabase `parking_status` table
   */
  async getStatus(): Promise<ParkingSlotLiveStatus[]> {
    const response = await api.get('/parking/status');
    const result = response.data;
    console.log('Status Response:', result);
    const data = result?.data || result?.statuses || result;
    console.log('Status Array Length:', Array.isArray(data) ? data.length : 'Not Array');
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.statuses)) return data.statuses;
    if (Array.isArray(data?.data)) return data.data;
    return [];
  },

  /**
   * Combine layout and live status into a unified LiveParkingSlot array
   */
  async getLiveSlots(): Promise<LiveParkingSlot[]> {
    const [layout, statusList] = await Promise.all([
      this.getLayout(),
      this.getStatus(),
    ]);

    const statusMap = new Map<string, { status: string; last_updated?: string }>();
    statusList.forEach((s) => {
      if (s?.slot_id) {
        statusMap.set(String(s.slot_id), {
          status: s.status,
          last_updated: s.last_updated,
        });
      }
    });

    return layout.map((slot) => {
      const live = statusMap.get(String(slot.slot_id));
      const rawStatus = (live?.status || 'AVAILABLE').toUpperCase();
      let normalizedStatus: 'AVAILABLE' | 'RESERVED' | 'OCCUPIED' | 'MAINTENANCE' = 'AVAILABLE';
      if (rawStatus === 'RESERVED') normalizedStatus = 'RESERVED';
      else if (rawStatus === 'OCCUPIED') normalizedStatus = 'OCCUPIED';
      else if (rawStatus === 'MAINTENANCE') normalizedStatus = 'MAINTENANCE';

      return {
        ...slot,
        status: normalizedStatus,
        last_updated: live?.last_updated,
      };
    });
  },

  /**
   * Create a new reservation: POST /api/v1/reservations
   */
  async createReservation(payload: {
    user_id: string;
    vehicle_id: string;
    slot_id: string;
    reservation_start: string;
    reservation_end: string;
  }) {
    const response = await api.post('/reservations', payload);
    return response.data;
  },

  /**
   * Gate Entry Simulation: POST /api/v1/gate/entry
   */
  async simulateGateEntry(payload: {
    reservation_id?: string;
    user_id?: string;
    slot_id?: string;
  }) {
    const response = await api.post('/gate/entry', payload);
    return response.data;
  },

  /**
   * Gate Exit Simulation: POST /api/v1/gate/exit
   */
  async simulateGateExit(payload: {
    reservation_id?: string;
    user_id?: string;
    slot_id?: string;
  }) {
    const response = await api.post('/gate/exit', payload);
    return response.data;
  },

  /**
   * Admin Dashboard Metrics: GET /api/v1/admin/dashboard
   */
  async getAdminDashboardMetrics() {
    const response = await api.get('/admin/dashboard');
    return response.data;
  },

  /**
   * Admin All Reservations: GET /api/v1/admin/reservations
   */
  async getAdminReservations() {
    const response = await api.get('/admin/reservations');
    return response.data;
  },

  /**
   * Admin Live Slots: GET /api/v1/admin/live-slots
   */
  async getAdminLiveSlots() {
    const response = await api.get('/admin/live-slots');
    return response.data;
  },

  /**
   * Admin Parked Vehicles: GET /api/v1/admin/vehicles
   */
  async getAdminParkedVehicles() {
    const response = await api.get('/admin/vehicles');
    return response.data;
  },

  /**
   * Admin All Users: GET /api/v1/admin/users
   */
  async getAdminUsers() {
    const response = await api.get('/admin/users');
    return response.data;
  },
};

export default parkingService;
