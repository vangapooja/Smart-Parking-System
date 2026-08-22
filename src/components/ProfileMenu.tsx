import React, { useState } from 'react';
import { User, LogOut, Settings as SettingsIcon, Shield } from 'lucide-react';
import { UserRole } from '../types';

interface ProfileMenuProps {
  currentRole: UserRole;
  onNavigate: (page: any) => void;
  onSwitchRole: () => void;
}

export const ProfileMenu: React.FC<ProfileMenuProps> = ({
  currentRole,
  onNavigate,
  onSwitchRole,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2.5 p-1.5 pr-3 rounded-xl hover:bg-slate-100 transition-all cursor-pointer border border-transparent hover:border-slate-200"
      >
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold ${
          currentRole === 'admin' ? 'bg-purple-600' : 'bg-indigo-600'
        }`}>
          {currentRole === 'admin' ? 'AD' : 'DR'}
        </div>
        <div className="text-left hidden sm:block">
          <p className="text-xs font-semibold text-slate-800 leading-none">
            {currentRole === 'admin' ? 'Facility Administrator' : 'Registered Driver'}
          </p>
          <span className="text-[10px] text-slate-500 font-medium capitalize">
            {currentRole || 'Guest'} Session
          </span>
        </div>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-slate-200/90 shadow-xl z-50 p-2">
          <div className="px-3 py-2 border-b border-slate-100 mb-1">
            <p className="text-xs font-bold text-slate-900">
              {currentRole === 'admin' ? 'Facility Administrator' : 'Registered Driver'}
            </p>
            <p className="text-[11px] text-slate-500">
              {currentRole === 'admin' ? 'Super Admin Privileges' : 'Authenticated Session'}
            </p>
          </div>

          <button
            onClick={() => {
              setIsOpen(false);
              onNavigate('settings');
            }}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
          >
            <SettingsIcon className="w-4 h-4 text-slate-500" />
            Account Settings
          </button>

          {currentRole === 'admin' && (
            <button
              onClick={() => {
                setIsOpen(false);
                onNavigate('users-access');
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-indigo-700 hover:bg-indigo-50 rounded-xl transition-colors cursor-pointer"
            >
              <Shield className="w-4 h-4 text-indigo-600" />
              Manage Users & Access
            </button>
          )}

          <div className="my-1 border-t border-slate-100" />

          <button
            onClick={() => {
              setIsOpen(false);
              onNavigate('landing');
            }}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-red-500" />
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
};
