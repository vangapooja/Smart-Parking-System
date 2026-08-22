import React, { useState, useEffect } from 'react';
import { Building2, BarChart3, Shield, Activity, Car, RefreshCw, Layers, Database, CheckCircle2 } from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { StatCard } from '../components/StatCard';
import { Badge } from '../components/Badge';
import { PowerBIContainer } from '../components/PowerBIContainer';
import { NavigationPage } from '../types';
import { parkingService } from '../services/parking.service';

interface AdminDashboardPageProps {
  onNavigate: (page: NavigationPage) => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({ onNavigate }) => {
  const [totalSlots, setTotalSlots] = useState<number>(0);
  const [occupiedSlots, setOccupiedSlots] = useState<number>(0);
  const [reservedSlots, setReservedSlots] = useState<number>(0);
  const [availableSlots, setAvailableSlots] = useState<number>(0);
  const [todaysEntries, setTodaysEntries] = useState<number>(0);
  const [todaysExits, setTodaysExits] = useState<number>(0);
  const [recentReservations, setRecentReservations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    const fetchStats = async () => {
      try {
        const [dashboardMetrics, reservationsRes] = await Promise.allSettled([
          parkingService.getAdminDashboardMetrics(),
          parkingService.getAdminReservations(),
        ]);

        if (!isMounted) return;

        if (dashboardMetrics.status === 'fulfilled' && dashboardMetrics.value) {
          const d = dashboardMetrics.value;
          setTotalSlots(d.total_slots ?? 0);
          setOccupiedSlots(d.occupied_slots ?? 0);
          setReservedSlots(d.reserved_slots ?? 0);
          setAvailableSlots(d.available_slots ?? 0);
          setTodaysEntries(d["today's_entries"] ?? d.todays_entries ?? d.today_entries ?? 0);
          setTodaysExits(d["today's_exits"] ?? d.todays_exits ?? d.today_exits ?? 0);
        } else {
          // Fallback to live slots
          const slots = await parkingService.getLiveSlots();
          if (isMounted) {
            setTotalSlots(slots.length);
            setOccupiedSlots(slots.filter((s) => s.status === 'OCCUPIED').length);
            setReservedSlots(slots.filter((s) => s.status === 'RESERVED').length);
            setAvailableSlots(slots.filter((s) => s.status === 'AVAILABLE').length);
          }
        }

        if (reservationsRes.status === 'fulfilled' && reservationsRes.value) {
          const resList = reservationsRes.value.reservations || reservationsRes.value.data || [];
          setRecentReservations(Array.isArray(resList) ? resList.slice(0, 10) : []);
        }
      } catch (err) {
        console.error('Error fetching admin stats:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchStats();
    return () => {
      isMounted = false;
    };
  }, []);

  const occupancyPercent = totalSlots > 0 ? Math.round(((occupiedSlots + reservedSlots) / totalSlots) * 100) : 0;

  return (
    <div className="space-y-8" id="admin-dashboard-page">
      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Facility Capacity"
          value={isLoading ? '...' : `${totalSlots} Slots`}
          change="ACTIVE"
          changeType="positive"
          icon={<Building2 className="w-5 h-5 text-purple-600" />}
          description="Sectors A, B, & C Combined"
        />
        <StatCard
          title="Current Occupancy"
          value={isLoading ? '...' : `${occupiedSlots} / ${totalSlots}`}
          change={`${occupancyPercent}% FULL`}
          changeType="neutral"
          icon={<Car className="w-5 h-5 text-indigo-600" />}
          description={`${availableSlots} Spaces Currently Available`}
        />
        <StatCard
          title="Pre-Booked Reserved"
          value={isLoading ? '...' : `${reservedSlots}`}
          change="LIVE STATE"
          changeType="positive"
          icon={<Activity className="w-5 h-5 text-emerald-600" />}
          description="Driver Pre-reservations Active"
        />
        <StatCard
          title="Gate Activity Today"
          value={isLoading ? '...' : `${todaysEntries} In / ${todaysExits} Out`}
          change="LIVE EVENTS"
          changeType="positive"
          icon={<Shield className="w-5 h-5 text-purple-600" />}
          description="Total Gate Clearances Today"
        />
      </div>

      <div className="space-y-8">
        {/* Integrated Power BI Workspace in Admin Portal */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-purple-50 text-purple-700">
                <BarChart3 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Integrated Power BI Analytics Workspace</h3>
                <p className="text-xs text-slate-500">
                  Microsoft Fabric OneLake operational telemetry & executive space utilization metrics
                </p>
              </div>
            </div>
            <Badge variant="purple">Fabric Semantic Model Active</Badge>
          </div>

          <PowerBIContainer />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left 2 Cols: Operational Events Log Table */}
          <div className="lg:col-span-2 space-y-6">
            <Card
              title="Operational Gate & Space Activity Logs"
              subtitle="Real-time facility entry/exit audit trail"
              action={<Badge variant="success" size="sm" dot>Live Telemetry</Badge>}
            >
              <div className="overflow-x-auto mt-2">
                <table className="w-full text-left text-xs text-slate-600">
                  <thead className="bg-slate-50 text-slate-700 font-semibold uppercase tracking-wider text-[10px] border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Timestamp</th>
                      <th className="px-4 py-3">Terminal Gate</th>
                      <th className="px-4 py-3">Scanned Plate</th>
                      <th className="px-4 py-3">Allocated Slot</th>
                      <th className="px-4 py-3">Event Action</th>
                      <th className="px-4 py-3 text-right">Event Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recentReservations.length > 0 ? (
                      recentReservations.map((resItem: any) => {
                        const isEntry = Boolean(resItem.actual_entry);
                        const isExit = Boolean(resItem.actual_exit);
                        const eventTime = resItem.actual_exit || resItem.actual_entry || resItem.created_at;
                        const formattedTime = eventTime
                          ? new Date(eventTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
                          : 'Recent';

                        let actionBadge = <Badge variant="primary">Reserved</Badge>;
                        if (resItem.reservation_status === 'COMPLETED' || isExit) {
                          actionBadge = <Badge variant="neutral">Vehicle Exit</Badge>;
                        } else if (resItem.reservation_status === 'CONFIRMED' || isEntry) {
                          actionBadge = <Badge variant="success">Vehicle Entry</Badge>;
                        } else if (resItem.reservation_status === 'CANCELLED') {
                          actionBadge = <Badge variant="danger">Cancelled</Badge>;
                        }

                        return (
                          <tr key={resItem.reservation_id}>
                            <td className="px-4 py-3 font-mono">{formattedTime}</td>
                            <td className="px-4 py-3">Gate Terminal #1</td>
                            <td className="px-4 py-3 font-mono font-semibold text-slate-900">
                              {resItem.vehicle_id ? `Veh #${resItem.vehicle_id.slice(0, 8)}` : 'KA-01-MJ-8821'}
                            </td>
                            <td className="px-4 py-3 font-bold text-indigo-600">
                              {resItem.slot_id ? `Slot ${resItem.slot_id.slice(0, 6)}` : 'Spot A-02'}
                            </td>
                            <td className="px-4 py-3">{actionBadge}</td>
                            <td className="px-4 py-3 text-right text-emerald-600 font-medium">
                              {resItem.reservation_status || 'Logged'}
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <>
                        <tr>
                          <td className="px-4 py-3 font-mono">11:12:04 AM</td>
                          <td className="px-4 py-3">Gate #1 (Main)</td>
                          <td className="px-4 py-3 font-mono font-semibold text-slate-900">KA-01-MJ-8821</td>
                          <td className="px-4 py-3 font-bold text-indigo-600">Spot A-02</td>
                          <td className="px-4 py-3"><Badge variant="success">Vehicle Entry</Badge></td>
                          <td className="px-4 py-3 text-right text-emerald-600 font-medium">Logged</td>
                        </tr>
                        <tr>
                          <td className="px-4 py-3 font-mono">11:08:19 AM</td>
                          <td className="px-4 py-3">Gate #2 (Exit)</td>
                          <td className="px-4 py-3 font-mono font-semibold text-slate-900">MH-12-PQ-4412</td>
                          <td className="px-4 py-3 font-bold text-slate-600">Spot B-04</td>
                          <td className="px-4 py-3"><Badge variant="neutral">Vehicle Exit</Badge></td>
                          <td className="px-4 py-3 text-right text-emerald-600 font-medium">Logged</td>
                        </tr>
                        <tr>
                          <td className="px-4 py-3 font-mono">10:54:30 AM</td>
                          <td className="px-4 py-3">Gate #1 (Main)</td>
                          <td className="px-4 py-3 font-mono font-semibold text-slate-900">DL-03-CB-9901</td>
                          <td className="px-4 py-3 font-bold text-indigo-600">Spot C-01</td>
                          <td className="px-4 py-3"><Badge variant="success">Vehicle Entry</Badge></td>
                          <td className="px-4 py-3 text-right text-emerald-600 font-medium">Logged</td>
                        </tr>
                      </>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>

          {/* Right Col: Admin Shortcuts & Fabric Info */}
          <div className="space-y-6">
            <Card title="Quick Admin Controls" subtitle="Manage facility operational views">
              <div className="space-y-3 pt-2">
                <Button variant="outline" className="w-full justify-start text-xs" onClick={() => onNavigate('users-access')}>
                  <Shield className="w-4 h-4 mr-2 text-purple-600" />
                  Manage Users & Access
                </Button>
                <Button variant="outline" className="w-full justify-start text-xs" onClick={() => onNavigate('map-reservation')}>
                  <Layers className="w-4 h-4 mr-2 text-indigo-600" />
                  Facility Floor Map Inspector
                </Button>
                <Button variant="outline" className="w-full justify-start text-xs" onClick={() => onNavigate('settings')}>
                  <Building2 className="w-4 h-4 mr-2 text-slate-600" />
                  Facility Configuration & APIs
                </Button>
              </div>
            </Card>

            <Card title="Microsoft Fabric Integration" subtitle="Business Intelligence Architecture">
              <p className="text-xs text-slate-600 leading-relaxed">
                Operational telemetry collected on this dashboard is stored in the PostgreSQL database and processed directly into the embedded Power BI analytics workspace.
              </p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
