import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { NotificationBell } from './NotificationBell';
import { ProfileMenu } from './ProfileMenu';
import { UserRole, NavigationPage } from '../types';

interface HeaderProps {
  title: string;
  subtitle?: string;
  currentRole: UserRole;
  onNavigate: (page: NavigationPage) => void;
  onSwitchRole: () => void;
  onBack?: () => void;
  showBackButton?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  currentRole,
  onNavigate,
  onSwitchRole,
  onBack,
  showBackButton = true,
}) => {
  return (
    <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-6 sm:px-8 shrink-0">
      <div className="flex items-center gap-4">
        {showBackButton && (
          <button
            onClick={onBack ? onBack : () => onNavigate(currentRole === 'admin' ? 'admin-dashboard' : 'driver-dashboard')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold shadow-2xs transition-all cursor-pointer"
            title="Go back"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Back</span>
          </button>
        )}

        <div>
          <h1 className="text-base sm:text-lg font-semibold text-slate-800 leading-tight">{title}</h1>
          {subtitle ? (
            <p className="text-[11px] sm:text-xs text-slate-500">{subtitle}</p>
          ) : (
            <p className="text-[10px] text-slate-400 font-mono">ParkIQ Facility Hub</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        <NotificationBell />
        <div className="h-7 w-[1px] bg-slate-200" />
        <ProfileMenu currentRole={currentRole} onNavigate={onNavigate} onSwitchRole={onSwitchRole} />
      </div>
    </header>
  );
};
