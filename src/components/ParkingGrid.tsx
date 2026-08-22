import React, { useEffect, useState, useCallback } from 'react';
import { RefreshCw, AlertTriangle, Database } from 'lucide-react';
import { ParkingSlot } from './ParkingSlot';
import { Button } from './Button';
import { LiveParkingSlot } from '../types';
import { parkingService } from '../services/parking.service';

interface ParkingGridProps {
  floorName?: string;
  floorFilter?: string | number;
  zoneFilter?: string;
  slots?: LiveParkingSlot[];
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onSlotSelect?: (slot: LiveParkingSlot) => void;
  selectedSlotId?: string | null;
  showReserveAction?: boolean;
  onReserve?: (slot: LiveParkingSlot) => void;
}

export const ParkingGrid: React.FC<ParkingGridProps> = ({
  floorName = 'Facility Parking Grid',
  floorFilter,
  zoneFilter,
  slots: propSlots,
  isLoading: propLoading,
  error: propError,
  onRetry: propRetry,
  onSlotSelect,
  selectedSlotId,
  showReserveAction = false,
  onReserve,
}) => {
  const [internalSlots, setInternalSlots] = useState<LiveParkingSlot[]>([]);
  const [internalLoading, setInternalLoading] = useState<boolean>(!propSlots);
  const [internalError, setInternalError] = useState<string | null>(null);

  const fetchSlots = useCallback(async () => {
    setInternalLoading(true);
    setInternalError(null);
    try {
      const data = await parkingService.getLiveSlots();
      setInternalSlots(data);
    } catch (err: any) {
      console.error('Failed to load parking slots:', err);
      setInternalError(err?.response?.data?.error || err.message || 'Unable to load parking information.');
    } finally {
      setInternalLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!propSlots) {
      fetchSlots();
    }
  }, [propSlots, fetchSlots]);

  const slots = propSlots !== undefined ? propSlots : internalSlots;
  const isLoading = propLoading !== undefined ? propLoading : internalLoading;
  const error = propError !== undefined ? propError : internalError;
  const handleRetry = propRetry || fetchSlots;

  // Filter slots based on active floor or zone if provided
  const filteredSlots = slots.filter((s) => {
    if (floorFilter !== undefined && floorFilter !== null && floorFilter !== 'all') {
      const sFloor = String(s.floor || '').trim().toLowerCase();
      const target = String(floorFilter).trim().toLowerCase();
      const matchesFloor = sFloor === target || sFloor === `level ${target}` || `level ${sFloor}` === target;
      if (!matchesFloor) {
        return false;
      }
    }
    if (zoneFilter && zoneFilter !== 'all') {
      if (s.zone !== zoneFilter) {
        return false;
      }
    }
    return true;
  });

  return (
    <div className="w-full bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm" id="parking-grid-container">
      {/* Header & Status Legend */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-base font-semibold text-slate-900">{floorName}</h3>
          <p className="text-xs text-slate-500 mt-0.5">Real-time live telemetry & slot availability</p>
        </div>

        <div className="flex items-center gap-3 text-xs font-medium text-slate-600 flex-wrap">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> AVAILABLE
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> RESERVED
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> OCCUPIED
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-400" /> MAINTENANCE
          </span>
        </div>
      </div>

      {/* 1. Loading Skeletons */}
      {isLoading && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4" id="parking-grid-skeletons">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div
              key={n}
              className="h-28 rounded-2xl border-2 border-slate-100 bg-slate-50/70 p-3.5 flex flex-col justify-between animate-pulse"
            >
              <div className="flex justify-between items-center">
                <div className="h-5 w-12 bg-slate-200 rounded-md" />
                <div className="h-4 w-16 bg-slate-200 rounded-full" />
              </div>
              <div className="flex justify-between items-end">
                <div className="h-3 w-10 bg-slate-200 rounded" />
                <div className="h-3 w-14 bg-slate-200 rounded" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 2. Error State with Retry Button */}
      {!isLoading && error && (
        <div className="py-12 flex flex-col items-center justify-center text-center p-6 bg-slate-50/50 rounded-xl border border-slate-200" id="parking-grid-error">
          <div className="p-3 bg-red-50 text-red-600 rounded-xl mb-3 border border-red-100">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h4 className="text-sm font-semibold text-slate-800">Unable to load parking information.</h4>
          <p className="text-xs text-slate-500 max-w-sm mt-1 mb-4">{error}</p>
          <Button size="sm" variant="primary" onClick={handleRetry} id="btn-retry-parking-grid">
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
            Retry
          </Button>
        </div>
      )}

      {/* 3. Empty State */}
      {!isLoading && !error && filteredSlots.length === 0 && (
        <div className="py-12 flex flex-col items-center justify-center text-center p-6 bg-slate-50/50 rounded-xl border border-slate-200" id="parking-grid-empty">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl mb-3 border border-indigo-100">
            <Database className="w-6 h-6" />
          </div>
          <h4 className="text-sm font-semibold text-slate-800">No parking slots available.</h4>
          <p className="text-xs text-slate-500 max-w-sm mt-1 mb-4">
            No active bays match the selected floor level or zone criteria in the facility.
          </p>
          <Button size="sm" variant="outline" onClick={handleRetry}>
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
            Refresh Layout
          </Button>
        </div>
      )}

      {/* 4. Dynamic Live Grid Cards */}
      {!isLoading && !error && filteredSlots.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4" id="parking-grid-slots">
          {filteredSlots.map((slot) => {
            const isSelected = selectedSlotId === slot.slot_id || selectedSlotId === slot.slot_number;
            const isAvailable = slot.status === 'AVAILABLE';

            return (
              <div key={slot.slot_id} className="flex flex-col gap-1.5">
                <ParkingSlot
                  slotNumber={slot.slot_number}
                  status={slot.status}
                  type={slot.slot_type}
                  floor={slot.floor}
                  zone={slot.zone}
                  selected={isSelected}
                  onClick={() => {
                    if (onSlotSelect) {
                      onSlotSelect(slot);
                    }
                  }}
                />

                {showReserveAction && (
                  <Button
                    size="sm"
                    variant={isAvailable ? 'primary' : 'outline'}
                    disabled={!isAvailable}
                    onClick={() => {
                      if (isAvailable && onReserve) {
                        onReserve(slot);
                      }
                    }}
                    className="w-full text-xs py-1.5"
                    id={`btn-reserve-slot-${slot.slot_number.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                  >
                    {isAvailable
                      ? 'Reserve'
                      : slot.status === 'RESERVED'
                      ? 'Reserved'
                      : slot.status === 'OCCUPIED'
                      ? 'Occupied'
                      : 'Maintenance'}
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ParkingGrid;
