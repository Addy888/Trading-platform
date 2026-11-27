'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  AlertCircle,
  CheckCircle,
  Lock,
  Users,
  UserCheck,
  UserX,
  TrendingUp,
  Filter,
  RefreshCw,
} from 'lucide-react';
import { getAuthHeader } from '@/lib/auth-utils';
import { ProtectedRoute } from '@/components/protected-route';
import { useAuth } from '@/lib/auth-context';

interface Manager {
  id: string;
  managerId: string;
  email: string;
  firstName: string;
  lastName: string;
  status: string;
  lastLoginAt?: string;
  createdAt: string;
  _count?: {
    assignedUsers: number;
    permissions: number;
  };
}

interface ApiResponse {
  data: Manager[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

interface Statistics {
  totalManagers: number;
  activeManagers: number;
  inactiveManagers: number;
  totalAssignedUsers: number;
}

function ManagersPageContent() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [managers, setManagers] = useState<Manager[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [statistics, setStatistics] = useState<Statistics>({
    totalManagers: 0,
    activeManagers: 0,
    inactiveManagers: 0,
    totalAssignedUsers: 0,
  });

  // Create Manager form state
  const [createForm, setCreateForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    managerId: '',
    phone: '',
    password: '',
    confirmPassword: '',
    requirePasswordChange: true,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState<string[]>([]);

  useEffect(() => {
    if (!authLoading && user) {
      loadManagers();
    }
  }, [page, search, statusFilter, authLoading, user]);

  const loadManagers = async () => {
    try {
      setLoading(true);
      setError('');

      const headers = getAuthHeader();
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        ...(search && { search }),
        ...(statusFilter && { status: statusFilter }),
      });

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/managers?${params}`,
        { headers }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch managers');
      }

      const data: ApiResponse = await response.json();
      setManagers(data.data);
      setTotalPages(data.pagination.pages);

      // Calculate statistics
      const stats = {
        totalManagers: data.pagination.total,
        activeManagers: data.data.filter(m => m.status === 'ACTIVE').length,
        inactiveManagers: data.data.filter(m => m.status === 'INACTIVE').length,
        totalAssignedUsers: data.data.reduce((sum, m) => sum + (m._count?.assignedUsers || 0), 0),
      };
      setStatistics(stats);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load managers');
    } finally {
      setLoading(false);
    }
  };

  const validatePassword = (): boolean => {
    const errors: string[] = [];
    const password = createForm.password;

    if (!password) {
      errors.push('Password is required');
    } else {
      if (password.length < 8) {
        errors.push('Password must be at least 8 characters');
      }
      if (!/[A-Z]/.test(password)) {
        errors.push('Password must contain at least one uppercase letter');
      }
      if (!/[a-z]/.test(password)) {
        errors.push('Password must contain at least one lowercase letter');
      }
      if (!/\d/.test(password)) {
        errors.push('Password must contain at least one number');
      }
      if (!/[!@#$%^&*]/.test(password)) {
        errors.push('Password must contain at least one special character (!@#$%^&*)');
      }
    }

    if (createForm.password !== createForm.confirmPassword) {
      errors.push('Passwords do not match');
    }

    setPasswordErrors(errors);
    return errors.length === 0;
  };

  const handleCreateManager = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validate password before submitting
    if (!validatePassword()) {
      return;
    }

    try {
      const headers = getAuthHeader();
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/managers`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify({
            firstName: createForm.firstName,
            lastName: createForm.lastName,
            email: createForm.email,
            managerId: createForm.managerId,
            phone: createForm.phone || undefined,
            password: createForm.password,
            confirmPassword: createForm.confirmPassword,
            requirePasswordChange: createForm.requirePasswordChange,
          }),
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Failed to create manager');
      }

      const data = await response.json();
      setSuccess(
        `Manager created successfully! Manager can now login with their email and password.`
      );
      setCreateForm({
        firstName: '',
        lastName: '',
        email: '',
        managerId: '',
        phone: '',
        password: '',
        confirmPassword: '',
        requirePasswordChange: true,
      });
      setPasswordErrors([]);
      setShowCreateModal(false);
      
      // Reload managers
      setTimeout(() => loadManagers(), 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create manager');
    }
  };

  const handleDeleteManager = async (managerId: string, managerEmail: string) => {
    if (!confirm(`Are you sure you want to delete manager ${managerEmail}? This action cannot be undone.`)) {
      return;
    }

    try {
      const headers = getAuthHeader();
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/managers/${managerId}`,
        {
          method: 'DELETE',
          headers,
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Failed to delete manager');
      }

      setSuccess('Manager deleted successfully');
      setTimeout(() => loadManagers(), 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete manager');
    }
  };

  const handleToggleStatus = async (managerId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    
    try {
      const headers = getAuthHeader();
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/managers/${managerId}/status`,
        {
          method: 'PATCH',
          headers,
          body: JSON.stringify({ status: newStatus }),
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Failed to update status');
      }

      setSuccess(`Manager ${newStatus === 'ACTIVE' ? 'activated' : 'deactivated'} successfully`);
      setTimeout(() => loadManagers(), 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  const handleResetPassword = async (managerId: string, managerEmail: string) => {
    if (!confirm(`Reset password for ${managerEmail}? A new temporary password will be generated.`)) {
      return;
    }

    try {
      const headers = getAuthHeader();
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/managers/${managerId}/reset-password`,
        {
          method: 'POST',
          headers,
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Failed to reset password');
      }

      const data = await response.json();
      setSuccess(`Password reset! Temporary password: ${data.tempPassword}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset password');
    }
  };

  if (!user) return null;

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Manager Management</h1>
          <p className="text-slate-400">Create and manage manager accounts</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition"
        >
          <Plus className="w-5 h-5" />
          Create Manager
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm mb-1">Total Managers</p>
              <p className="text-2xl font-bold text-white">{statistics.totalManagers}</p>
            </div>
            <Users className="w-10 h-10 text-blue-500/30" />
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm mb-1">Active Managers</p>
              <p className="text-2xl font-bold text-green-400">{statistics.activeManagers}</p>
            </div>
            <UserCheck className="w-10 h-10 text-green-500/30" />
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm mb-1">Inactive Managers</p>
              <p className="text-2xl font-bold text-red-400">{statistics.inactiveManagers}</p>
            </div>
            <UserX className="w-10 h-10 text-red-500/30" />
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm mb-1">Total Assigned Users</p>
              <p className="text-2xl font-bold text-purple-400">{statistics.totalAssignedUsers}</p>
            </div>
            <TrendingUp className="w-10 h-10 text-purple-500/30" />
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-500">{error}</p>
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="mb-6 p-4 bg-green-500/10 border border-green-500/50 rounded-lg flex items-start gap-3">
          <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-green-500">{success}</p>
        </div>
      )}

      {/* Search and Filter Bar */}
      <div className="mb-6 flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 w-5 h-5 text-slate-500" />
          <input
            type="text"
            placeholder="Search managers..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-10 pr-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="flex gap-3">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
          <button
            onClick={() => loadManagers()}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 border border-slate-600 rounded-lg transition flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Managers Table */}
      <div className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <p className="text-slate-400">Loading managers...</p>
          </div>
        ) : managers.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-slate-400">No managers created yet</p>
          </div>
        ) : (
          <>
            <table className="w-full">
              <thead className="border-b border-slate-700 bg-slate-700/50">
                <tr>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-slate-300">
                    Name
                  </th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-slate-300">
                    Email
                  </th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-slate-300">
                    Manager ID
                  </th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-slate-300">
                    Status
                  </th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-slate-300">
                    Users / Perms
                  </th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-slate-300">
                    Created Date
                  </th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-slate-300">
                    Last Login
                  </th>
                  <th className="text-right px-6 py-4 text-sm font-semibold text-slate-300">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {managers.map((manager) => (
                  <tr key={manager.id} className="hover:bg-slate-700/50 transition">
                    <td className="px-6 py-4 text-sm text-white">
                      {manager.firstName} {manager.lastName}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-300">
                      {manager.email}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-300">
                      {manager.managerId}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          manager.status === 'ACTIVE'
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-red-500/20 text-red-400'
                        }`}
                      >
                        {manager.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-300">
                      {manager._count?.assignedUsers || 0} / {manager._count?.permissions || 0}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-300">
                      {new Date(manager.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-300">
                      {manager.lastLoginAt 
                        ? new Date(manager.lastLoginAt).toLocaleDateString()
                        : 'Never'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          className="inline-flex items-center gap-1 px-3 py-1 text-sm bg-blue-600 hover:bg-blue-700 rounded transition"
                          onClick={() => router.push(`/admin/managers/${manager.id}`)}
                          title="View & Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                          View
                        </button>
                        <button
                          className={`inline-flex items-center gap-1 px-3 py-1 text-sm rounded transition ${
                            manager.status === 'ACTIVE'
                              ? 'bg-orange-600 hover:bg-orange-700'
                              : 'bg-green-600 hover:bg-green-700'
                          }`}
                          onClick={() => handleToggleStatus(manager.id, manager.status)}
                          title={manager.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                        >
                          {manager.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          className="inline-flex items-center gap-1 px-3 py-1 text-sm bg-purple-600 hover:bg-purple-700 rounded transition"
                          onClick={() => handleResetPassword(manager.id, manager.email)}
                          title="Reset Password"
                        >
                          <Lock className="w-4 h-4" />
                        </button>
                        <button
                          className="inline-flex items-center gap-1 px-3 py-1 text-sm bg-red-600 hover:bg-red-700 rounded transition"
                          onClick={() => handleDeleteManager(manager.id, manager.email)}
                          title="Delete Manager"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="p-4 border-t border-slate-700 flex items-center justify-between">
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed rounded transition"
                >
                  Previous
                </button>
                <span className="text-sm text-slate-400">
                  Page {page} of {totalPages}
                </span>
                <button
                  onClick={() => setPage(Math.min(totalPages, page + 1))}
                  disabled={page === totalPages}
                  className="px-4 py-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed rounded transition"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Create Manager Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 max-w-md w-full my-8">
            <h2 className="text-xl font-semibold text-white mb-4">Create Manager</h2>

            <form onSubmit={handleCreateManager} className="space-y-4">
              {/* Password Validation Errors */}
              {passwordErrors.length > 0 && (
                <div className="p-3 bg-red-500/10 border border-red-500/50 rounded-lg">
                  <p className="text-xs font-semibold text-red-400 mb-2">Password Requirements:</p>
                  <ul className="space-y-1">
                    {passwordErrors.map((error, idx) => (
                      <li key={idx} className="text-xs text-red-400 flex items-start gap-2">
                        <span className="mt-0.5">•</span>
                        <span>{error}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  First Name *
                </label>
                <input
                  type="text"
                  value={createForm.firstName}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, firstName: e.target.value })
                  }
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Last Name *
                </label>
                <input
                  type="text"
                  value={createForm.lastName}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, lastName: e.target.value })
                  }
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  value={createForm.email}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, email: e.target.value })
                  }
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Manager ID (e.g., MGR-001) *
                </label>
                <input
                  type="text"
                  value={createForm.managerId}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, managerId: e.target.value })
                  }
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Phone (Optional)
                </label>
                <input
                  type="tel"
                  value={createForm.phone}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, phone: e.target.value })
                  }
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Password *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={createForm.password}
                    onChange={(e) => {
                      setCreateForm({ ...createForm, password: e.target.value });
                      setPasswordErrors([]); // Clear errors on change
                    }}
                    className="w-full px-4 py-2 pr-10 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-200"
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? '👁️‍🗨️' : '👁️'}
                  </button>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Must be 8+ characters with uppercase, lowercase, number, and special character (!@#$%^&*)
                </p>
              </div>

              {/* Confirm Password Field */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Confirm Password *
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={createForm.confirmPassword}
                    onChange={(e) => {
                      setCreateForm({ ...createForm, confirmPassword: e.target.value });
                      setPasswordErrors([]); // Clear errors on change
                    }}
                    className="w-full px-4 py-2 pr-10 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-200"
                    title={showConfirmPassword ? 'Hide password' : 'Show password'}
                  >
                    {showConfirmPassword ? '👁️‍🗨️' : '👁️'}
                  </button>
                </div>
              </div>

              {/* Require Password Change Checkbox */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="requirePasswordChange"
                  checked={createForm.requirePasswordChange}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, requirePasswordChange: e.target.checked })
                  }
                  className="rounded"
                />
                <label htmlFor="requirePasswordChange" className="text-sm text-slate-300">
                  Require password change on first login
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition"
                >
                  Create Manager
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setPasswordErrors([]);
                  }}
                  className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-lg transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ManagersPage() {
  return (
    <ProtectedRoute requireRole="ADMIN">
      <ManagersPageContent />
    </ProtectedRoute>
  );
}
