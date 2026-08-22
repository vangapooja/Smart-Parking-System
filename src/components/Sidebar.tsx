import React from 'react';
import {
  LayoutDashboard,
  Car,
  MapPin,
  PlayCircle,
  BarChart3,
  Settings as SettingsIcon,
  Shield,
  LogOut,
  Building2,
  Users,
} from 'lucide-react';
import { Logo } from './Logo';
import { UserRole, NavigationPage } from '../types';

interface SidebarProps {
  currentRole: UserRole;
  currentPage: NavigationPage;
  onNavigate: (page: NavigationPage) => void;
  onSwitchRole: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentRole,
  currentPage,
  onNavigate,
  onSwitchRole,
}) => {
  const driverNavItems: { id: NavigationPage; label: string; icon: React.ReactNode; category: string }[] = [
    { id: 'driver-dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" />, category: 'Operation' },
    { id: 'parking-availability', label: 'Availability', icon: <Car className="w-4 h-4" />, category: 'Operation' },
    { id: 'map-reservation', label: 'Map & Reservation', icon: <MapPin className="w-4 h-4" />, category: 'Operation' },
    { id: 'entry-simulation', label: 'Gate Entry Sim', icon: <PlayCircle className="w-4 h-4" />, category: 'Services' },
    { id: 'settings', label: 'Driver Settings', icon: <SettingsIcon className="w-4 h-4" />, category: 'Account' },
  ];

  const adminNavItems: { id: NavigationPage; label: string; icon: React.ReactNode; category: string }[] = [
    { id: 'admin-dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" />, category: 'Operation' },
    { id: 'map-reservation', label: 'Facility Map View', icon: <MapPin className="w-4 h-4" />, category: 'Operation' },
    { id: 'users-access', label: 'Users & Access', icon: <Users className="w-4 h-4" />, category: 'Governance' },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" />, category: 'Intelligence' },
    { id: 'settings', label: 'Facility Settings', icon: <SettingsIcon className="w-4 h-4" />, category: 'Intelligence' },
  ];

  const items = currentRole === 'admin' ? adminNavItems : driverNavItems;

  // Group items by category
  const categories = Array.from(new Set(items.map((i) => i.category)));

  return (
    <aside className="w-64 border-r border-slate-200 bg-slate-50 flex flex-col shrink-0 min-h-screen">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-200 bg-white">
        <Logo
          size="md"
          subtitleText="Single Facility System"
          onClick={() => onNavigate('landing')}
        />
      </div>

      {/* Role Badge Banner (Driver has NO switch button) */}
      <div className="p-4 pb-2">
        <div className="px-3 py-2.5 rounded-lg bg-white border border-slate-200 flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-2 min-w-0">
            <Building2 className={`w-4 h-4 shrink-0 ${currentRole === 'admin' ? 'text-purple-600' : 'text-indigo-600'}`} />
            <span className="text-xs font-semibold text-slate-800 truncate">
              {currentRole === 'admin' ? 'Administrator' : 'Driver Portal'}
            </span>
          </div>
          {currentRole === 'admin' && (
            <button
              onClick={() => onNavigate('users-access')}
              className="text-[10px] font-bold text-purple-600 hover:text-purple-800 underline cursor-pointer shrink-0 ml-1"
            >
              Roles
            </button>
          )}
        </div>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 p-4 space-y-4 overflow-y-auto">
        {categories.map((category) => {
          const categoryItems = items.filter((i) => i.category === category);
          return (
            <div key={category} className="space-y-1">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-3 mb-1.5">
                {category}
              </div>
              {categoryItems.map((item) => {
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onNavigate(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-md font-medium text-sm transition-colors cursor-pointer text-left ${
                      isActive
                        ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <span className={`shrink-0 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`}>
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Bottom Profile / Exit Section */}
      <div className="p-4 border-t border-slate-200 bg-white space-y-3">
        <div className="flex items-center gap-3 px-1">
          <div className={`w-8 h-8 rounded-full border flex items-center justify-center font-bold text-xs shrink-0 ${
            currentRole === 'admin'
              ? 'bg-purple-100 border-purple-200 text-purple-700'
              : 'bg-indigo-100 border-indigo-200 text-indigo-700'
          }`}>
            {currentRole === 'admin' ? 'AD' : 'DR'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold truncate text-slate-800">
              {currentRole === 'admin' ? 'Admin Account' : 'Driver Account'}
            </div>
            <div className="text-[10px] text-slate-500 truncate">
              {currentRole === 'admin' ? 'Facility Admin' : 'Registered Driver'}
            </div>
          </div>
        </div>

        <button
          onClick={() => onNavigate('landing')}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
