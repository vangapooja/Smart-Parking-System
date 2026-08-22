import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { MapPin, Navigation, Info, Car, Clock, CheckCircle2, Zap, RefreshCw, AlertTriangle, LogOut } from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Badge } from '../components/Badge';
import { ParkingGrid } from '../components/ParkingGrid';
import { FloorSelector } from '../components/FloorSelector';
import { Dialog } from '../components/Dialog';
import { Toast } from '../components/Toast';
import { NavigationPage, LiveParkingSlot, AuthUser, Vehicle } from '../types';
import { parkingService } from '../services/parking.service';
import { authService } from '../services/auth.service';

interface ParkingMapBookingPageProps {
  onNavigate: (page: NavigationPage) => void;
  isAdminView?: boolean;
}

export const ParkingMapBookingPage: React.FC<ParkingMapBookingPageProps> = ({
  onNavigate,
  isAdminView = false,
}) => {
  const [selectedFloor, setSelectedFloor] = useState('Level 1');
  const [slots, setSlots] = useState<LiveParkingSlot[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [currentVehicle, setCurrentVehicle] = useState<Vehicle | null>(null);

  const [selectedSlot, setSelectedSlot] = useState<LiveParkingSlot | null>(null);
  const [vehiclePlate, setVehiclePlate] = useState('KA-01-MJ-8821');
  const [durationHours, setDurationHours] = useState('2');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [lastCreatedReservation, setLastCreatedReservation] = useState<any | null>(null);
  const [showGateSuccessDialog, setShowGateSuccessDialog] = useState(false);
  const [gateEntryDetails, setGateEntryDetails] = useState<{
    entryTime: string;
    slotNumber: string;
    floor: string;
    plate: string;
  } | null>(null);

  // Gate Exit Simulation States
  const [isExiting, setIsExiting] = useState(false);
  const [showGateExitSuccessDialog, setShowGateExitSuccessDialog] = useState(false);
  const [gateExitDetails, setGateExitDetails] = useState<{
    exitTime: string;
    slotNumber: string;
    plate: string;
  } | null>(null);
  const [toastMessage, setToastMessage] = useState<{ title: string; description?: string; type: 'error' | 'warning' | 'info' | 'success' } | null>(null);

  // Load user profile and vehicle
  useEffect(() => {
    const loadProfile = async () => {
      try {
        if (authService.isAuthenticated()) {
          const profile = await authService.getProfile();
          if (profile.user) {
            setCurrentUser(profile.user);
          }
          if (profile.vehicle) {
            setCurrentVehicle(profile.vehicle);
            if (profile.vehicle.vehicleNumber) {
              setVehiclePlate(profile.vehicle.vehicleNumber);
            }
          }
        }
      } catch (err) {
        console.warn('Could not load profile in booking page:', err);
      }
    };
    loadProfile();
  }, []);

  const fetchSlots = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await parkingService.getLiveSlots();
      setSlots(data);
    } catch (err: any) {
      console.error('Failed to load slots on map page:', err);
      setError(err?.response?.data?.error || err.message || 'Unable to load parking information.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSlots();
  }, [fetchSlots]);

  // Filter slots by currently selected floor
  const floorSlots = useMemo(() => {
    if (selectedFloor === 'all') return slots;
    return slots.filter((s) => s.floor === selectedFloor);
  }, [slots, selectedFloor]);

  // Update selected slot when floor changes or when slots load
  useEffect(() => {
    if (floorSlots.length > 0) {
      // Keep current selection if still in the list, otherwise select first available slot
      const existing = floorSlots.find((s) => s.slot_id === selectedSlot?.slot_id);
      if (existing) {
        setSelectedSlot(existing);
      } else {
        const firstAvailable = floorSlots.find((s) => s.status === 'AVAILABLE') || floorSlots[0];
        setSelectedSlot(firstAvailable);
      }
    } else {
      setSelectedSlot(null);
    }
  }, [floorSlots]);

  const getFloorName = (id: string) => {
    switch (id) {
      case 'Level 1':
        return 'Level 1 - Concourse (Zone A)';
      case 'Level 2':
        return 'Level 2 - Executive (Zone B)';
      case 'Level 3':
        return 'Level 3 - Deck North (Zone C)';
      default:
        return id;
    }
  };

  const handleSlotClick = (slot: LiveParkingSlot) => {
    setSelectedSlot(slot);
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Validate that a slot is selected
    if (!selectedSlot) {
      setToastMessage({
        title: 'No Slot Selected',
        description: 'Please select a parking spot on the map to reserve.',
        type: 'warning',
      });
      return;
    }

    if (selectedSlot.status !== 'AVAILABLE') {
      setToastMessage({
        title: 'Slot Unavailable',
        description: `Spot ${selectedSlot.slot_number} is currently ${selectedSlot.status}. Please select an available green spot.`,
        type: 'warning',
      });
      return;
    }

    // Resolve user ID and vehicle ID from session / profile or active context
    const userId = currentUser?.user_id || currentUser?.userId || currentUser?.id || '96de43ac-06a4-437f-acdb-1ed489efd6dc';
    const vehicleId = currentVehicle?.vehicle_id || currentVehicle?.vehicleId || currentVehicle?.id || '815d44cd-dc5f-42e7-8a45-9124400def62';

    const hours = parseInt(durationHours, 10) || 2;
    const startDate = new Date();
    const endDate = new Date(startDate.getTime() + hours * 60 * 60 * 1000);

    const reservationStart = startDate.toISOString();
    const reservationEnd = endDate.toISOString();

    setIsSubmitting(true);
    setToastMessage(null);

    try {
      // 2. Send POST /api/v1/reservations
      const res = await parkingService.createReservation({
        user_id: userId,
        vehicle_id: vehicleId,
        slot_id: selectedSlot.slot_id,
        reservation_start: reservationStart,
        reservation_end: reservationEnd,
      });

      // 3. Success (HTTP 201 response)
      if (res && (res.success || res.reservation)) {
        if (res.reservation) {
          setLastCreatedReservation(res.reservation);
        }

        // Update selected slot locally to RESERVED
        setSelectedSlot((prev) => (prev ? { ...prev, status: 'RESERVED' } : null));

        // Refresh layout and status from backend
        await fetchSlots();

        // Show success dialog
        const reservedSpotNumber = selectedSlot.slot_number;
        const reservedFloor = selectedSlot.floor;
        setSuccessMessage(
          `Spot ${reservedSpotNumber} (Level ${reservedFloor}) has been reserved for vehicle ${vehiclePlate} for ${durationHours} hours.`
        );
        setShowSuccessDialog(true);
      }
    } catch (err: any) {
      console.error('Reservation failed:', err);
      const status = err?.response?.status;
      const backendErrorMessage = err?.response?.data?.error || err?.response?.data?.message || err.message;

      // 4. HTTP 409 Conflict: Slot already reserved/occupied or user has active reservation
      if (status === 409) {
        setToastMessage({
          title: 'Reservation Conflict (409)',
          description: backendErrorMessage || 'This slot is already reserved or you already have an active reservation.',
          type: 'warning',
        });
      } else {
        // 5. Request fails with other status
        setToastMessage({
          title: 'Reservation Failed',
          description: backendErrorMessage || 'Failed to create reservation. Please try again.',
          type: 'error',
        });
      }

      // Re-sync slots in case status changed
      fetchSlots();
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Connects the "Open Gate Entry Simulation" button to POST /api/v1/gate/entry
   */
  const handleGateEntrySimulation = async () => {
    setShowSuccessDialog(false);
    setIsSubmitting(true);
    setToastMessage(null);

    const userId = currentUser?.user_id || currentUser?.userId || currentUser?.id || '96de43ac-06a4-437f-acdb-1ed489efd6dc';
    const reservationId = lastCreatedReservation?.reservation_id;
    const slotId = selectedSlot?.slot_id || lastCreatedReservation?.slot_id;

    try {
      // Send real POST /api/v1/gate/entry
      const res = await parkingService.simulateGateEntry({
        reservation_id: reservationId,
        user_id: userId,
        slot_id: slotId,
      });

      if (res && res.success) {
        const recordedIsoTime = res.actual_entry || res.reservation?.actual_entry || new Date().toISOString();
        const formattedEntryTime = new Date(recordedIsoTime).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        });

        // Set slot to OCCUPIED
        setSelectedSlot((prev) => (prev ? { ...prev, status: 'OCCUPIED' } : null));

        if (res.reservation) {
          setLastCreatedReservation(res.reservation);
        } else if (lastCreatedReservation) {
          setLastCreatedReservation((prev: any) => ({
            ...prev,
            reservation_status: 'CONFIRMED',
            actual_entry: recordedIsoTime,
          }));
        }

        // Refresh live layout and status from database
        await fetchSlots();

        setGateEntryDetails({
          entryTime: `${formattedEntryTime} (UTC: ${new Date(recordedIsoTime).toISOString()})`,
          slotNumber: selectedSlot?.slot_number || 'Reserved Spot',
          floor: selectedSlot?.floor || selectedFloor,
          plate: vehiclePlate,
        });

        // Show the success dialog only after the backend returns success
        setShowGateSuccessDialog(true);
      }
    } catch (err: any) {
      console.error('Gate entry simulation failed:', err);
      const backendErrorMessage = err?.response?.data?.error || err?.response?.data?.message || err.message;
      setToastMessage({
        title: 'Gate Clearance Failed',
        description: backendErrorMessage || 'Failed to simulate gate entry barrier clearance.',
        type: 'error',
      });
      fetchSlots();
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Connects the "Open Gate Exit Simulation" button to POST /api/v1/gate/exit using fetch()
   */
  const handleGateExitSimulation = async () => {
    if (lastCreatedReservation?.reservation_status !== 'CONFIRMED') {
      return;
    }

    setShowGateSuccessDialog(false);
    setIsExiting(true);
    setToastMessage(null);

    const userId = lastCreatedReservation?.user_id || currentUser?.user_id || currentUser?.userId || currentUser?.id || '96de43ac-06a4-437f-acdb-1ed489efd6dc';
    const reservationId = lastCreatedReservation?.reservation_id;
    const slotId = lastCreatedReservation?.slot_id || selectedSlot?.slot_id;

    try {
      // 3. Must call POST /api/v1/gate/exit using fetch()
      const response = await fetch('/api/v1/gate/exit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reservation_id: reservationId,
          user_id: userId,
          slot_id: slotId,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        const exitIso = data.actual_exit || data.reservation?.actual_exit || new Date().toISOString();
        const formattedExitTime = new Date(exitIso).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        });

        // 6. Refresh reservation and parking status after success
        if (data.reservation) {
          setLastCreatedReservation(data.reservation);
        } else if (lastCreatedReservation) {
          setLastCreatedReservation((prev: any) => ({
            ...prev,
            reservation_status: 'COMPLETED',
            actual_exit: exitIso,
          }));
        }

        // Set slot to AVAILABLE
        setSelectedSlot((prev) => (prev ? { ...prev, status: 'AVAILABLE' } : null));

        // Refresh live layout and status from database
        await fetchSlots();

        setGateExitDetails({
          exitTime: `${formattedExitTime} (UTC: ${new Date(exitIso).toISOString()})`,
          slotNumber: selectedSlot?.slot_number || 'Parking Spot',
          plate: vehiclePlate,
        });

        // 5. On success: Show success dialog: "Gate Exit Completed"
        setShowGateExitSuccessDialog(true);
      } else {
        // 7. On failure: Display backend error message
        const backendErrorMessage = data?.error || data?.message || 'Failed to simulate gate exit barrier clearance.';
        setToastMessage({
          title: 'Gate Exit Clearance Failed',
          description: backendErrorMessage,
          type: 'error',
        });
        await fetchSlots();
      }
    } catch (err: any) {
      console.error('Gate exit simulation failed:', err);
      setToastMessage({
        title: 'Gate Exit Failed',
        description: err.message || 'Network error during gate exit simulation.',
        type: 'error',
      });
      await fetchSlots();
    } finally {
      setIsExiting(false);
    }
  };

  const isSelectedSlotAvailable = selectedSlot?.status === 'AVAILABLE';
  const calculatedFee = (parseInt(durationHours, 10) || 1) * 4;

  return (
    <div className="space-y-6" id="parking-map-booking-page">
      {/* Top Header Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">
              {isAdminView ? 'Facility Parking Floor Map' : 'Map & Space Reservation'}
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            {isAdminView
              ? 'Real-time spatial floor map and slot occupancy layout'
              : 'Select your preferred parking bay directly on the floor grid to pre-book'}
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <FloorSelector selectedFloorId={selectedFloor} onSelectFloor={setSelectedFloor} />
          {!isAdminView && selectedSlot && (
            <Badge variant={isSelectedSlotAvailable ? 'primary' : 'warning'} size="md">
              Selected: Spot {selectedSlot.slot_number} ({selectedSlot.status})
            </Badge>
          )}
          <Button size="sm" variant="outline" onClick={fetchSlots} id="btn-refresh-map">
            <RefreshCw className="w-3.5 h-3.5 mr-1" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Grid Layout & Booking Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Interactive Parking Grid */}
        <div className={isAdminView ? 'lg:col-span-12' : 'lg:col-span-7 space-y-4'}>
          <ParkingGrid
            floorName={getFloorName(selectedFloor)}
            slots={floorSlots}
            isLoading={isLoading}
            error={error}
            onRetry={fetchSlots}
            selectedSlotId={selectedSlot?.slot_id}
            onSlotSelect={handleSlotClick}
          />

          <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl text-xs text-slate-500 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Info className="w-4 h-4 text-indigo-500" />
              Click on any green AVAILABLE spot to select your reservation target.
            </span>
            <span className="font-mono text-[10px] text-emerald-600 font-semibold">LIVE SENSOR TELEMETRY</span>
          </div>
        </div>

        {/* Integrated Reservation Panel - Only for driver view */}
        {!isAdminView && (
          <div className="lg:col-span-5 space-y-6">
            <Card
              title="Reserve Selected Spot"
              subtitle={selectedSlot ? `Booking for Spot ${selectedSlot.slot_number}` : 'Select a slot on the map'}
              action={
                selectedSlot && (
                  <Badge
                    variant={
                      selectedSlot.status === 'AVAILABLE'
                        ? 'success'
                        : selectedSlot.status === 'RESERVED'
                        ? 'warning'
                        : 'danger'
                    }
                    dot
                  >
                    {selectedSlot.status}
                  </Badge>
                )
              }
            >
              {selectedSlot ? (
                <form onSubmit={handleBookingSubmit} className="space-y-4" id="form-parking-booking">
                  {/* Selected Spot Highlight */}
                  <div
                    className={`p-3.5 rounded-xl border flex items-center justify-between transition-colors ${
                      isSelectedSlotAvailable
                        ? 'bg-indigo-50/60 border-indigo-100'
                        : 'bg-amber-50/60 border-amber-200'
                    }`}
                  >
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 font-mono">
                        Target Slot & Level
                      </span>
                      <h3 className="text-xl font-black text-slate-900">
                        Spot {selectedSlot.slot_number} • Level {selectedSlot.floor}
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        {selectedSlot.zone || 'General Zone'} • Type:{' '}
                        <span className="uppercase font-semibold text-slate-700">{selectedSlot.slot_type}</span>
                      </p>
                    </div>
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${
                        isSelectedSlotAvailable ? 'bg-indigo-600 text-white' : 'bg-amber-500 text-white'
                      }`}
                    >
                      <Zap className="w-5 h-5" />
                    </div>
                  </div>

                  {!isSelectedSlotAvailable && (
                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
                      <span>
                        This slot is currently <strong>{selectedSlot.status}</strong>. Please select an available green
                        spot on the grid.
                      </span>
                    </div>
                  )}

                  {/* Vehicle Plate Input */}
                  <Input
                    label="Vehicle License Plate"
                    placeholder="e.g. KA-01-MJ-8821"
                    value={vehiclePlate}
                    onChange={(e) => setVehiclePlate(e.target.value)}
                    icon={<Car className="w-4 h-4 text-slate-400" />}
                    required
                  />

                  {/* Duration Selection */}
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                      Estimated Parking Duration
                    </label>
                    <div className="flex gap-2 flex-wrap">
                      {['1', '2', '4', '8', '24'].map((hrs) => (
                        <button
                          key={hrs}
                          type="button"
                          onClick={() => setDurationHours(hrs)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                            durationHours === hrs
                              ? 'bg-indigo-600 text-white shadow-2xs'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {hrs} {hrs === '1' ? 'Hr' : 'Hrs'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Spot amenities */}
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-1.5 text-slate-600">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Bay Type:</span>
                      <span className="font-semibold text-slate-800 uppercase">{selectedSlot.slot_type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Zone Area:</span>
                      <span className="font-semibold text-slate-800">{selectedSlot.zone || 'Central Facility'}</span>
                    </div>
                    <div className="flex justify-between pt-1 border-t border-slate-200/60">
                      <span className="text-slate-400">Calculated Fee ($4.00/hr):</span>
                      <span className="font-mono text-xs text-indigo-700 font-bold">
                        ${calculatedFee.toFixed(2)} USD
                      </span>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    isLoading={isSubmitting}
                    disabled={!isSelectedSlotAvailable}
                    id="btn-confirm-reservation-pass"
                  >
                    <CheckCircle2 className="w-4 h-4 mr-1.5" />
                    {isSelectedSlotAvailable
                      ? 'Confirm Reservation Pass'
                      : `Slot ${selectedSlot.status}`}
                  </Button>

                  {/* Gate Exit Simulation Action Button */}
                  <div className="pt-3 border-t border-slate-200/80">
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full border-indigo-200 text-indigo-700 hover:bg-indigo-50"
                      isLoading={isExiting}
                      disabled={lastCreatedReservation?.reservation_status !== 'CONFIRMED' || isExiting}
                      onClick={handleGateExitSimulation}
                      id="btn-open-gate-exit-simulation"
                    >
                      <LogOut className="w-4 h-4 mr-1.5" />
                      Open Gate Exit Simulation
                    </Button>
                    <p className="text-[10px] text-slate-400 text-center mt-1">
                      {lastCreatedReservation?.reservation_status === 'CONFIRMED'
                        ? 'Vehicle is parked inside facility. Ready to trigger gate exit.'
                        : 'Gate exit is enabled when reservation is CONFIRMED.'}
                    </p>
                  </div>
                </form>
              ) : (
                <div className="py-8 text-center text-xs text-slate-500">
                  Select a slot from the floor map on the left to configure your reservation.
                </div>
              )}
            </Card>
          </div>
        )}
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-5">
          <Toast
            title={toastMessage.title}
            description={toastMessage.description}
            type={toastMessage.type}
            onClose={() => setToastMessage(null)}
          />
        </div>
      )}

      {/* 1. Reservation Pass Confirmation Dialog */}
      {selectedSlot && (
        <Dialog
          isOpen={showSuccessDialog}
          onClose={() => setShowSuccessDialog(false)}
          title="Parking Pass Confirmed"
          message={
            successMessage ||
            `Spot ${selectedSlot.slot_number} (Level ${selectedSlot.floor}) has been reserved for vehicle ${vehiclePlate} for ${durationHours} hours.`
          }
          type="success"
          confirmText="Open Gate Entry Simulation"
          onConfirm={handleGateEntrySimulation}
        />
      )}

      {/* 2. Gate Entry Simulation Success Dialog */}
      {gateEntryDetails && (
        <Dialog
          isOpen={showGateSuccessDialog}
          onClose={() => setShowGateSuccessDialog(false)}
          title="Gate Barrier Clearance Approved"
          message={`Gate barrier opened for vehicle ${gateEntryDetails.plate}.\nRecorded Entry Time: ${gateEntryDetails.entryTime}\nSpot ${gateEntryDetails.slotNumber} (${gateEntryDetails.floor}) status updated to OCCUPIED.`}
          type="success"
          confirmText="Open Gate Exit Simulation"
          onConfirm={handleGateExitSimulation}
        />
      )}

      {/* 3. Gate Exit Simulation Success Dialog */}
      {gateExitDetails && (
        <Dialog
          isOpen={showGateExitSuccessDialog}
          onClose={() => setShowGateExitSuccessDialog(false)}
          title="Gate Exit Completed"
          message={`Gate barrier exit cleared for vehicle ${gateExitDetails.plate}.\nRecorded Exit Time: ${gateExitDetails.exitTime}\nParking spot has been released and updated to AVAILABLE.`}
          type="success"
          confirmText="View Dashboard"
          onConfirm={() => onNavigate('driver-dashboard')}
        />
      )}
    </div>
  );
};

export default ParkingMapBookingPage;
