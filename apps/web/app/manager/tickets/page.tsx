'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, Ticket, MessageSquare, ChevronRight } from 'lucide-react';
import ManagerLayout from '@/components/manager/ManagerLayout';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';

interface Ticket {
  id: string;
  subject: string;
  status: string;
  priority: string;
  user?: { email: string; firstName: string; lastName: string };
  createdAt: string;
  messages?: any[];
}

export default function TicketsPage() {
  const router = useRouter();
  const { user, accessToken } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<'all' | 'open' | 'in_progress' | 'waiting' | 'resolved'>('all');

  useEffect(() => {
    if (user?.role === 'MANAGER' && accessToken) {
      loadTickets();
    }
  }, [user, accessToken, filter]);

  const loadTickets = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Try to fetch manager's assigned tickets
      const params = new URLSearchParams();
      if (filter !== 'all') {
        params.append('status', filter.toUpperCase());
      }
      
      const response = await fetch(
        `http://localhost:3001/api/support-tickets/assigned?${params.toString()}`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to load tickets: ${response.statusText}`);
      }

      const data = await response.json();
      setTickets(data.tickets || []);
    } catch (err) {
      console.error('Error loading tickets:', err);
      setError(err instanceof Error ? err.message : 'Failed to load tickets');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: { [key: string]: string } = {
      OPEN: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      IN_PROGRESS: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      WAITING_FOR_USER: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
      ESCALATED: 'bg-red-500/20 text-red-400 border-red-500/30',
      RESOLVED: 'bg-green-500/20 text-green-400 border-green-500/30',
      CLOSED: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
    };
    return colors[status] || 'bg-slate-500/20 text-slate-400 border-slate-500/30';
  };

  const getPriorityColor = (priority: string) => {
    const colors: { [key: string]: string } = {
      LOW: 'text-blue-400',
      MEDIUM: 'text-yellow-400',
      HIGH: 'text-orange-400',
      URGENT: 'text-red-400',
    };
    return colors[priority] || 'text-slate-400';
  };

  if (!user) return null;

  return (
    <ManagerLayout>
      <div className="p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Support Tickets</h1>
          <p className="text-slate-400">Manage and respond to trader support requests</p>
        </div>

        {/* Filter Tabs */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
          {(['all', 'open', 'in_progress', 'waiting', 'resolved'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded whitespace-nowrap transition ${
                filter === f
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              {f === 'all' ? 'All' : f.replace('_', ' ').toUpperCase()}
            </button>
          ))}
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-500">{error}</p>
          </div>
        )}

        {/* Tickets List */}
        {loading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-20 bg-slate-800 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : tickets.length === 0 ? (
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-12 text-center">
            <Ticket className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">No tickets found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {tickets.map((ticket) => (
              <div
                key={ticket.id}
                onClick={() => router.push(`/manager/tickets/${ticket.id}`)}
                className="bg-slate-800 border border-slate-700 rounded-lg p-4 hover:border-blue-500/50 hover:bg-slate-800/80 transition cursor-pointer"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <MessageSquare className="w-4 h-4 text-slate-500 flex-shrink-0" />
                      <h3 className="text-white font-semibold truncate">{ticket.subject}</h3>
                      <span className={`px-2 py-1 rounded text-xs border font-medium flex-shrink-0 ${getStatusColor(ticket.status)}`}>
                        {ticket.status.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-slate-400 mb-2">
                      <span>ID: {ticket.id.substring(0, 8)}</span>
                      {ticket.user && (
                        <span>{ticket.user.firstName} {ticket.user.lastName}</span>
                      )}
                      <span>{new Date(ticket.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className={`font-medium ${getPriorityColor(ticket.priority)}`}>
                      {ticket.priority}
                    </span>
                    <ChevronRight className="w-5 h-5 text-slate-500" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </ManagerLayout>
  );
}
