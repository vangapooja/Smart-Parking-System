import React from 'react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { UserRole, NavigationPage } from '../types';

interface PublicLayoutProps {
  children: React.ReactNode;
  currentRole: UserRole;
  onNavigate: (page: NavigationPage) => void;
}

export const PublicLayout: React.FC<PublicLayoutProps> = ({
  children,
  currentRole,
  onNavigate,
}) => {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50 font-sans text-slate-900 antialiased">
      <Navbar currentRole={currentRole} onNavigate={onNavigate} />
      <main className="flex-1 w-full">{children}</main>
      <Footer />
    </div>
  );
};
