import React, { useState, useEffect } from 'react';
import { Car, MapPin, PlayCircle, Clock, Compass, CheckCircle2 } from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { StatCard } from '../components/StatCard';
import { Badge } from '../components/Badge';
import { BookingCard } from '../components/BookingCard';
import { NavigationPage, LiveParkingSlot } from '../types';
import { parkingService } from '../services/parking.service';

interface DriverDashboardPageProps {
  onNavigate: (page: NavigationPage) => void;
}

export const DriverDashboardPage: React.FC<DriverDashboardPageProps> = ({ onNavigate }) => {
  const [availableCount, setAvailableCount] = useState<number>(0);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    const loadStats = async () => {
      try {
        const slots = await parkingService.getLiveSlots();
        if (!isMounted) return;
        const available = slots.filter((s) => s.status === 'AVAILABLE').length;
        setAvailableCount(available);
        setTotalCount(slots.length);
      } catch (err) {
        console.error('Error loading driver stats:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };
    loadStats();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="space-y-8" id="driver-dashboard-page">
      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active Pass"
          value="Spot A-02"
          change="CONFIRMED"
          changeType="positive"
          icon={<Car className="w-5 h-5 text-indigo-600" />}
          description="Zone A • Concourse Level 1"
        />
        <StatCard
          title="Available Spaces"
          value={isLoading ? '...' : String(availableCount)}
          change="LIVE"
          changeType="positive"
          icon={<Compass className="w-5 h-5 text-emerald-600" />}
          description={totalCount > 0 ? `Out of ${totalCount} Total Bays` : 'Across Facility Floor Levels'}
        />
        <StatCard
          title="Time Remaining"
          value="02h 45m"
          change="VALID"
          changeType="neutral"
          icon={<Clock className="w-5 h-5 text-amber-600" />}
          description="Valid until 02:00 PM Today"
        />
        <StatCard
          title="Simulated Entry"
          value="Ready"
          change="TEST PASS"
          changeType="positive"
          icon={<PlayCircle className="w-5 h-5 text-indigo-600" />}
          description="Gate barrier trigger ready"
        />
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Active Reservation Pass */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Current Reservation Pass</h2>
              <p className="text-xs text-slate-500">Active parking pass for current facility visit</p>
            </div>
            <Button size="sm" onClick={() => onNavigate('map-reservation')} id="btn-driver-nav-map">
              <MapPin className="w-3.5 h-3.5 mr-1" />
              Map & Reserve Spot
            </Button>
          </div>

          <BookingCard onSimulateEntry={() => onNavigate('entry-simulation')} />
        </div>

        {/* Right Col: Recent Activity Logs */}
        <div className="space-y-6">
          <Card title="Recent Activity Logs" subtitle="Driver history log">
            <div className="space-y-3">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-800 block">Spot B-01 • Level 2</span>
                  <span className="text-[10px] text-slate-400">Yesterday at 04:15 PM</span>
                </div>
                <Badge variant="neutral">Completed</Badge>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-800 block">Spot A-04 • Level 1</span>
                  <span className="text-[10px] text-slate-400">16-Aug-2026 at 09:30 AM</span>
                </div>
                <Badge variant="neutral">Completed</Badge>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DriverDashboardPage;
