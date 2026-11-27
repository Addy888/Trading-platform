'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  ArrowLeft,
  Edit2,
  Save,
  X,
  AlertCircle,
  CheckCircle,
  Users,
  Shield,
  Clock,
  Mail,
  Phone,
  Calendar,
  Activity,
} from 'lucide-react';
import { getAuthHeader } from '@/lib/auth-utils';

interface Manager {
  id: string;
  managerId: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  status: string;
  requiresPasswordChange: boolean;
  lastLoginAt?: string;
  lastLoginIp?: string;
  createdAt: string;
  updatedAt: string;
  permissions: Array<{
    id: string;
    permission: string;
    granted: boolean;
    grantedAt: string;
  }>;
  assignedUsers: Array<{
    id: string;
    userId: string;
    user: {
      id: string;
      email: string;
      firstName: string;
      lastName: string;
    };
  }>;
}

export default function ManagerDetailPage() {
  const router = useRouter();
  const params = useParams();
  const managerId = params.id as string;

  const [manager, setManager] = useState<Manager | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editing, setEditing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [editForm, setEditForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    status: 'ACTIVE',
  });

  const [availablePermissions, setAvailablePermissions] = useState<string[]>([]);
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [showAssignUsersModal, setShowAssignUsersModal] = useState(false);
  const [availableUsers, setAvailableUsers] = useState<any[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);

  useEffect(() => {
    if (managerId) {
      loadManager();
      loadAvailablePermissions();
    }
  }, [managerId]);

  const loadManager = async () => {
    try {
      setLoading(true);
      setError('');

      const headers = getAuthHeader();
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/managers/${managerId}`,
        { headers }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch manager details');
      }

      const data: Manager = await response.json();
      setManager(data);
      setEditForm({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone || '',
        status: data.status,
      });
      setSelectedPermissions(
        data.permissions.filter((p) => p.granted).map((p) => p.permission)
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load manager');
    } finally {
      setLoading(false);
    }
  };

  const loadAvailablePermissions = async () => {
    try {
      const headers = getAuthHeader();
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/managers/${managerId}/permissions`,
        { headers }
      );

      if (response.ok) {
        const data = await response.json();
        setAvailablePermissions(data.availablePermissions || []);
      }
    } catch (err) {
      console.error('Failed to load available permissions:', err);
    }
  };

  const loadAvailableUsers = async () => {
    try {
      const headers = getAuthHeader();
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/admin/users?role=USER&limit=100`,
        { headers }
      );

      if (response.ok) {
        const data = await response.json();
        setAvailableUsers(data.data || []);
      }
    } catch (err) {
      console.error('Failed to load users:', err);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setActionLoading(true);

    try {
      const headers = getAuthHeader();
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/managers/${managerId}`,
        {
          method: 'PATCH',
          headers,
          body: JSON.stringify(editForm),
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Failed to update manager');
      }

      setSuccess('Manager updated successfully');
      setEditing(false);
      await loadManager();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update manager');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdatePermissions = async () => {
    setError('');
    setSuccess('');
    setActionLoading(true);

    try {
      const headers = getAuthHeader();
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/managers/${managerId}/permissions`,
        {
          method: 'PATCH',
          headers,
          body: JSON.stringify({ permissions: selectedPermissions }),
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Failed to update permissions');
      }

      setSuccess('Permissions updated successfully');
      setShowPermissionModal(false);
      await loadManager();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update permissions');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAssignUsers = async () => {
    setError('');
    setSuccess('');
    setActionLoading(true);

    try {
      const headers = getAuthHeader();
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/managers/${managerId}/assign-users`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify({ userIds: selectedUsers }),
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Failed to assign users');
      }

      setSuccess('Users assigned successfully');
      setShowAssignUsersModal(false);
      setSelectedUsers([]);
      await loadManager();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to assign users');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemoveUser = async (userId: string) => {
    if (!confirm('Remove this user from manager?')) return;

    try {
      setActionLoading(true);
      const headers = getAuthHeader();
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/managers/${managerId}/assigned-users/${userId}`,
        {
          method: 'DELETE',
          headers,
        }
      );

      if (!response.ok) {
        throw new Error('Failed to remove user');
      }

      setSuccess('User removed successfully');
      await loadManager();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove user');
    } finally {
      setActionLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!confirm('Reset manager password? A new temporary password will be generated.')) return;

    try {
      setActionLoading(true);
      setError('');
      setSuccess('');

      const headers = getAuthHeader();
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/managers/${managerId}/reset-password`,
        {
          method: 'POST',
          headers,
        }
      );

      if (!response.ok) {
        throw new Error('Failed to reset password');
      }

      const data = await response.json();
      alert(`New temporary password: ${data.tempPassword}\n\nPlease save this password securely.`);
      setSuccess('Password reset successfully');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset password');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this manager? This action cannot be undone.')) return;

    try {
      setActionLoading(true);
      const headers = getAuthHeader();
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/managers/${managerId}`,
        {
          method: 'DELETE',
          headers,
        }
      );

      if (!response.ok) {
        throw new Error('Failed to delete manager');
      }

      router.push('/admin/managers');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete manager');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <p className="text-slate-400">Loading manager details...</p>
      </div>
    );
  }

  if (!manager) {
    return (
      <div className="p-6">
        <p className="text-red-500">Manager not found</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-slate-400 hover:text-white mb-4 transition"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Managers
        </button>

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">
              {manager.firstName} {manager.lastName}
            </h1>
            <p className="text-slate-400">Manager ID: {manager.managerId}</p>
          </div>

          <div className="flex gap-3">
            {!editing && (
              <button
                onClick={() => setEditing(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition"
              >
                <Edit2 className="w-5 h-5" />
                Edit
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Error/Success Messages */}
      {error && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-500">{error}</p>
        </div>
      )}

      {success && (
        <div className="mb-6 p-4 bg-green-500/10 border border-green-500/50 rounded-lg flex items-start gap-3">
          <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-green-500">{success}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Details Card */}
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Manager Details</h2>

            {editing ? (
              <form onSubmit={handleUpdate} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">
                      First Name
                    </label>
                    <input
                      type="text"
                      value={editForm.firstName}
                      onChange={(e) =>
                        setEditForm({ ...editForm, firstName: e.target.value })
                      }
                      className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">
                      Last Name
                    </label>
                    <input
                      type="text"
                      value={editForm.lastName}
                      onChange={(e) =>
                        setEditForm({ ...editForm, lastName: e.target.value })
                      }
                      className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) =>
                      setEditForm({ ...editForm, email: e.target.value })
                    }
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={editForm.phone}
                    onChange={(e) =>
                      setEditForm({ ...editForm, phone: e.target.value })
                    }
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    Status
                  </label>
                  <select
                    value={editForm.status}
                    onChange={(e) =>
                      setEditForm({ ...editForm, status: e.target.value })
                    }
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                    <option value="SUSPENDED">Suspended</option>
                  </select>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 rounded-lg transition"
                  >
                    <Save className="w-5 h-5" />
                    Save Changes
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(false);
                      setEditForm({
                        firstName: manager.firstName,
                        lastName: manager.lastName,
                        email: manager.email,
                        phone: manager.phone || '',
                        status: manager.status,
                      });
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition"
                  >
                    <X className="w-5 h-5" />
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-slate-300">
                  <Mail className="w-5 h-5 text-slate-500" />
                  <div>
                    <div className="text-xs text-slate-500">Email</div>
                    <div className="text-white">{manager.email}</div>
                  </div>
                </div>

                {manager.phone && (
                  <div className="flex items-center gap-3 text-slate-300">
                    <Phone className="w-5 h-5 text-slate-500" />
                    <div>
                      <div className="text-xs text-slate-500">Phone</div>
                      <div className="text-white">{manager.phone}</div>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3 text-slate-300">
                  <Activity className="w-5 h-5 text-slate-500" />
                  <div>
                    <div className="text-xs text-slate-500">Status</div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        manager.status === 'ACTIVE'
                          ? 'bg-green-500/20 text-green-400'
                          : 'bg-red-500/20 text-red-400'
                      }`}
                    >
                      {manager.status}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-slate-300">
                  <Clock className="w-5 h-5 text-slate-500" />
                  <div>
                    <div className="text-xs text-slate-500">Last Login</div>
                    <div className="text-white">
                      {manager.lastLoginAt
                        ? new Date(manager.lastLoginAt).toLocaleString()
                        : 'Never'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-slate-300">
                  <Calendar className="w-5 h-5 text-slate-500" />
                  <div>
                    <div className="text-xs text-slate-500">Created At</div>
                    <div className="text-white">
                      {new Date(manager.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Permissions Card */}
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                <Shield className="w-6 h-6" />
                Permissions ({manager.permissions.filter((p) => p.granted).length})
              </h2>
              <button
                onClick={() => {
                  setShowPermissionModal(true);
                  loadAvailablePermissions();
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-sm rounded-lg transition"
              >
                Manage
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {manager.permissions
                .filter((p) => p.granted)
                .map((perm) => (
                  <div
                    key={perm.id}
                    className="px-3 py-2 bg-slate-700 border border-slate-600 rounded text-sm text-slate-300"
                  >
                    {perm.permission.replace(/_/g, ' ')}
                  </div>
                ))}
            </div>

            {manager.permissions.filter((p) => p.granted).length === 0 && (
              <p className="text-sm text-slate-500">No permissions assigned</p>
            )}
          </div>

          {/* Assigned Users Card */}
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                <Users className="w-6 h-6" />
                Assigned Users ({manager.assignedUsers.length})
              </h2>
              <button
                onClick={() => {
                  setShowAssignUsersModal(true);
                  loadAvailableUsers();
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-sm rounded-lg transition"
              >
                Assign Users
              </button>
            </div>

            <div className="space-y-2">
              {manager.assignedUsers.map((assignment) => (
                <div
                  key={assignment.id}
                  className="flex items-center justify-between p-3 bg-slate-700 border border-slate-600 rounded-lg"
                >
                  <div>
                    <div className="text-white font-medium">
                      {assignment.user.firstName} {assignment.user.lastName}
                    </div>
                    <div className="text-sm text-slate-400">{assignment.user.email}</div>
                  </div>
                  <button
                    onClick={() => handleRemoveUser(assignment.userId)}
                    disabled={actionLoading}
                    className="px-3 py-1 text-sm bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded transition"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            {manager.assignedUsers.length === 0 && (
              <p className="text-sm text-slate-500">No users assigned</p>
            )}
          </div>
        </div>

        {/* Actions Sidebar */}
        <div className="space-y-6">
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Actions</h2>

            <div className="space-y-3">
              <button
                onClick={handleResetPassword}
                disabled={actionLoading}
                className="w-full px-4 py-2 bg-yellow-600 hover:bg-yellow-700 disabled:opacity-50 rounded-lg transition"
              >
                Reset Password
              </button>

              <button
                onClick={handleDelete}
                disabled={actionLoading}
                className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded-lg transition"
              >
                Delete Manager
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Permission Modal */}
      {showPermissionModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <h2 className="text-xl font-semibold text-white mb-4">Manage Permissions</h2>

            <div className="space-y-2 mb-6">
              {availablePermissions.map((permission) => (
                <label
                  key={permission}
                  className="flex items-center gap-3 p-3 bg-slate-700 border border-slate-600 rounded-lg cursor-pointer hover:bg-slate-600 transition"
                >
                  <input
                    type="checkbox"
                    checked={selectedPermissions.includes(permission)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedPermissions([...selectedPermissions, permission]);
                      } else {
                        setSelectedPermissions(
                          selectedPermissions.filter((p) => p !== permission)
                        );
                      }
                    }}
                    className="w-5 h-5"
                  />
                  <span className="text-white">{permission.replace(/_/g, ' ')}</span>
                </label>
              ))}
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleUpdatePermissions}
                disabled={actionLoading}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium rounded-lg transition"
              >
                Save Permissions
              </button>
              <button
                onClick={() => {
                  setShowPermissionModal(false);
                  setSelectedPermissions(
                    manager.permissions.filter((p) => p.granted).map((p) => p.permission)
                  );
                }}
                className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-lg transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Assign Users Modal */}
      {showAssignUsersModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <h2 className="text-xl font-semibold text-white mb-4">Assign Users</h2>

            <div className="space-y-2 mb-6">
              {availableUsers
                .filter(
                  (user) =>
                    !manager.assignedUsers.some((a) => a.userId === user.id)
                )
                .map((user) => (
                  <label
                    key={user.id}
                    className="flex items-center gap-3 p-3 bg-slate-700 border border-slate-600 rounded-lg cursor-pointer hover:bg-slate-600 transition"
                  >
                    <input
                      type="checkbox"
                      checked={selectedUsers.includes(user.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedUsers([...selectedUsers, user.id]);
                        } else {
                          setSelectedUsers(selectedUsers.filter((id) => id !== user.id));
                        }
                      }}
                      className="w-5 h-5"
                    />
                    <div>
                      <div className="text-white font-medium">
                        {user.firstName} {user.lastName}
                      </div>
                      <div className="text-sm text-slate-400">{user.email}</div>
                    </div>
                  </label>
                ))}
            </div>

            {availableUsers.filter(
              (user) => !manager.assignedUsers.some((a) => a.userId === user.id)
            ).length === 0 && (
              <p className="text-sm text-slate-500 mb-6">All users are already assigned</p>
            )}

            <div className="flex gap-3">
              <button
                onClick={handleAssignUsers}
                disabled={actionLoading || selectedUsers.length === 0}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium rounded-lg transition"
              >
                Assign {selectedUsers.length} User(s)
              </button>
              <button
                onClick={() => {
                  setShowAssignUsersModal(false);
                  setSelectedUsers([]);
                }}
                className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-lg transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
