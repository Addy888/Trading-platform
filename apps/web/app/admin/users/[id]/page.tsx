'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ProtectedRoute } from '@/components/protected-route';
import { AdminLayout } from '@/components/layout/admin-layout';
import { useAuth } from '@/lib/auth-context';
import { adminApi, UserDetail } from '@/lib/admin-api';

export default function AdminUserDetailPage() {
  const { accessToken } = useAuth();
  const router = useRouter();
  const params = useParams();
  const userId = params.id as string;
  const [userDetail, setUserDetail] = useState<UserDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (userId && accessToken) {
      fetchUserDetail();
    }
  }, [userId, accessToken]);

  const fetchUserDetail = async () => {
    if (!accessToken) {
      setError('Authentication required');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');
      const data = await adminApi.getUserById(accessToken, userId);
      setUserDetail(data);
    } catch (err: any) {
      console.error('Failed to load user detail:', err);
      setError(err.message || 'Failed to load user detail');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async () => {
    if (!userDetail || !accessToken) return;
    
    const newStatus = !userDetail.user.isActive;
    if (!confirm(`Are you sure you want to ${newStatus ? 'activate' : 'deactivate'} this user?`)) {
      return;
    }

    try {
      setActionLoading(true);
      await adminApi.updateUserStatus(accessToken, userId, newStatus);
      await fetchUserDetail();
    } catch (err: any) {
      alert(err.message || 'Failed to update user status');
    } finally {
      setActionLoading(false);
    }
  };

  const formatCurrency = (value: string) => {
    const num = parseFloat(value);
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(num);
  };

  return (
    <ProtectedRoute requireRole="ADMIN">
      <AdminLayout>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex justify-between items-center">
            <div>
              <button
                onClick={() => router.push('/admin/users')}
                className="text-tone-blue hover:text-tone-blue mb-2 text-sm"
              >
                ← Back to Users
              </button>
              <h1 className="text-3xl font-bold text-foreground">User Details</h1>
            </div>
            {userDetail && (
              <button
                onClick={handleStatusChange}
                disabled={actionLoading}
                className={`px-4 py-2 rounded-lg text-ink transition ${
                  userDetail.user.isActive
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-green-600 hover:bg-green-700'
                } disabled:opacity-50`}
              >
                {actionLoading
                  ? 'Processing...'
                  : userDetail.user.isActive
                  ? 'Deactivate User'
                  : 'Activate User'}
              </button>
            )}
          </div>

          {loading && (
            <div className="text-center py-12 text-muted">Loading user details...</div>
          )}

          {error && (
            <div className="bg-tint-red border border-red-200 rounded-lg p-4">
              <p className="text-tone-red">{error}</p>
            </div>
          )}

          {!loading && !error && userDetail && (
            <>
              {/* User Information */}
              <div className="bg-card rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-foreground mb-4">User Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-muted">Email</label>
                    <div className="font-semibold text-foreground">{userDetail.user.email}</div>
                  </div>
                  <div>
                    <label className="text-sm text-muted">Full Name</label>
                    <div className="font-semibold text-foreground">
                      {userDetail.user.firstName} {userDetail.user.lastName}
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-muted">Phone</label>
                    <div className="font-semibold text-foreground">
                      {userDetail.user.phone || 'N/A'}
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-muted">Country</label>
                    <div className="font-semibold text-foreground">
                      {userDetail.user.country || 'N/A'}
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-muted">Role</label>
                    <div>
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${
                          userDetail.user.role === 'ADMIN'
                            ? 'bg-tint-purple text-tone-purple'
                            : 'bg-tint-blue text-tone-blue'
                        }`}
                      >
                        {userDetail.user.role}
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-muted">Status</label>
                    <div>
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${
                          userDetail.user.isActive
                            ? 'bg-tint-green text-tone-green'
                            : 'bg-tint-red text-tone-red'
                        }`}
                      >
                        {userDetail.user.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-muted">Email Verified</label>
                    <div>
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${
                          userDetail.user.isEmailVerified
                            ? 'bg-tint-green text-tone-green'
                            : 'bg-tint-yellow text-tone-yellow'
                        }`}
                      >
                        {userDetail.user.isEmailVerified ? 'Verified' : 'Not Verified'}
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-muted">Joined</label>
                    <div className="font-semibold text-foreground">
                      {new Date(userDetail.user.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>

              {/* Statistics */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Order Statistics */}
                <div className="bg-card rounded-lg shadow p-6">
                  <h2 className="text-xl font-bold text-foreground mb-4">Order Statistics</h2>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-muted">Total Orders</span>
                      <span className="text-xl font-bold text-foreground">
                        {userDetail.statistics.orders.total}
                      </span>
                    </div>
                    {Object.entries(userDetail.statistics.orders.byStatus).map(([status, count]) => (
                      <div key={status} className="flex justify-between items-center border-t pt-2">
                        <span className="text-muted">{status}</span>
                        <span className="font-semibold text-foreground">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Trading Account Statistics */}
                <div className="bg-card rounded-lg shadow p-6">
                  <h2 className="text-xl font-bold text-foreground mb-4">
                    Trading Account Statistics
                  </h2>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-muted">Total Accounts</span>
                      <span className="text-xl font-bold text-foreground">
                        {userDetail.statistics.tradingAccounts.total}
                      </span>
                    </div>
                    {Object.entries(userDetail.statistics.tradingAccounts.byStatus).map(
                      ([status, count]) => (
                        <div key={status} className="flex justify-between items-center border-t pt-2">
                          <span className="text-muted">{status}</span>
                          <span className="font-semibold text-foreground">{count}</span>
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>

              {/* Recent Orders */}
              <div className="bg-card rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-foreground mb-4">Recent Orders</h2>
                {userDetail.recentActivity.orders.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-line">
                      <thead className="bg-surface">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium text-muted uppercase">
                            Challenge
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-muted uppercase">
                            Amount
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-muted uppercase">
                            Status
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-muted uppercase">
                            Date
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-card divide-y divide-line">
                        {userDetail.recentActivity.orders.map((order) => (
                          <tr key={order.id}>
                            <td className="px-4 py-2 text-sm text-foreground">
                              {order.challengePlan?.name || 'N/A'}
                            </td>
                            <td className="px-4 py-2 text-sm text-foreground">
                              {formatCurrency(order.amount)} {order.currency}
                            </td>
                            <td className="px-4 py-2">
                              <span
                                className={`px-2 py-1 text-xs rounded-full ${
                                  order.status === 'PAID'
                                    ? 'bg-tint-green text-tone-green'
                                    : order.status === 'PENDING'
                                    ? 'bg-tint-yellow text-tone-yellow'
                                    : 'bg-tint-red text-tone-red'
                                }`}
                              >
                                {order.status}
                              </span>
                            </td>
                            <td className="px-4 py-2 text-sm text-muted">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-muted text-center py-4">No orders yet</p>
                )}
              </div>

              {/* Recent Trading Accounts */}
              <div className="bg-card rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-foreground mb-4">Recent Trading Accounts</h2>
                {userDetail.recentActivity.tradingAccounts.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-line">
                      <thead className="bg-surface">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium text-muted uppercase">
                            Account Number
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-muted uppercase">
                            Challenge
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-muted uppercase">
                            Balance
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-muted uppercase">
                            Status
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-muted uppercase">
                            Trades
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-muted uppercase">
                            Created
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-card divide-y divide-line">
                        {userDetail.recentActivity.tradingAccounts.map((account) => (
                          <tr key={account.id}>
                            <td className="px-4 py-2 text-sm font-mono text-foreground">
                              {account.accountNumber}
                            </td>
                            <td className="px-4 py-2 text-sm text-foreground">
                              {account.challengePlan?.name || 'N/A'}
                            </td>
                            <td className="px-4 py-2 text-sm text-foreground">
                              {formatCurrency(account.currentBalance)}
                            </td>
                            <td className="px-4 py-2">
                              <span
                                className={`px-2 py-1 text-xs rounded-full ${
                                  account.status === 'ACTIVE'
                                    ? 'bg-tint-green text-tone-green'
                                    : account.status === 'PASSED'
                                    ? 'bg-tint-blue text-tone-blue'
                                    : account.status === 'BREACHED'
                                    ? 'bg-tint-red text-tone-red'
                                    : 'bg-surface text-muted'
                                }`}
                              >
                                {account.status}
                              </span>
                            </td>
                            <td className="px-4 py-2 text-sm text-muted">
                              {account._count?.trades ?? 0}
                            </td>
                            <td className="px-4 py-2 text-sm text-muted">
                              {new Date(account.createdAt).toLocaleDateString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-muted text-center py-4">No trading accounts yet</p>
                )}
              </div>

              {/* Recent Audit Logs */}
              <div className="bg-card rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-foreground mb-4">Recent Audit Logs</h2>
                {userDetail.recentActivity.auditLogs.length > 0 ? (
                  <div className="space-y-2">
                    {userDetail.recentActivity.auditLogs.map((log) => (
                      <div key={log.id} className="border border-line rounded p-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="font-semibold text-foreground">{log.action}</div>
                            <div className="text-sm text-muted">
                              {log.entityType && log.entityId
                                ? `${log.entityType}: ${log.entityId}`
                                : 'N/A'}
                            </div>
                          </div>
                          <div className="text-xs text-muted">
                            {new Date(log.createdAt).toLocaleString()}
                          </div>
                        </div>
                        {log.metadata && (
                          <div className="mt-2 text-xs text-muted bg-surface p-2 rounded">
                            <pre className="whitespace-pre-wrap">
                              {JSON.stringify(log.metadata, null, 2)}
                            </pre>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted text-center py-4">No audit logs yet</p>
                )}
              </div>
            </>
          )}
        </div>
      </AdminLayout>
    </ProtectedRoute>
  );
}
