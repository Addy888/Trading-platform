'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Users, TrendingUp, AlertCircle, Settings, Ticket, MessageSquare } from 'lucide-react';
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

interface TicketStats {
  totalTickets: number;
  openTickets: number;
  inProgressTickets: number;
  waitingForUserTickets: number;
  resolvedTickets: number;
  escalatedTickets: number;
}

function ManagerDashboardContent() {
  const router = useRouter();
  const { user, accessToken } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [ticketStats, setTicketStats] = useState<TicketStats | null>(null);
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

      // Load trading stats
      if (accessToken) {
        try {
          const dashboardStats = await api.managerDashboardStats(accessToken);
          setStats(dashboardStats);
        } catch (err) {
          console.warn('Could not load trading stats:', err);
        }
      }

      // Load ticket stats
      if (accessToken) {
        try {
          const response = await fetch(
            'http://localhost:3001/api/support-tickets/assigned?page=1&limit=1000',
            {
              headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
              },
            }
          );

          if (response.ok) {
            const data = await response.json();
            const tickets = data.tickets || [];
            
            setTicketStats({
              totalTickets: tickets.length,
              openTickets: tickets.filter((t: any) => t.status === 'OPEN').length,
              inProgressTickets: tickets.filter((t: any) => t.status === 'IN_PROGRESS').length,
              waitingForUserTickets: tickets.filter((t: any) => t.status === 'WAITING_FOR_USER').length,
              resolvedTickets: tickets.filter((t: any) => t.status === 'RESOLVED').length,
              escalatedTickets: tickets.filter((t: any) => t.status === 'ESCALATED').length,
            });
          }
        } catch (err) {
          console.warn('Could not load ticket stats:', err);
        }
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
          <h1 className="text-3xl font-bold text-ink mb-2">Dashboard</h1>
          <p className="text-muted">Welcome back, {user.firstName} {user.lastName}</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-tone-red flex-shrink-0 mt-0.5" />
            <p className="text-sm text-tone-red">{error}</p>
          </div>
        )}

        {/* Trading Stats Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse mb-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-24 bg-raised rounded-lg"></div>
            ))}
          </div>
        ) : stats ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {/* Total Assigned Users */}
            <div className="bg-card border border-line rounded-lg p-6 hover:border-blue-500/50 transition">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted text-sm">Total Assigned Users</p>
                  <p className="text-2xl font-bold text-ink">{stats.totalAssignedUsers}</p>
                </div>
                <Users className="w-10 h-10 text-tone-blue/30" />
              </div>
            </div>

            {/* Active Users */}
            <div className="bg-card border border-line rounded-lg p-6 hover:border-green-500/50 transition">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted text-sm">Active Users</p>
                  <p className="text-2xl font-bold text-ink">{stats.activeUsers}</p>
                </div>
                <Users className="w-10 h-10 text-tone-green/30" />
              </div>
            </div>

            {/* Trading Accounts */}
            <div className="bg-card border border-line rounded-lg p-6 hover:border-purple-500/50 transition">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted text-sm">Trading Accounts</p>
                  <p className="text-2xl font-bold text-ink">{stats.tradingAccountsCount}</p>
                </div>
                <TrendingUp className="w-10 h-10 text-tone-purple/30" />
              </div>
            </div>

            {/* Open Positions */}
            <div className="bg-card border border-line rounded-lg p-6 hover:border-yellow-500/50 transition">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted text-sm">Open Positions</p>
                  <p className="text-2xl font-bold text-ink">{stats.openPositionsCount}</p>
                </div>
                <TrendingUp className="w-10 h-10 text-tone-yellow/30" />
              </div>
            </div>

            {/* Closed Trades */}
            <div className="bg-card border border-line rounded-lg p-6 hover:border-cyan-500/50 transition">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted text-sm">Closed Trades</p>
                  <p className="text-2xl font-bold text-ink">{stats.closedTradesCount}</p>
                </div>
                <TrendingUp className="w-10 h-10 text-tone-cyan/30" />
              </div>
            </div>

            {/* Total P&L */}
            <div className="bg-card border border-line rounded-lg p-6 hover:border-pink-500/50 transition">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted text-sm">Total P&L</p>
                  <p className={`text-2xl font-bold ${stats.totalPnL >= 0 ? 'text-tone-green' : 'text-tone-red'}`}>
                    ${stats.totalPnL.toFixed(2)}
                  </p>
                </div>
                <TrendingUp className="w-10 h-10 text-tone-pink/30" />
              </div>
            </div>
          </div>
        ) : null}

        {/* Support Tickets Stats */}
        {ticketStats && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-ink mb-4">Support Ticket Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
              <div className="bg-card border border-line rounded-lg p-4 hover:border-blue-500/50 transition cursor-pointer" onClick={() => router.push('/manager/tickets')}>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-muted text-xs uppercase font-semibold">Total Tickets</p>
                  <Ticket className="w-4 h-4 text-tone-blue" />
                </div>
                <p className="text-2xl font-bold text-ink">{ticketStats.totalTickets}</p>
              </div>
              
              <div className="bg-card border border-line rounded-lg p-4 hover:border-blue-500/50 transition cursor-pointer" onClick={() => router.push('/manager/tickets')}>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-muted text-xs uppercase font-semibold">Open</p>
                  <Ticket className="w-4 h-4 text-tone-blue" />
                </div>
                <p className="text-2xl font-bold text-tone-blue">{ticketStats.openTickets}</p>
              </div>

              <div className="bg-card border border-line rounded-lg p-4 hover:border-yellow-500/50 transition cursor-pointer" onClick={() => router.push('/manager/tickets')}>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-muted text-xs uppercase font-semibold">In Progress</p>
                  <Ticket className="w-4 h-4 text-tone-yellow" />
                </div>
                <p className="text-2xl font-bold text-tone-yellow">{ticketStats.inProgressTickets}</p>
              </div>

              <div className="bg-card border border-line rounded-lg p-4 hover:border-orange-500/50 transition cursor-pointer" onClick={() => router.push('/manager/tickets')}>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-muted text-xs uppercase font-semibold">Waiting</p>
                  <Ticket className="w-4 h-4 text-tone-orange" />
                </div>
                <p className="text-2xl font-bold text-tone-orange">{ticketStats.waitingForUserTickets}</p>
              </div>

              <div className="bg-card border border-line rounded-lg p-4 hover:border-green-500/50 transition cursor-pointer" onClick={() => router.push('/manager/tickets')}>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-muted text-xs uppercase font-semibold">Resolved</p>
                  <Ticket className="w-4 h-4 text-tone-green" />
                </div>
                <p className="text-2xl font-bold text-tone-green">{ticketStats.resolvedTickets}</p>
              </div>

              <div className="bg-card border border-line rounded-lg p-4 hover:border-red-500/50 transition cursor-pointer" onClick={() => router.push('/manager/tickets')}>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-muted text-xs uppercase font-semibold">Escalated</p>
                  <Ticket className="w-4 h-4 text-tone-red" />
                </div>
                <p className="text-2xl font-bold text-tone-red">{ticketStats.escalatedTickets}</p>
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="bg-card border border-line rounded-lg p-6">
          <h2 className="text-xl font-semibold text-ink mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <button
              onClick={() => router.push('/manager/traders')}
              className="p-4 bg-raised hover:bg-raised rounded-lg transition text-muted hover:text-ink text-left"
            >
              <Users className="w-5 h-5 mb-2" />
              <div className="font-medium">View Traders</div>
              <div className="text-xs text-muted">Manage assigned users</div>
            </button>
            <button
              onClick={() => router.push('/manager/tickets')}
              className="p-4 bg-raised hover:bg-raised rounded-lg transition text-muted hover:text-ink text-left"
            >
              <MessageSquare className="w-5 h-5 mb-2" />
              <div className="font-medium">Support Tickets</div>
              <div className="text-xs text-muted">Respond to requests</div>
            </button>
            <button
              onClick={() => router.push('/manager/settings')}
              className="p-4 bg-raised hover:bg-raised rounded-lg transition text-muted hover:text-ink text-left"
            >
              <Settings className="w-5 h-5 mb-2" />
              <div className="font-medium">Settings</div>
              <div className="text-xs text-muted">Account preferences</div>
            </button>
            <button
              onClick={() => loadDashboard()}
              className="p-4 bg-raised hover:bg-raised rounded-lg transition text-muted hover:text-ink text-left"
            >
              <TrendingUp className="w-5 h-5 mb-2" />
              <div className="font-medium">Refresh</div>
              <div className="text-xs text-muted">Update statistics</div>
            </button>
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

