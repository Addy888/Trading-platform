'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, Users, TrendingUp } from 'lucide-react';
import ManagerLayout from '@/components/manager/ManagerLayout';
import { useAuth } from '@/lib/auth-context';

interface Trader {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  createdAt: string;
}

export default function TradersPage() {
  const router = useRouter();
  const { user, accessToken } = useAuth();
  const [traders, setTraders] = useState<Trader[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.role === 'MANAGER' && accessToken) {
      loadTraders();
    }
  }, [user, accessToken]);

  const loadTraders = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(
        'http://localhost:3001/api/managers/self/assigned-users?page=1&limit=50',
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to load traders: ${response.statusText}`);
      }

      const data = await response.json();
      // Map assignments to trader format
      const traderList = (data.data || []).map((assignment: any) => assignment.user);
      setTraders(traderList);
    } catch (err) {
      console.error('Error loading traders:', err);
      setError(err instanceof Error ? err.message : 'Failed to load traders');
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
          <h1 className="text-3xl font-bold text-ink mb-2">My Traders</h1>
          <p className="text-muted">Manage assigned traders and their accounts</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-tone-red flex-shrink-0 mt-0.5" />
            <p className="text-sm text-tone-red">{error}</p>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-card border border-line rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted text-sm">Total Traders</p>
                <p className="text-2xl font-bold text-ink">{traders.length}</p>
              </div>
              <Users className="w-10 h-10 text-tone-blue/30" />
            </div>
          </div>
          <div className="bg-card border border-line rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted text-sm">Active Traders</p>
                <p className="text-2xl font-bold text-ink">-</p>
              </div>
              <Users className="w-10 h-10 text-tone-green/30" />
            </div>
          </div>
          <div className="bg-card border border-line rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted text-sm">Total P&L</p>
                <p className="text-2xl font-bold text-ink">-</p>
              </div>
              <TrendingUp className="w-10 h-10 text-tone-purple/30" />
            </div>
          </div>
        </div>

        {/* Traders Table */}
        {loading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-card rounded-lg animate-pulse" />
            ))}
          </div>
        ) : traders.length === 0 ? (
          <div className="bg-card border border-line rounded-lg p-12 text-center">
            <Users className="w-12 h-12 text-muted mx-auto mb-4" />
            <p className="text-muted mb-4">No traders assigned to you yet</p>
          </div>
        ) : (
          <div className="bg-card border border-line rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-line bg-card/50">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-muted uppercase">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-muted uppercase">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-muted uppercase">Joined</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-muted uppercase">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {traders.map((trader) => (
                    <tr key={trader.id} className="border-b border-line hover:bg-raised/50 transition">
                      <td className="px-6 py-4 text-ink font-medium">{trader.firstName} {trader.lastName}</td>
                      <td className="px-6 py-4 text-muted">{trader.email}</td>
                      <td className="px-6 py-4 text-muted text-sm">{new Date(trader.createdAt).toLocaleDateString()}</td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => router.push(`/manager/traders/${trader.id}`)}
                          className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-white text-sm font-medium transition"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </ManagerLayout>
  );
}
