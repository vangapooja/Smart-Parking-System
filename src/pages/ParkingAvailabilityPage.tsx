import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Car, CalendarCheck, RefreshCw, AlertTriangle, Database, Zap, Activity } from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { ParkingCard } from '../components/ParkingCard';
import { FloorSelector } from '../components/FloorSelector';
import { NavigationPage, LiveParkingSlot } from '../types';
import { parkingService } from '../services/parking.service';

interface ParkingAvailabilityPageProps {
  onNavigate: (page: NavigationPage) => void;
}

interface ZoneSummary {
  zoneName: string;
  floor: string | number;
  floorLabel: string;
  totalSlots: number;
  availableSlots: number;
  evChargers: number;
}

export const ParkingAvailabilityPage: React.FC<ParkingAvailabilityPageProps> = ({ onNavigate }) => {
  const [selectedFloor, setSelectedFloor] = useState('all');
  const [slots, setSlots] = useState<LiveParkingSlot[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAvailability = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await parkingService.getLiveSlots();
      const liveSlots = data;
      console.log("STEP 1 - Live Slots:", liveSlots.length);
      console.log(liveSlots.slice(0, 3));
      setSlots(liveSlots);
      console.log("STEP 2 - Slots State:", liveSlots.length);
    } catch (err: any) {
      console.error('Failed to load facility availability:', err);
      setError(err?.response?.data?.error || err.message || 'Unable to load parking information.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAvailability();
  }, [fetchAvailability]);

  // Helper to normalize and match floor values
  const matchFloor = (slotFloor: string | number | undefined, selected: string) => {
    if (selected === 'all') return true;
    if (slotFloor === undefined || slotFloor === null) return false;
    const s = String(slotFloor).trim().toLowerCase();
    const target = String(selected).trim().toLowerCase();
    return s === target || s === `level ${target}` || `level ${s}` === target;
  };

  // Filter slots based on selected floor
  const filteredSlots = useMemo(() => {
    if (selectedFloor === 'all') {
      return slots;
    }
    return slots.filter((slot) => matchFloor(slot.floor, selectedFloor));
  }, [slots, selectedFloor]);

  // Aggregate slots by zone and floor
  const zoneSummaries = useMemo<ZoneSummary[]>(() => {
    if (!slots || slots.length === 0) return [];

    const map = new Map<string, ZoneSummary>();

    slots.forEach((s) => {
      const rawZone = s.zone || 'Main Sector';
      const rawFloor = s.floor !== undefined && s.floor !== null ? String(s.floor) : 'Level 1';
      const key = `${rawFloor}-${rawZone}`;

      const floorLabel = rawFloor.toLowerCase().startsWith('level') ? rawFloor : `Level ${rawFloor}`;

      if (!map.has(key)) {
        map.set(key, {
          zoneName: rawZone.startsWith('Sector') || rawZone.startsWith('Zone') ? rawZone : `Sector ${rawZone}`,
          floor: rawFloor,
          floorLabel,
          totalSlots: 0,
          availableSlots: 0,
          evChargers: 0,
        });
      }

      const summary = map.get(key)!;
      summary.totalSlots += 1;
      if (s.status === 'AVAILABLE') {
        summary.availableSlots += 1;
      }
      const slotType = String(s.slot_type || '').toLowerCase();
      if (slotType === 'ev' || slotType.includes('electric') || slotType.includes('charger')) {
        summary.evChargers += 1;
      }
    });

    return Array.from(map.values());
  }, [slots]);

  // Filter zone summaries by selected floor if not 'all'
  const filteredZones = useMemo(() => {
    if (selectedFloor === 'all') return zoneSummaries;
    return zoneSummaries.filter((z) => matchFloor(z.floor, selectedFloor));
  }, [zoneSummaries, selectedFloor]);

  return (
    <div className="space-y-6" id="parking-availability-page">
      {/* Header Controls Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <Car className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">Facility Parking Availability</h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time space occupancy status across facility sectors and levels
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <FloorSelector selectedFloorId={selectedFloor} onSelectFloor={setSelectedFloor} showAllOption />
          <Button size="sm" variant="outline" onClick={fetchAvailability} id="btn-refresh-availability">
            <RefreshCw className="w-3.5 h-3.5 mr-1" />
            Refresh
          </Button>
          <Button size="sm" onClick={() => onNavigate('map-reservation')} id="btn-nav-reserve">
            <CalendarCheck className="w-3.5 h-3.5 mr-1" />
            Reserve Space
          </Button>
        </div>
      </div>

      {/* Loading Skeletons */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="availability-loading-skeletons">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-44 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between animate-pulse"
            >
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <div className="h-4 w-24 bg-slate-200 rounded" />
                  <div className="h-5 w-36 bg-slate-200 rounded" />
                  <div className="h-3 w-28 bg-slate-200 rounded" />
                </div>
                <div className="h-8 w-16 bg-slate-200 rounded" />
              </div>
              <div className="h-8 w-full bg-slate-100 rounded-xl" />
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {!isLoading && error && (
        <div className="py-12 flex flex-col items-center justify-center text-center p-6 bg-white rounded-2xl border border-slate-200 shadow-sm" id="availability-error">
          <div className="p-3 bg-red-50 text-red-600 rounded-xl mb-3 border border-red-100">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h4 className="text-sm font-semibold text-slate-800">Unable to load parking information.</h4>
          <p className="text-xs text-slate-500 max-w-sm mt-1 mb-4">{error}</p>
          <Button size="sm" variant="primary" onClick={fetchAvailability} id="btn-retry-availability">
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
            Retry
          </Button>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && filteredZones.length === 0 && (
        <div className="py-12 flex flex-col items-center justify-center text-center p-6 bg-white rounded-2xl border border-slate-200 shadow-sm" id="availability-empty">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl mb-3 border border-indigo-100">
            <Database className="w-6 h-6" />
          </div>
          <h4 className="text-sm font-semibold text-slate-800">No parking slots available.</h4>
          <p className="text-xs text-slate-500 max-w-sm mt-1 mb-4">
            No active sectors registered for the selected floor level.
          </p>
          <Button size="sm" variant="outline" onClick={fetchAvailability}>
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
            Refresh Data
          </Button>
        </div>
      )}

      {/* Dynamic Zone Cards */}
      {!isLoading && !error && filteredZones.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="availability-zone-cards">
          {filteredZones.map((zone, idx) => (
            <ParkingCard
              key={`${zone.floor}-${zone.zoneName}-${idx}`}
              zoneName={zone.zoneName}
              level={zone.floorLabel}
              totalSlots={zone.totalSlots}
              availableSlots={zone.availableSlots}
              evChargers={zone.evChargers}
              onReserve={() => onNavigate('map-reservation')}
            />
          ))}
        </div>
      )}

      {/* Facility Sector Specs Table Card */}
      {!isLoading && !error && zoneSummaries.length > 0 && (
        <Card title="Sector Capacity Specs" subtitle="Technical facility footprint and telemetry">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-700 font-semibold uppercase tracking-wider text-[10px] border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Zone Sector</th>
                  <th className="px-4 py-3">Floor Level</th>
                  <th className="px-4 py-3">Total Capacity</th>
                  <th className="px-4 py-3">Available Now</th>
                  <th className="px-4 py-3">EV Charging</th>
                  <th className="px-4 py-3">Occupancy Status</th>
                  <th className="px-4 py-3 text-right">Telemetry</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {zoneSummaries.map((zone, idx) => {
                  const availabilityRatio = zone.totalSlots > 0 ? zone.availableSlots / zone.totalSlots : 0;
                  const statusVariant =
                    availabilityRatio > 0.4 ? 'success' : availabilityRatio > 0.1 ? 'warning' : 'danger';
                  const statusLabel =
                    availabilityRatio > 0.4 ? 'High Capacity' : availabilityRatio > 0.1 ? 'Moderate' : 'Near Full';

                  return (
                    <tr key={`table-zone-${idx}`}>
                      <td className="px-4 py-3 font-semibold text-slate-900">{zone.zoneName}</td>
                      <td className="px-4 py-3">{zone.floorLabel}</td>
                      <td className="px-4 py-3">{zone.totalSlots} Slots</td>
                      <td className="px-4 py-3 font-medium text-slate-900">{zone.availableSlots} Free</td>
                      <td className="px-4 py-3 flex items-center gap-1">
                        <Zap className="w-3 h-3 text-amber-500" />
                        {zone.evChargers} Stations
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={statusVariant}>{statusLabel}</Badge>
                      </td>
                      <td className="px-4 py-3 text-right text-emerald-600 font-medium inline-flex items-center justify-end gap-1 w-full">
                        <Activity className="w-3 h-3" /> Live
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};

export default ParkingAvailabilityPage;
