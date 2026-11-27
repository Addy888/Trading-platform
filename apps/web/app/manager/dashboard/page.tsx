'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Users, TrendingUp, AlertCircle, Settings } from 'lucide-react';
import ManagerLayout from '@/components/manager/ManagerLayout';
import { getAuthHeader } from '@/lib/auth-utils';
import { useAuth } from '@/lib/auth-context';
import { ProtectedRoute } from '@/components/protected-route';
import { api } from '@/lib/api';

interface DashboardStats {
  totalAssignedUsers: number;
  activeUsers: number;
  tradingAccountsCount: number;
  openPositionsCount: number;
  closedTradesCount: number;
  totalPnL: number;
}

function ManagerDashboardContent() {
  const router = useRouter();
  const { user, accessToken } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user && user.role === 'MANAGER' && accessToken) {
      loadDashboard();
    }
  }, [user, accessToken]);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError('');

      // HIGH PRIORITY FIX: Use actual dashboard stats endpoint
      if (accessToken) {
        const dashboardStats = await api.managerDashboardStats(accessToken);
        setStats(dashboardStats);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard');
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <ManagerLayout>
      <div className="p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
          <p className="text-slate-400">Welcome back, {user.firstName} {user.lastName}</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-500">{error}</p>
          </div>
        )}

        {/* Stats Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse mb-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-24 bg-slate-700 rounded-lg"></div>
            ))}
          </div>
        ) : stats ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {/* Total Assigned Users */}
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 hover:border-blue-500/50 transition">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Total Assigned Users</p>
                  <p className="text-2xl font-bold text-white">{stats.totalAssignedUsers}</p>
                </div>
                <Users className="w-10 h-10 text-blue-500/30" />
              </div>
            </div>

            {/* Active Users */}
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 hover:border-green-500/50 transition">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Active Users</p>
                  <p className="text-2xl font-bold text-white">{stats.activeUsers}</p>
                </div>
                <Users className="w-10 h-10 text-green-500/30" />
              </div>
            </div>

            {/* Trading Accounts */}
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 hover:border-purple-500/50 transition">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Trading Accounts</p>
                  <p className="text-2xl font-bold text-white">{stats.tradingAccountsCount}</p>
                </div>
                <TrendingUp className="w-10 h-10 text-purple-500/30" />
              </div>
            </div>

            {/* Open Positions */}
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 hover:border-yellow-500/50 transition">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Open Positions</p>
                  <p className="text-2xl font-bold text-white">{stats.openPositionsCount}</p>
                </div>
                <TrendingUp className="w-10 h-10 text-yellow-500/30" />
              </div>
            </div>

            {/* Closed Trades */}
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 hover:border-cyan-500/50 transition">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Closed Trades</p>
                  <p className="text-2xl font-bold text-white">{stats.closedTradesCount}</p>
                </div>
                <TrendingUp className="w-10 h-10 text-cyan-500/30" />
              </div>
            </div>

            {/* Total P&L */}
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 hover:border-pink-500/50 transition">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Total P&L</p>
                  <p className={`text-2xl font-bold ${stats.totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    ${stats.totalPnL.toFixed(2)}
                  </p>
                </div>
                <TrendingUp className="w-10 h-10 text-pink-500/30" />
              </div>
            </div>
          </div>
        ) : null}

        {/* Quick Actions */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <a
              href="/manager/users"
              className="p-4 bg-slate-700 hover:bg-slate-600 rounded-lg transition text-slate-300 hover:text-white"
            >
              <Users className="w-5 h-5 mb-2" />
              View Assigned Users
            </a>
            <a
              href="/manager/settings"
              className="p-4 bg-slate-700 hover:bg-slate-600 rounded-lg transition text-slate-300 hover:text-white"
            >
              <Settings className="w-5 h-5 mb-2" />
              Account Settings
            </a>
          </div>
        </div>
      </div>
    </ManagerLayout>
  );
}

export default function ManagerDashboard() {
  return (
    <ProtectedRoute requireRole="MANAGER">
      <ManagerDashboardContent />
    </ProtectedRoute>
  );
}
