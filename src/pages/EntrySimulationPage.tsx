import React, { useState, useEffect } from 'react';
import { PlayCircle, ShieldCheck, Car, CheckCircle2, AlertCircle, ArrowRight, Clock, MapPin, LogOut } from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Badge } from '../components/Badge';
import { Dialog } from '../components/Dialog';
import { Toast } from '../components/Toast';
import { NavigationPage, AuthUser, Vehicle } from '../types';
import { parkingService } from '../services/parking.service';
import { authService } from '../services/auth.service';

interface EntrySimulationPageProps {
  onNavigate: (page: NavigationPage) => void;
}

export const EntrySimulationPage: React.FC<EntrySimulationPageProps> = ({ onNavigate }) => {
  const [vehiclePlate, setVehiclePlate] = useState('KA-01-MJ-8821');
  const [gateStatus, setGateStatus] = useState<'closed' | 'verifying' | 'open' | 'denied'>('closed');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isExitProcessing, setIsExitProcessing] = useState(false);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [currentVehicle, setCurrentVehicle] = useState<Vehicle | null>(null);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [showExitSuccessDialog, setShowExitSuccessDialog] = useState(false);
  const [recordedEntryTime, setRecordedEntryTime] = useState<string>('');
  const [entryMessage, setEntryMessage] = useState<string>('');
  const [exitMessage, setExitMessage] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<{ title: string; description?: string; type: 'error' | 'warning' | 'info' | 'success' } | null>(null);

  useEffect(() => {
    const loadUserData = async () => {
      try {
        if (authService.isAuthenticated()) {
          const profile = await authService.getProfile();
          if (profile.user) setCurrentUser(profile.user);
          if (profile.vehicle) {
            setCurrentVehicle(profile.vehicle);
            if (profile.vehicle.vehicleNumber) {
              setVehiclePlate(profile.vehicle.vehicleNumber);
            }
          }
        }
      } catch (err) {
        console.warn('Could not load profile in entry simulation:', err);
      }
    };
    loadUserData();
  }, []);

  const handleSimulateGate = async (action: 'open' | 'denied') => {
    if (action === 'denied') {
      setGateStatus('denied');
      setToastMessage({
        title: 'Access Denied',
        description: `No valid gate pass found for simulated plate: ${vehiclePlate}`,
        type: 'warning',
      });
      return;
    }

    setIsProcessing(true);
    setGateStatus('verifying');
    setToastMessage(null);

    const userId = currentUser?.user_id || currentUser?.userId || currentUser?.id || '96de43ac-06a4-437f-acdb-1ed489efd6dc';

    try {
      // Real backend API call: POST /api/v1/gate/entry
      const res = await parkingService.simulateGateEntry({
        user_id: userId,
      });

      if (res && res.success) {
        const entryIso = res.actual_entry || res.reservation?.actual_entry || new Date().toISOString();
        const formatted = new Date(entryIso).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        });

        setRecordedEntryTime(formatted);
        setEntryMessage(
          `Barrier arm opened for vehicle ${vehiclePlate}.\nRecorded Entry Time: ${formatted} (UTC: ${new Date(entryIso).toISOString()}).\nParking slot status is now OCCUPIED.`
        );
        setGateStatus('open');
        setShowSuccessDialog(true);
      }
    } catch (err: any) {
      console.error('Gate entry simulation failed:', err);
      setGateStatus('denied');
      const backendErrorMessage = err?.response?.data?.error || err?.response?.data?.message || err.message;
      setToastMessage({
        title: 'Gate Clearance Failed',
        description: backendErrorMessage || 'Failed to simulate gate entry barrier clearance.',
        type: 'error',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  /**
   * Real backend API call for Gate Exit Simulation using fetch() to POST /api/v1/gate/exit
   */
  const handleGateExitSimulation = async () => {
    setIsExitProcessing(true);
    setGateStatus('verifying');
    setToastMessage(null);

    const userId = currentUser?.user_id || currentUser?.userId || currentUser?.id || '96de43ac-06a4-437f-acdb-1ed489efd6dc';

    try {
      const response = await fetch('/api/v1/gate/exit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: userId,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        const exitIso = data.actual_exit || data.reservation?.actual_exit || new Date().toISOString();
        const formatted = new Date(exitIso).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        });

        setRecordedEntryTime(formatted);
        setExitMessage(
          `Exit gate barrier arm opened for vehicle ${vehiclePlate}.\nRecorded Exit Time: ${formatted} (UTC: ${new Date(exitIso).toISOString()}).\nParking slot status has been updated to AVAILABLE.`
        );
        setGateStatus('open');
        setShowExitSuccessDialog(true);
      } else {
        setGateStatus('denied');
        const backendErrorMessage = data?.error || data?.message || 'Failed to simulate gate exit barrier clearance.';
        setToastMessage({
          title: 'Gate Exit Failed',
          description: backendErrorMessage,
          type: 'error',
        });
      }
    } catch (err: any) {
      console.error('Gate exit simulation failed:', err);
      setGateStatus('denied');
      setToastMessage({
        title: 'Gate Exit Error',
        description: err.message || 'Network error during gate exit simulation.',
        type: 'error',
      });
    } finally {
      setIsExitProcessing(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6" id="entry-simulation-page">
      {/* Header */}
      <div className="flex items-center justify-between p-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <PlayCircle className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">Facility Gate Simulation</h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Test license plate recognition (LPR) & gate entry/exit barrier clearance
          </p>
        </div>
        <Badge variant="purple">Gate Terminal #1</Badge>
      </div>

      <div className="space-y-6">
        {/* Barrier Visual Stage */}
        <Card className="text-center overflow-hidden border-2 border-slate-200">
          <div className="py-8 bg-slate-900 rounded-xl text-white relative flex flex-col items-center justify-center min-h-[220px]">
            {/* Gate Status Visual Badge */}
            <div className="mb-4">
              {gateStatus === 'closed' && (
                <span className="px-4 py-1.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 text-xs font-mono font-bold">
                  BARRIER ARM: CLOSED
                </span>
              )}
              {gateStatus === 'verifying' && (
                <span className="px-4 py-1.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-mono font-bold animate-pulse">
                  VERIFYING LPR PLATE PASS...
                </span>
              )}
              {gateStatus === 'open' && (
                <span className="px-4 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-mono font-bold">
                  BARRIER ARM: OPEN (VEHICLE CLEAR)
                </span>
              )}
              {gateStatus === 'denied' && (
                <span className="px-4 py-1.5 rounded-full bg-red-500/20 text-red-300 border border-red-500/40 text-xs font-mono font-bold">
                  CLEARANCE DENIED (NO PASS)
                </span>
              )}
            </div>

            {/* Graphic Representation */}
            <div className="flex items-center gap-4 my-2">
              <Car className="w-10 h-10 text-indigo-400" />
              <div
                className={`h-2 w-32 rounded-full transition-all duration-500 ${
                  gateStatus === 'open' ? '-rotate-45 bg-emerald-500 origin-right' : 'bg-red-500'
                }`}
              />
            </div>

            <span className="text-[11px] text-slate-400 font-mono mt-3">
              Scanned Plate: <span className="text-white font-bold">{vehiclePlate}</span>
            </span>
            {recordedEntryTime && gateStatus === 'open' && (
              <span className="text-[11px] text-emerald-400 font-mono mt-1 flex items-center gap-1">
                <Clock className="w-3 h-3" /> Event Recorded: {recordedEntryTime}
              </span>
            )}
          </div>

          <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
            <Input
              label="Simulated License Plate"
              value={vehiclePlate}
              onChange={(e) => setVehiclePlate(e.target.value)}
              className="w-full sm:w-64"
            />

            <div className="flex items-center gap-2 flex-wrap justify-end">
              <Button
                variant="danger"
                size="sm"
                onClick={() => handleSimulateGate('denied')}
                disabled={isProcessing || isExitProcessing}
                id="btn-simulate-deny"
              >
                Simulate Denial
              </Button>
              <Button
                variant="success"
                size="sm"
                onClick={() => handleSimulateGate('open')}
                isLoading={isProcessing}
                disabled={isExitProcessing}
                id="btn-simulate-open"
              >
                Simulate Gate Open
              </Button>
              <Button
                variant="purple"
                size="sm"
                onClick={handleGateExitSimulation}
                isLoading={isExitProcessing}
                disabled={isProcessing}
                id="btn-open-gate-exit-simulation"
              >
                <LogOut className="w-3.5 h-3.5 mr-1" />
                Open Gate Exit Simulation
              </Button>
            </div>
          </div>
        </Card>

        {/* Integration Specs */}
        <Card title="Gate Controller Integration Architecture">
          <p className="text-xs text-slate-600 leading-relaxed mb-3">
            Upon vehicle entry or exit at the physical barrier, gate sensors record arrival and departure timestamps and send payload events to the facility backend. Events are stored in PostgreSQL to support live operational reporting.
          </p>

          <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
            <Button variant="outline" size="sm" onClick={() => onNavigate('driver-dashboard')}>
              Return to Driver Dashboard
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </div>
        </Card>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-5">
          <Toast
            title={toastMessage.title}
            description={toastMessage.description}
            type={toastMessage.type}
            onClose={() => setToastMessage(null)}
          />
        </div>
      )}

      {/* Entry Success Dialog */}
      <Dialog
        isOpen={showSuccessDialog}
        onClose={() => setShowSuccessDialog(false)}
        title="Gate Barrier Clearance Approved"
        message={entryMessage}
        type="success"
        confirmText="Return to Dashboard"
        onConfirm={() => onNavigate('driver-dashboard')}
      />

      {/* Exit Success Dialog */}
      <Dialog
        isOpen={showExitSuccessDialog}
        onClose={() => setShowExitSuccessDialog(false)}
        title="Gate Exit Completed"
        message={exitMessage}
        type="success"
        confirmText="Return to Dashboard"
        onConfirm={() => onNavigate('driver-dashboard')}
      />
    </div>
  );
};

export default EntrySimulationPage;
