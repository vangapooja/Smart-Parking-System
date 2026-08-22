import React, { useState } from 'react';
import { Settings as SettingsIcon, Building2, Server, Bell, Save, Shield, Database } from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Badge } from '../components/Badge';
import { Dialog } from '../components/Dialog';
import { UserRole } from '../types';

interface SettingsPageProps {
  currentRole: UserRole;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ currentRole }) => {
  const [facilityName, setFacilityName] = useState('Central Plaza Mall & Office Parking');
  const [apiEndpoint, setApiEndpoint] = useState('https://api.facility.parkiq.com/v1');
  const [fabricWorkspaceId, setFabricWorkspaceId] = useState('00000000-0000-0000-0000-000000000000');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setShowSaveDialog(true);
    }, 400);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6" id="settings-page">
      {/* Header */}
      <div className="flex items-center justify-between p-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <SettingsIcon className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">
              {currentRole === 'admin' ? 'Facility & Integration Settings' : 'Driver Account Settings'}
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage system endpoints, Microsoft Fabric parameters, and preferences
          </p>
        </div>
        <Badge variant={currentRole === 'admin' ? 'purple' : 'primary'}>
          {currentRole === 'admin' ? 'Facility Admin Config' : 'Driver Profile'}
        </Badge>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Facility / Profile Config Card */}
        <Card title="General Information" subtitle="Facility identification & contact specs">
          <div className="space-y-4 pt-2">
            <Input
              label="Facility Name"
              value={facilityName}
              onChange={(e) => setFacilityName(e.target.value)}
              icon={<Building2 className="w-4 h-4 text-slate-400" />}
            />

            <Input
              label="Facility Backend API Gateway URL"
              value={apiEndpoint}
              onChange={(e) => setApiEndpoint(e.target.value)}
              icon={<Server className="w-4 h-4 text-slate-400" />}
              helperText="URL used for operational gate sensors and LPR cameras"
            />
          </div>
        </Card>

        {/* Microsoft Fabric & Power BI Parameters */}
        {currentRole === 'admin' && (
          <Card title="Microsoft Fabric & Power BI Parameters" subtitle="Data pipeline identifiers">
            <div className="space-y-4 pt-2">
              <Input
                label="Fabric Workspace ID"
                value={fabricWorkspaceId}
                onChange={(e) => setFabricWorkspaceId(e.target.value)}
                icon={<Database className="w-4 h-4 text-slate-400" />}
                helperText="Azure AD Workspace GUID for Fabric OneLake semantic model"
              />
            </div>
          </Card>
        )}

        {/* Preference Toggles */}
        <Card title="Operational Alerts & Preferences">
          <div className="flex items-center justify-between pt-2">
            <div>
              <h4 className="text-xs font-bold text-slate-900">Push & Gate Event Notifications</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Receive alerts when vehicle entries or slot lockdowns trigger</p>
            </div>
            <button
              type="button"
              onClick={() => setNotificationsEnabled(!notificationsEnabled)}
              className={`w-11 h-6 rounded-full transition-colors p-1 cursor-pointer ${
                notificationsEnabled ? 'bg-indigo-600' : 'bg-slate-300'
              }`}
            >
              <div className={`w-4 h-4 rounded-full bg-white transition-transform ${
                notificationsEnabled ? 'translate-x-5' : 'translate-x-0'
              }`} />
            </button>
          </div>
        </Card>

        {/* Primary Action Button */}
        <div className="flex justify-end pt-2">
          <Button type="submit" isLoading={isLoading} id="btn-save-settings">
            <Save className="w-4 h-4 mr-1" />
            Save Configuration Changes
          </Button>
        </div>
      </form>

      {/* Save Success Dialog */}
      <Dialog
        isOpen={showSaveDialog}
        onClose={() => setShowSaveDialog(false)}
        title="Configuration Saved"
        message="Facility settings have been successfully updated."
        type="success"
      />
    </div>
  );
};

export default SettingsPage;
