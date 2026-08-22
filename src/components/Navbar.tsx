import React from 'react';
import { Button } from './Button';
import { Logo } from './Logo';
import { UserRole, NavigationPage } from '../types';
import { LogIn, UserPlus } from 'lucide-react';

interface NavbarProps {
  currentRole: UserRole;
  onNavigate: (page: NavigationPage) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigate }) => {
  return (
    <nav className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur-md border-b border-slate-200 px-6 py-3.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Brand */}
        <Logo size="md" onClick={() => onNavigate('landing')} />

        {/* Action Controls - Sign In and Sign Up ONLY */}
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => onNavigate('sign-in')}>
            <LogIn className="w-3.5 h-3.5 mr-1" />
            Sign In
          </Button>

          <Button variant="primary" size="sm" onClick={() => onNavigate('sign-up')}>
            <UserPlus className="w-3.5 h-3.5 mr-1" />
            Sign Up
          </Button>
        </div>
      </div>
    </nav>
  );
};
