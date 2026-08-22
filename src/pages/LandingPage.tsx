import React from 'react';
import { ArrowRight, Car, MapPin, PlayCircle, LogIn, UserPlus, CheckCircle2 } from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { NavigationPage } from '../types';

interface LandingPageProps {
  onNavigate: (page: NavigationPage) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  return (
    <div className="w-full" id="landing-page">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 px-6 bg-gradient-to-b from-indigo-50/70 via-white to-slate-50 border-b border-slate-200/80">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse"></span>
            Single Facility Smart Parking System
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.1]">
            Seamless Smart Parking <br />
            <span className="text-indigo-600">for Modern Facilities</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed font-normal">
            Check live space availability across floor levels, reserve your preferred parking slot on the interactive map, and experience fast gate entry via license plate recognition.
          </p>

          <div className="pt-4 flex items-center justify-center gap-4 flex-wrap">
            <Button size="lg" onClick={() => onNavigate('sign-in')} id="btn-hero-signin">
              <LogIn className="w-4 h-4 mr-2" />
              Sign In
            </Button>
            <Button size="lg" variant="outline" onClick={() => onNavigate('sign-up')} id="btn-hero-signup">
              <UserPlus className="w-4 h-4 mr-2" />
              Create Driver Account
            </Button>
          </div>

          <div className="pt-2 text-xs text-slate-500 flex items-center justify-center gap-6 flex-wrap">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Real-time Slot Availability
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Interactive Floor Map
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> LPR Barrier Automation
            </span>
          </div>
        </div>
      </section>

      {/* Feature Pillars */}
      <section className="max-w-7xl mx-auto py-16 px-6">
        <div className="text-center mb-12">
          <h2 className="text-2xl font-bold text-slate-900">Facility Operations & Driver Experience</h2>
          <p className="text-xs text-slate-500 mt-1">
            Engineered for frictionless arrival, space reservation, and secure facility gate access.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card
            title="Real-Time Space Availability"
            subtitle="Floor & Zone Telemetry"
            action={<Car className="w-5 h-5 text-indigo-600" />}
          >
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              View live space counts per floor level (Level 1, Level 2, and Level 3) with real-time sector capacity indicators.
            </p>
            <div className="mt-4">
              <Button size="sm" variant="outline" className="w-full" onClick={() => onNavigate('sign-in')}>
                View Live Availability
              </Button>
            </div>
          </Card>

          <Card
            title="Interactive Map & Reservation"
            subtitle="Visual Slot Selection"
            action={<MapPin className="w-5 h-5 text-emerald-600" />}
          >
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Inspect spatial slot geometry, filter EV charging or accessible bays, and pre-book your designated parking spot directly from the visual map.
            </p>
            <div className="mt-4">
              <Button size="sm" variant="outline" className="w-full" onClick={() => onNavigate('sign-in')}>
                Reserve on Floor Map
              </Button>
            </div>
          </Card>

          <Card
            title="Fast Gate Entry Simulation"
            subtitle="Automated LPR Terminal"
            action={<PlayCircle className="w-5 h-5 text-purple-600" />}
          >
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Test automated barrier gate triggers with optical license plate recognition and active booking pass verification at facility entry terminals.
            </p>
            <div className="mt-4">
              <Button size="sm" variant="outline" className="w-full" onClick={() => onNavigate('sign-in')}>
                Simulate Gate Entry
              </Button>
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
