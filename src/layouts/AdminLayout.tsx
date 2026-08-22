import React from 'react';
import { Sidebar } from '../components/Sidebar';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { UserRole, NavigationPage } from '../types';

interface AdminLayoutProps {
  children: React.ReactNode;
  currentPage: NavigationPage;
  currentRole: UserRole;
  onNavigate: (page: NavigationPage) => void;
  onSwitchRole: () => void;
  onBack?: () => void;
  title: string;
  subtitle?: string;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  children,
  currentPage,
  currentRole,
  onNavigate,
  onSwitchRole,
  onBack,
  title,
  subtitle,
}) => {
  return (
    <div className="flex min-h-screen bg-slate-50/60 font-sans text-slate-900 antialiased">
      <Sidebar
        currentRole={currentRole || 'admin'}
        currentPage={currentPage}
        onNavigate={onNavigate}
        onSwitchRole={onSwitchRole}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          title={title}
          subtitle={subtitle}
          currentRole={currentRole || 'admin'}
          onNavigate={onNavigate}
          onSwitchRole={onSwitchRole}
          onBack={onBack}
          showBackButton={currentPage !== 'admin-dashboard'}
        />

        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto">{children}</main>

        <Footer />
      </div>
    </div>
  );
};
