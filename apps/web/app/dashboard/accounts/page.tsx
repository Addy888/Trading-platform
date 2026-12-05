'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ProtectedRoute } from '@/components/protected-route';
import { useAuth } from '@/lib/auth-context';
import { tradingAccountsApi, TradingAccount } from '@/lib/trading-accounts-api';

export default function TradingAccountsPage() {
  const router = useRouter();
  const { accessToken } = useAuth();
  const [accounts, setAccounts] = useState<TradingAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAccounts();
  }, [accessToken]);

  const fetchAccounts = async () => {
    if (!accessToken) return;

    try {
      setLoading(true);
      const data = await tradingAccountsApi.getUserAccounts(accessToken);
      setAccounts(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load accounts');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-tint-green text-tone-green';
      case 'PASSED':
        return 'bg-tint-blue text-tone-blue';
      case 'PENDING':
        return 'bg-tint-yellow text-tone-yellow';
      case 'BREACHED':
      case 'SUSPENDED':
      case 'CLOSED':
        return 'bg-tint-red text-tone-red';
      default:
        return 'bg-surface text-muted';
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-surface">
        <div className="bg-card shadow">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <h1 className="text-3xl font-bold text-foreground">Trading Accounts</h1>
            <p className="mt-2 text-muted">
              View and manage your trading accounts
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {error && (
            <div className="bg-tint-red border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-tone-red">{error}</p>
            </div>
          )}

          {loading ? (
            <div className="text-center py-12 text-muted">Loading accounts...</div>
          ) : accounts.length === 0 ? (
            <div className="bg-card rounded-lg shadow p-12 text-center">
              <div className="text-6xl mb-4">💼</div>
              <p className="text-foreground font-bold text-lg mb-2">No trading accounts yet</p>
              <p className="text-muted text-sm max-w-md mx-auto mb-6">
                Create a direct simulated trading account funded from your wallet balance, or take an evaluation challenge.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  onClick={() => router.push('/dashboard/trading')}
                  className="bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 text-sm font-semibold shadow-md"
                >
                  Create Trading Account
                </button>
                <button
                  onClick={() => router.push('/dashboard/wallet')}
                  className="bg-surface text-muted px-6 py-2.5 rounded-lg hover:bg-raised text-sm font-semibold border border-line"
                >
                  Deposit Funds to Wallet
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {accounts.map((account) => (
                <div
                  key={account.id}
                  className="bg-card rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow cursor-pointer"
                  onClick={() => router.push(`/dashboard/accounts/${account.id}`)}
                >
                  <div className="bg-gradient-to-r from-blue-600 to-blue-800 p-6 text-white">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <div className="text-sm opacity-90">Account Number</div>
                        <div className="text-xl font-bold font-mono">{account.accountNumber}</div>
                      </div>
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(account.status)}`}>
                        {account.status}
                      </span>
                    </div>
                    <div className="text-3xl font-bold">
                      ${parseFloat(account.currentBalance).toLocaleString()}
                    </div>
                    <div className="text-sm opacity-90 mt-1">Current Balance</div>
                  </div>

                  <div className="p-6">
                    <div className="space-y-3">
                      <div>
                        <div className="text-sm text-muted">Challenge</div>
                        <div className="font-semibold text-foreground">
                          {account.challengePlan?.name || 'N/A'}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="text-sm text-muted">Initial Balance</div>
                          <div className="font-semibold text-foreground">
                            ${parseFloat(account.initialBalance).toLocaleString()}
                          </div>
                        </div>
                        <div>
                          <div className="text-sm text-muted">Equity</div>
                          <div className="font-semibold text-foreground">
                            ${parseFloat(account.equity).toLocaleString()}
                          </div>
                        </div>
                      </div>

                      {account.startedAt && (
                        <div className="pt-3 border-t">
                          <div className="text-xs text-muted">
                            Started: {new Date(account.startedAt).toLocaleDateString()}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="mt-4 pt-4 border-t space-y-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/dashboard/accounts/${account.id}`);
                        }}
                        className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 text-sm font-semibold"
                      >
                        View Details
                      </button>
                      {account.status === 'ACTIVE' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            router.push(`/dashboard/trading/${account.id}`);
                          }}
                          className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 text-sm font-semibold"
                        >
                          Open Trading Terminal
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
