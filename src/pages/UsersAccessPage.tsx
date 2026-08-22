import React, { useState, useEffect, useCallback } from 'react';
import { Users, Shield, Car, Search, UserPlus, ShieldCheck, Filter, AlertCircle, RefreshCw, Loader2 } from 'lucide-react';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { Input } from '../components/Input';
import { Dialog } from '../components/Dialog';
import { NavigationPage } from '../types';
import { parkingService } from '../services/parking.service';

export interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  role: 'driver' | 'admin';
  lastActive: string;
  vehiclesCount: number;
  isOnline: boolean;
  phoneNumber?: string;
  isActive?: boolean;
}

interface UsersAccessPageProps {
  onNavigate: (page: NavigationPage) => void;
}

export const UsersAccessPage: React.FC<UsersAccessPageProps> = ({ onNavigate }) => {
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'driver'>('all');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<'driver' | 'admin'>('driver');
  const [newUserPhone, setNewUserPhone] = useState('');
  const [selectedUserForRoleChange, setSelectedUserForRoleChange] = useState<AdminUserRecord | null>(null);
  const [showRoleDialog, setShowRoleDialog] = useState(false);

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await parkingService.getAdminUsers();
      if (data && data.success && Array.isArray(data.users)) {
        setUsers(data.users);
      } else if (Array.isArray(data)) {
        setUsers(data);
      } else {
        setUsers(data?.users || []);
      }
    } catch (err: any) {
      console.error('Failed to load admin users:', err);
      setError(err?.response?.data?.error || err.message || 'Failed to load facility users from backend.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const filteredUsers = users.filter((u) => {
    const nameMatch = (u.name || '').toLowerCase().includes(searchQuery.toLowerCase());
    const emailMatch = (u.email || '').toLowerCase().includes(searchQuery.toLowerCase());
    const phoneMatch = (u.phoneNumber || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSearch = nameMatch || emailMatch || phoneMatch;
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const handleToggleRole = (user: AdminUserRecord) => {
    const newRole = user.role === 'admin' ? 'driver' : 'admin';
    setUsers((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, role: newRole } : u))
    );
    setShowRoleDialog(false);
    setSelectedUserForRoleChange(null);
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName || !newUserEmail) return;

    const newUser: AdminUserRecord = {
      id: `usr-${Date.now()}`,
      name: newUserName,
      email: newUserEmail,
      role: newUserRole,
      phoneNumber: newUserPhone || '',
      vehiclesCount: 0,
      isOnline: false,
      isActive: true,
      lastActive: 'Just invited',
    };

    setUsers([newUser, ...users]);
    setNewUserName('');
    setNewUserEmail('');
    setNewUserPhone('');
    setNewUserRole('driver');
    setShowInviteModal(false);
  };

  const adminCount = users.filter((u) => u.role === 'admin').length;
  const driverCount = users.filter((u) => u.role === 'driver').length;

  return (
    <div className="space-y-6" id="users-access-page">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">Users & Access Management</h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage facility user permissions, assign driver and administrator roles
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            size="sm"
            variant="outline"
            onClick={fetchUsers}
            disabled={isLoading}
            id="btn-refresh-users"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button size="sm" onClick={() => setShowInviteModal(true)} id="btn-add-user">
            <UserPlus className="w-3.5 h-3.5 mr-1" />
            Add New User
          </Button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <p className="text-xs text-rose-800 font-medium">{error}</p>
          </div>
          <Button size="sm" variant="outline" onClick={fetchUsers}>
            Retry
          </Button>
        </div>
      )}

      {/* Overview Stat Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500 font-semibold">Total Registered Users</span>
            {isLoading ? (
              <div className="h-8 w-16 bg-slate-100 rounded animate-pulse mt-1" />
            ) : (
              <h3 className="text-2xl font-black text-slate-900 mt-1">{users.length}</h3>
            )}
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs text-purple-600 font-semibold">Administrators</span>
            {isLoading ? (
              <div className="h-8 w-16 bg-slate-100 rounded animate-pulse mt-1" />
            ) : (
              <h3 className="text-2xl font-black text-slate-900 mt-1">{adminCount}</h3>
            )}
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600">
            <Shield className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs text-indigo-600 font-semibold">Registered Drivers</span>
            {isLoading ? (
              <div className="h-8 w-16 bg-slate-100 rounded animate-pulse mt-1" />
            ) : (
              <h3 className="text-2xl font-black text-slate-900 mt-1">{driverCount}</h3>
            )}
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
            <Car className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, email, or phone number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-medium mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Filter:
          </span>
          {(['all', 'admin', 'driver'] as const).map((role) => (
            <button
              key={role}
              onClick={() => setRoleFilter(role)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
                roleFilter === role
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {role === 'all' ? 'All Roles' : `${role}s`}
            </button>
          ))}
        </div>
      </div>

      {/* Loading Skeleton / Spinner State */}
      {isLoading ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-12 flex flex-col items-center justify-center gap-3 text-center">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
          <p className="text-xs text-slate-500 font-medium">Fetching facility users from backend...</p>
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="w-full flex flex-col items-center justify-center p-8 text-center bg-white rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="p-4 rounded-2xl bg-indigo-50 text-indigo-600 mb-4 border border-indigo-100">
            <Users className="w-8 h-8 stroke-[1.5]" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">
            {searchQuery ? 'No Users Matching Search' : 'No Users Found'}
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mt-1 leading-relaxed">
            {searchQuery
              ? `No user records matched query "${searchQuery}".`
              : 'Add a new facility user using the button above.'}
          </p>
        </div>
      ) : (
        /* Users Table */
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-3.5 px-5">User & Email</th>
                  <th className="py-3.5 px-5">Assigned Role</th>
                  <th className="py-3.5 px-5">Vehicles Count</th>
                  <th className="py-3.5 px-5">Status</th>
                  <th className="py-3.5 px-5">Last Activity</th>
                  <th className="py-3.5 px-5 text-right">Role Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredUsers.map((user) => {
                  const isPrimaryAdmin = user.email.toLowerCase() === 'hosurtarun@gmail.com';

                  return (
                    <tr key={user.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold ${
                              user.role === 'admin' ? 'bg-purple-600' : 'bg-indigo-600'
                            }`}
                          >
                            {user.role === 'admin' ? 'AD' : 'DR'}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                              <span>{user.name}</span>
                              {isPrimaryAdmin && (
                                <span className="text-[9px] font-bold uppercase bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded border border-amber-200">
                                  Primary Admin
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-slate-500 font-mono">{user.email}</span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-5">
                        {user.role === 'admin' ? (
                          <Badge variant="purple">Administrator</Badge>
                        ) : (
                          <Badge variant="primary">Registered Driver</Badge>
                        )}
                      </td>

                      <td className="py-3.5 px-5 font-mono text-slate-700 font-medium">
                        <div className="flex items-center gap-1.5">
                          <Car className="w-3.5 h-3.5 text-slate-400" />
                          <span>{user.vehiclesCount ?? 0} {user.vehiclesCount === 1 ? 'vehicle' : 'vehicles'}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-5">
                        {user.isActive !== false ? (
                          <Badge variant="success" dot>Active</Badge>
                        ) : (
                          <Badge variant="warning" dot>Inactive</Badge>
                        )}
                      </td>

                      <td className="py-3.5 px-5 text-slate-500 text-[11px]">
                        {user.lastActive || 'Unknown'}
                      </td>

                      <td className="py-3.5 px-5 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedUserForRoleChange(user);
                            setShowRoleDialog(true);
                          }}
                        >
                          <ShieldCheck className="w-3.5 h-3.5 mr-1 text-slate-500" />
                          {user.role === 'admin' ? 'Make Driver' : 'Promote to Admin'}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Role Change Confirmation Dialog */}
      {selectedUserForRoleChange && (
        <Dialog
          isOpen={showRoleDialog}
          onClose={() => setShowRoleDialog(false)}
          title="Update User Role"
          message={`Are you sure you want to change ${selectedUserForRoleChange.name}'s role from ${selectedUserForRoleChange.role.toUpperCase()} to ${
            selectedUserForRoleChange.role === 'admin' ? 'DRIVER' : 'ADMIN'
          }?`}
          type="info"
          confirmText="Confirm Role Update"
          onConfirm={() => handleToggleRole(selectedUserForRoleChange)}
        />
      )}

      {/* Invite / Add User Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Add Facility User</h3>
                  <p className="text-xs text-slate-500">Create or invite a new driver or admin</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4">
              <Input
                label="Full Name"
                placeholder="e.g. Rachel Zane"
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                required
              />

              <Input
                label="Email Address"
                type="email"
                placeholder="e.g. rachel@facility.com"
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
                required
              />

              <Input
                label="Phone Number (Optional)"
                placeholder="e.g. 9876543210"
                value={newUserPhone}
                onChange={(e) => setNewUserPhone(e.target.value)}
              />

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Initial Role Assignment
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setNewUserRole('driver')}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      newUserRole === 'driver'
                        ? 'border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-600/20'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-xs font-bold text-slate-900 block">Driver (Default)</span>
                    <span className="text-[10px] text-slate-500">Standard space booking access</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNewUserRole('admin')}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      newUserRole === 'admin'
                        ? 'border-purple-600 bg-purple-50/60 ring-2 ring-purple-600/20'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-xs font-bold text-slate-900 block">Administrator</span>
                    <span className="text-[10px] text-slate-500">Full facility operations & BI</span>
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowInviteModal(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  Create User
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersAccessPage;
