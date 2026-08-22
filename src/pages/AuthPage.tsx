import React, { useState } from 'react';
import {
  LogIn,
  UserPlus,
  ArrowLeft,
  KeyRound,
  Mail,
  User,
  Phone,
  Car,
  CheckCircle2,
  AlertCircle,
  Palette,
  Shield,
} from 'lucide-react';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Logo } from '../components/Logo';
import { TodoNotice } from '../components/TodoNotice';
import { NavigationPage, UserRole } from '../types';
import { authService } from '../services/auth.service';

interface AuthPageProps {
  mode: 'sign-in' | 'sign-up';
  onNavigate: (page: NavigationPage) => void;
  onLoginSuccess: (role: 'admin' | 'driver', email: string) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ mode, onNavigate, onLoginSuccess }) => {
  const [isSignIn, setIsSignIn] = useState(mode === 'sign-in');

  // Sign In Form States
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Sign Up Form States
  const [fullName, setFullName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [vehicleType, setVehicleType] = useState('Sedan');
  const [vehicleModel, setVehicleModel] = useState('');
  const [vehicleColor, setVehicleColor] = useState('');

  // Status & Feedback States
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Sync mode if changed externally
  React.useEffect(() => {
    setIsSignIn(mode === 'sign-in');
    setErrorMessage(null);
    setSuccessMessage(null);
  }, [mode]);

  // Handle Login Submission
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!loginEmail || !loginPassword) {
      setErrorMessage('Please provide both email address and password.');
      return;
    }

    setIsLoading(true);

    try {
      // Call authentication service (axios)
      const response = await authService.login({
        email: loginEmail,
        password: loginPassword,
      });

      if (response.success && response.role) {
        // Clear sensitive inputs
        setLoginPassword('');
        // Notify parent router of successful login and backend-determined role
        onLoginSuccess(response.role, loginEmail);

        // Redirect based on backend role
        if (response.role === 'admin') {
          onNavigate('admin-dashboard');
        } else {
          onNavigate('driver-dashboard');
        }
      } else {
        setErrorMessage(response.error || 'Authentication failed. Please verify your credentials.');
      }
    } catch (err: any) {
      setErrorMessage(
        err.message || 'Unable to connect to the authentication service. Please check your connection.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Sign Up Submission
  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    // Validation
    if (
      !fullName ||
      !signupEmail ||
      !phoneNumber ||
      !signupPassword ||
      !confirmPassword ||
      !vehicleNumber ||
      !vehicleType ||
      !vehicleModel ||
      !vehicleColor
    ) {
      setErrorMessage('All user and vehicle fields are required for registration.');
      return;
    }

    if (signupPassword !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please re-enter your password.');
      return;
    }

    if (signupPassword.length < 6) {
      setErrorMessage('Password must be at least 6 characters in length.');
      return;
    }

    setIsLoading(true);

    try {
      // Call registration service (axios)
      const response = await authService.signup({
        fullName,
        email: signupEmail,
        phoneNumber,
        password: signupPassword,
        vehicleNumber,
        vehicleType,
        vehicleModel,
        vehicleColor,
      });

      if (response.success) {
        // Clear sensitive fields
        setSignupPassword('');
        setConfirmPassword('');
        setSuccessMessage('Account and vehicle registered successfully! Please sign in with your credentials.');

        // Pre-fill email for sign-in and redirect to Login
        setLoginEmail(signupEmail);
        setIsSignIn(true);
      } else {
        setErrorMessage(response.error || 'Failed to complete registration.');
      }
    } catch (err: any) {
      setErrorMessage(
        err.message || 'Unable to complete signup. Please ensure backend is reachable and email is unique.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex flex-col items-center justify-center p-4 sm:p-6 py-10">
      <div className={`w-full ${isSignIn ? 'max-w-md' : 'max-w-xl'} space-y-6 transition-all duration-200`}>
        {/* Back Navigation */}
        <button
          onClick={() => onNavigate('landing')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Facility Home</span>
        </button>

        {/* Auth Card Container */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
          {/* Header */}
          <div className="text-center space-y-3">
            <div className="flex justify-center">
              <Logo size="lg" showSubtitle={false} />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              {isSignIn ? 'Sign In to ParkIQ' : 'Driver & Vehicle Registration'}
            </h1>
            <p className="text-xs text-slate-500">
              {isSignIn
                ? 'Enter your registered credentials to access your portal'
                : 'Create your driver account and register your vehicle for automated gate entry'}
            </p>
          </div>

          <TodoNotice note="POST /api/v1/auth/signup and POST /api/v1/auth/login handled by backend service" compact />

          {/* Feedback Messages */}
          {errorMessage && (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-xs text-red-700 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <span className="leading-relaxed font-medium">{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-2.5 text-xs text-emerald-800 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed font-medium">{successMessage}</span>
            </div>
          )}

          {/* Sign In Form */}
          {isSignIn ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                placeholder="e.g. driver@example.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                icon={<Mail className="w-4 h-4 text-slate-400" />}
                required
                disabled={isLoading}
              />

              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                icon={<KeyRound className="w-4 h-4 text-slate-400" />}
                required
                disabled={isLoading}
              />

              <Button type="submit" className="w-full" isLoading={isLoading} disabled={isLoading}>
                <LogIn className="w-4 h-4 mr-1.5" />
                Sign In
              </Button>
            </form>
          ) : (
            /* Sign Up Form (User & Vehicle Registration) */
            <form onSubmit={handleSignupSubmit} className="space-y-5">
              {/* Section 1: User Account Details */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 pb-1 border-b border-slate-100">
                  <User className="w-4 h-4 text-indigo-600" />
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    1. Driver Information
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    label="Full Name"
                    placeholder="e.g. Alex Johnson"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    disabled={isLoading}
                  />

                  <Input
                    label="Phone Number"
                    placeholder="e.g. +1 555-0199"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    icon={<Phone className="w-4 h-4 text-slate-400" />}
                    required
                    disabled={isLoading}
                  />
                </div>

                <Input
                  label="Email Address"
                  type="email"
                  placeholder="e.g. alex@example.com"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  icon={<Mail className="w-4 h-4 text-slate-400" />}
                  required
                  disabled={isLoading}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    label="Password"
                    type="password"
                    placeholder="Min 6 characters"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    icon={<KeyRound className="w-4 h-4 text-slate-400" />}
                    required
                    disabled={isLoading}
                  />

                  <Input
                    label="Confirm Password"
                    type="password"
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    icon={<KeyRound className="w-4 h-4 text-slate-400" />}
                    required
                    disabled={isLoading}
                  />
                </div>
              </div>

              {/* Section 2: Vehicle Registration Details */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-2 pb-1 border-b border-slate-100">
                  <Car className="w-4 h-4 text-purple-600" />
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    2. Primary Vehicle Details
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    label="Vehicle Number / License Plate"
                    placeholder="e.g. KA-01-MJ-8821"
                    value={vehicleNumber}
                    onChange={(e) => setVehicleNumber(e.target.value)}
                    required
                    disabled={isLoading}
                  />

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                      Vehicle Type
                    </label>
                    <select
                      value={vehicleType}
                      onChange={(e) => setVehicleType(e.target.value)}
                      disabled={isLoading}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 cursor-pointer"
                    >
                      <option value="Sedan">Sedan</option>
                      <option value="SUV">SUV</option>
                      <option value="EV / Electric">EV / Electric Vehicle</option>
                      <option value="Hatchback">Hatchback</option>
                      <option value="Truck / Van">Truck / Van</option>
                      <option value="Motorcycle">Motorcycle</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    label="Vehicle Model"
                    placeholder="e.g. Tesla Model 3"
                    value={vehicleModel}
                    onChange={(e) => setVehicleModel(e.target.value)}
                    required
                    disabled={isLoading}
                  />

                  <Input
                    label="Vehicle Color"
                    placeholder="e.g. Pearl White"
                    value={vehicleColor}
                    onChange={(e) => setVehicleColor(e.target.value)}
                    icon={<Palette className="w-4 h-4 text-slate-400" />}
                    required
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div className="pt-2">
                <Button type="submit" className="w-full" isLoading={isLoading} disabled={isLoading}>
                  <UserPlus className="w-4 h-4 mr-1.5" />
                  Complete Registration
                </Button>
              </div>
            </form>
          )}

          {/* Toggle Between Sign In & Sign Up Modes */}
          <div className="pt-2 text-center text-xs text-slate-500 border-t border-slate-100">
            {isSignIn ? (
              <p>
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setIsSignIn(false);
                    setErrorMessage(null);
                    setSuccessMessage(null);
                  }}
                  className="font-bold text-indigo-600 hover:text-indigo-800 underline cursor-pointer"
                  disabled={isLoading}
                >
                  Create Driver & Vehicle Account
                </button>
              </p>
            ) : (
              <p>
                Already have a registered account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setIsSignIn(true);
                    setErrorMessage(null);
                    setSuccessMessage(null);
                  }}
                  className="font-bold text-indigo-600 hover:text-indigo-800 underline cursor-pointer"
                  disabled={isLoading}
                >
                  Sign In here
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
