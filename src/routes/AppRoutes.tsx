import React, { useState, useEffect } from 'react';
import { UserRole, NavigationPage } from '../types';
import { authService } from '../services/auth.service';

import { PublicLayout } from '../layouts/PublicLayout';
import { DriverLayout } from '../layouts/DriverLayout';
import { AdminLayout } from '../layouts/AdminLayout';

import { LandingPage } from '../pages/LandingPage';
import { AuthPage } from '../pages/AuthPage';
import { DriverDashboardPage } from '../pages/DriverDashboardPage';
import { ParkingAvailabilityPage } from '../pages/ParkingAvailabilityPage';
import { ParkingMapBookingPage } from '../pages/ParkingMapBookingPage';
import { EntrySimulationPage } from '../pages/EntrySimulationPage';
import { AdminDashboardPage } from '../pages/AdminDashboardPage';
import { UsersAccessPage } from '../pages/UsersAccessPage';
import { AnalyticsPage } from '../pages/AnalyticsPage';
import { SettingsPage } from '../pages/SettingsPage';

export const AppRoutes: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<NavigationPage>('landing');
  const [currentRole, setCurrentRole] = useState<UserRole>(null);
  const [userEmail, setUserEmail] = useState<string>('');
  const [history, setHistory] = useState<NavigationPage[]>(['landing']);
  const [isVerifyingSession, setIsVerifyingSession] = useState<boolean>(true);

  // Check existing JWT session on initial application mount
  useEffect(() => {
    const verifyInitialSession = async () => {
      if (authService.isAuthenticated()) {
        try {
          const profile = await authService.getProfile();
          if (profile.success && profile.role) {
            setCurrentRole(profile.role);
            if (profile.user?.email) {
              setUserEmail(profile.user.email);
            }
          } else {
            authService.logout();
            setCurrentRole(null);
          }
        } catch (e) {
          // Token expired or invalid
          authService.logout();
          setCurrentRole(null);
        }
      }
      setIsVerifyingSession(false);
    };

    verifyInitialSession();

    // Listen for custom session expiration event
    const handleSessionExpired = () => {
      authService.logout();
      setCurrentRole(null);
      setUserEmail('');
      setCurrentPage('sign-in');
    };

    window.addEventListener('parkiq:session_expired', handleSessionExpired);
    return () => {
      window.removeEventListener('parkiq:session_expired', handleSessionExpired);
    };
  }, []);

  const handleNavigate = (page: NavigationPage) => {
    // Check Protected Route requirement: If accessing internal page without active JWT session, redirect to login
    const isPublicPage = page === 'landing' || page === 'sign-in' || page === 'sign-up';
    if (!isPublicPage && !authService.isAuthenticated()) {
      setCurrentPage('sign-in');
      setHistory(['landing', 'sign-in']);
      return;
    }

    // If navigating to landing / sign-out, handle clean logout
    if (page === 'landing' && (currentPage !== 'sign-in' && currentPage !== 'sign-up')) {
      authService.logout();
      setCurrentRole(null);
      setUserEmail('');
    }

    setHistory((prev) => [...prev, page]);
    setCurrentPage(page);
  };

  const handleBack = () => {
    if (history.length > 1) {
      const newHistory = [...history];
      newHistory.pop(); // Remove current
      const prevPage = newHistory[newHistory.length - 1];
      setHistory(newHistory);
      setCurrentPage(prevPage);
    } else {
      // Fallback
      if (currentRole === 'admin') {
        setCurrentPage('admin-dashboard');
      } else if (currentRole === 'driver') {
        setCurrentPage('driver-dashboard');
      } else {
        setCurrentPage('landing');
      }
    }
  };

  const handleLoginSuccess = (role: 'admin' | 'driver', email: string) => {
    setCurrentRole(role);
    setUserEmail(email);
  };

  const handleSwitchRole = () => {
    if (currentRole === 'admin') {
      setCurrentRole('driver');
      setCurrentPage('driver-dashboard');
    } else {
      setCurrentRole('admin');
      setCurrentPage('admin-dashboard');
    }
  };

  // Public Flow Pages (Landing, Sign In, Sign Up)
  if (currentPage === 'landing' || currentPage === 'sign-in' || currentPage === 'sign-up') {
    return (
      <PublicLayout currentRole={currentRole} onNavigate={handleNavigate}>
        {currentPage === 'landing' && <LandingPage onNavigate={handleNavigate} />}
        {currentPage === 'sign-in' && (
          <AuthPage mode="sign-in" onNavigate={handleNavigate} onLoginSuccess={handleLoginSuccess} />
        )}
        {currentPage === 'sign-up' && (
          <AuthPage mode="sign-up" onNavigate={handleNavigate} onLoginSuccess={handleLoginSuccess} />
        )}
      </PublicLayout>
    );
  }

  // Driver Pages Flow
  if (
    currentRole === 'driver' ||
    currentPage === 'driver-dashboard' ||
    currentPage === 'parking-availability' ||
    (currentPage === 'map-reservation' && currentRole !== 'admin') ||
    currentPage === 'entry-simulation' ||
    (currentPage === 'settings' && currentRole !== 'admin')
  ) {
    const titles: Record<string, { title: string; subtitle: string }> = {
      'driver-dashboard': { title: 'Driver Operations Dashboard', subtitle: 'Welcome to ParkIQ Driver Portal' },
      'parking-availability': { title: 'Facility Parking Availability', subtitle: 'Live capacity per sector and floor level' },
      'map-reservation': { title: 'Parking Map & Reservation', subtitle: 'Select spatial slot & confirm reservation pass' },
      'entry-simulation': { title: 'Gate Entry Simulation', subtitle: 'Test license plate recognition barrier entry' },
      'settings': { title: 'Driver Profile Settings', subtitle: 'Vehicle & account notification preferences' },
    };

    const activeMeta = titles[currentPage] || { title: 'Driver Portal', subtitle: 'ParkIQ Smart Parking' };

    return (
      <DriverLayout
        currentPage={currentPage}
        currentRole="driver"
        onNavigate={handleNavigate}
        onSwitchRole={handleSwitchRole}
        onBack={handleBack}
        title={activeMeta.title}
        subtitle={activeMeta.subtitle}
      >
        {currentPage === 'driver-dashboard' && <DriverDashboardPage onNavigate={handleNavigate} />}
        {currentPage === 'parking-availability' && <ParkingAvailabilityPage onNavigate={handleNavigate} />}
        {currentPage === 'map-reservation' && <ParkingMapBookingPage onNavigate={handleNavigate} />}
        {currentPage === 'entry-simulation' && <EntrySimulationPage onNavigate={handleNavigate} />}
        {currentPage === 'settings' && <SettingsPage currentRole="driver" />}
      </DriverLayout>
    );
  }

  // Admin Pages Flow
  const adminTitles: Record<string, { title: string; subtitle: string }> = {
    'admin-dashboard': { title: 'Facility Operations Dashboard', subtitle: 'Real-time telemetry and space monitoring' },
    'map-reservation': { title: 'Facility Parking Floor Map', subtitle: 'Real-time slot geometry and status breakdown' },
    'users-access': { title: 'Users & Access Management', subtitle: 'Manage facility user roles and permissions' },
    'analytics': { title: 'Microsoft Fabric Analytics', subtitle: 'Live business intelligence powered by Microsoft Fabric and Power BI.' },
    'settings': { title: 'Facility Configuration Settings', subtitle: 'Gate API gateways & Fabric workspace GUIDs' },
  };

  const activeAdminMeta = adminTitles[currentPage] || { title: 'Administrator Portal', subtitle: 'ParkIQ Smart Facility' };

  return (
    <AdminLayout
      currentPage={currentPage}
      currentRole="admin"
      onNavigate={handleNavigate}
      onSwitchRole={handleSwitchRole}
      onBack={handleBack}
      title={activeAdminMeta.title}
      subtitle={activeAdminMeta.subtitle}
    >
      {currentPage === 'admin-dashboard' && <AdminDashboardPage onNavigate={handleNavigate} />}
      {currentPage === 'map-reservation' && <ParkingMapBookingPage onNavigate={handleNavigate} isAdminView />}
      {currentPage === 'users-access' && <UsersAccessPage onNavigate={handleNavigate} />}
      {currentPage === 'analytics' && <AnalyticsPage />}
      {currentPage === 'settings' && <SettingsPage currentRole="admin" />}
    </AdminLayout>
  );
};
