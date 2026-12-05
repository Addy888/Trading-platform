'use client';

import { useEffect, useState } from 'react';
import { ProtectedRoute } from '@/components/protected-route';
import { AdminLayout } from '@/components/layout/admin-layout';
import { useAuth } from '@/lib/auth-context';
import { adminTradesApi, Trade, TradeStats } from '@/lib/admin-trades-api';
import Link from 'next/link';

export default function AdminTradesPage() {
  const { accessToken } = useAuth();
  const [trades, setTrades] = useState<Trade[]>([]);
  const [stats, setStats] = useState<TradeStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const limit = 20;

  // Filters
  const [search, setSearch] = useState('');
  const [symbolFilter, setSymbolFilter] = useState('');
  const [sideFilter, setSideFilter] = useState<'BUY' | 'SELL' | ''>('');
  const [statusFilter, setStatusFilter] = useState<'OPEN' | 'CLOSED' | ''>('');
  const [accountFilter, setAccountFilter] = useState('');

  useEffect(() => {
    fetchTrades();
    fetchStats();
  }, [accessToken, page, symbolFilter, sideFilter, statusFilter, accountFilter]);

  const fetchTrades = async () => {
    if (!accessToken) return;

    try {
      setLoading(true);
      setError('');
      const params: any = { page, limit };
      if (symbolFilter) params.symbol = symbolFilter;
      if (sideFilter) params.side = sideFilter;
      if (statusFilter) params.status = statusFilter;
      if (accountFilter) params.accountNumber = accountFilter;
      if (search) params.search = search;

      const response = await adminTradesApi.getTrades(accessToken, params);
      setTrades(response.data);
      setTotal(response.meta.total);
      setTotalPages(response.meta.totalPages);
    } catch (err: any) {
      console.error('Failed to load trades:', err);
      setError(err.message || 'Failed to load trades');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    if (!accessToken) return;

    try {
      const statsData = await adminTradesApi.getTradeStats(accessToken);
      setStats(statsData);
    } catch (err: any) {
      console.error('Failed to load trade stats:', err);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchTrades();
  };

  const clearFilters = () => {
    setSearch('');
    setSymbolFilter('');
    setSideFilter('');
    setStatusFilter('');
    setAccountFilter('');
    setPage(1);
  };

  const formatCurrency = (value: string) => {
    const num = parseFloat(value);
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(num);
  };

  const formatPnl = (value: string) => {
    const num = parseFloat(value);
    const formatted = formatCurrency(value);
    const color = num >= 0 ? 'text-tone-green' : 'text-tone-red';
    const sign = num > 0 ? '+' : '';
    return <span className={color}>{sign}{formatted}</span>;
  };

  return (
    <ProtectedRoute requireRole="ADMIN">
      <AdminLayout>
        <div className="space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold text-foreground">All Trades</h1>
            <p className="text-muted mt-1">Monitor platform-wide trading activity</p>
          </div>

          {/* Statistics Cards */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
              <div className="bg-card rounded-lg shadow p-6">
                <h3 className="text-sm font-medium text-muted mb-1">Total Trades</h3>
                <p className="text-3xl font-bold text-foreground">{stats.total}</p>
              </div>
              <div className="bg-card rounded-lg shadow p-6">
                <h3 className="text-sm font-medium text-muted mb-1">Open Positions</h3>
                <p className="text-3xl font-bold text-tone-blue">{stats.open}</p>
              </div>
              <div className="bg-card rounded-lg shadow p-6">
                <h3 className="text-sm font-medium text-muted mb-1">Closed Trades</h3>
                <p className="text-3xl font-bold text-muted">{stats.closed}</p>
              </div>
              <div className="bg-card rounded-lg shadow p-6">
                <h3 className="text-sm font-medium text-muted mb-1">Realized PnL</h3>
                <p className="text-2xl font-bold">{formatPnl(stats.totalRealizedPnl)}</p>
              </div>
              <div className="bg-card rounded-lg shadow p-6">
                <h3 className="text-sm font-medium text-muted mb-1">Unrealized PnL</h3>
                <p className="text-2xl font-bold">{formatPnl(stats.totalUnrealizedPnl)}</p>
              </div>
            </div>
          )}

          {/* Filters */}
          <div className="bg-card rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Filters</h3>
            <form onSubmit={handleSearch} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <div>
                  <label className="block text-sm font-medium text-muted mb-1">
                    Search
                  </label>
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="User, account..."
                    className="w-full px-3 py-2 border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted mb-1">
                    Symbol
                  </label>
                  <input
                    type="text"
                    value={symbolFilter}
                    onChange={(e) => setSymbolFilter(e.target.value.toUpperCase())}
                    placeholder="e.g., EURUSD"
                    className="w-full px-3 py-2 border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted mb-1">
                    Side
                  </label>
                  <select
                    value={sideFilter}
                    onChange={(e) => setSideFilter(e.target.value as any)}
                    className="w-full px-3 py-2 border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All</option>
                    <option value="BUY">BUY</option>
                    <option value="SELL">SELL</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted mb-1">
                    Status
                  </label>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as any)}
                    className="w-full px-3 py-2 border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All</option>
                    <option value="OPEN">OPEN</option>
                    <option value="CLOSED">CLOSED</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted mb-1">
                    Account Number
                  </label>
                  <input
                    type="text"
                    value={accountFilter}
                    onChange={(e) => setAccountFilter(e.target.value)}
                    placeholder="Account #"
                    className="w-full px-3 py-2 border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div className="flex space-x-3">
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Apply Filters
                </button>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="px-6 py-2 bg-raised text-muted rounded-lg hover:bg-raised"
                >
                  Clear Filters
                </button>
              </div>
            </form>
          </div>

          {error && (
            <div className="bg-tint-red border border-red-200 rounded-lg p-4">
              <p className="text-tone-red">{error}</p>
            </div>
          )}

          {/* Trades Table */}
          <div className="bg-card rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-line">
              <h3 className="text-lg font-semibold text-foreground">
                Trades ({total})
              </h3>
            </div>

            {loading ? (
              <div className="text-center py-12 text-muted">Loading trades...</div>
            ) : trades.length === 0 ? (
              <div className="text-center py-12 text-muted">No trades found</div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-line">
                    <thead className="bg-surface">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                          Symbol
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                          Side
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                          Volume
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                          Entry
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                          Exit
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                          PnL
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                          Account
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                          User
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                          Opened
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-card divide-y divide-line">
                      {trades.map((trade) => (
                        <tr key={trade.id} className="hover:bg-surface">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="font-medium text-foreground">{trade.symbol}</span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`px-2 py-1 text-xs font-medium rounded ${
                                trade.side === 'BUY'
                                  ? 'bg-tint-green text-tone-green'
                                  : 'bg-tint-red text-tone-red'
                              }`}
                            >
                              {trade.side}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                            {trade.volume}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                            {parseFloat(trade.entryPrice).toFixed(5)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                            {trade.exitPrice ? parseFloat(trade.exitPrice).toFixed(5) : '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            {trade.status === 'OPEN'
                              ? formatPnl(trade.unrealizedPnl)
                              : formatPnl(trade.realizedPnl)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`px-2 py-1 text-xs font-medium rounded ${
                                trade.status === 'OPEN'
                                  ? 'bg-tint-blue text-tone-blue'
                                  : 'bg-surface text-muted'
                              }`}
                            >
                              {trade.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <Link
                              href={`/admin/trading-accounts/${trade.tradingAccountId}`}
                              className="text-tone-blue hover:text-tone-blue text-sm font-mono"
                            >
                              {trade.tradingAccount?.accountNumber || 'N/A'}
                            </Link>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                            <Link
                              href={`/admin/users/${trade.tradingAccount?.user?.id}`}
                              className="text-tone-blue hover:text-tone-blue"
                            >
                              {trade.tradingAccount?.user?.email || 'N/A'}
                            </Link>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-muted">
                            {new Date(trade.openedAt).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="px-6 py-4 border-t border-line flex items-center justify-between">
                  <div className="text-sm text-muted">
                    Showing {(page - 1) * limit + 1} to{' '}
                    {Math.min(page * limit, total)} of {total} results
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setPage(page - 1)}
                      disabled={page === 1}
                      className="px-4 py-2 border border-line rounded-lg hover:bg-surface disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>
                    <span className="px-4 py-2 border border-line rounded-lg bg-surface">
                      Page {page} of {totalPages}
                    </span>
                    <button
                      onClick={() => setPage(page + 1)}
                      disabled={page === totalPages}
                      className="px-4 py-2 border border-line rounded-lg hover:bg-surface disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </AdminLayout>
    </ProtectedRoute>
  );
}
