'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, AlertCircle, Mail, Calendar, User, TrendingUp, FileText, Download } from 'lucide-react';
import ManagerLayout from '@/components/manager/ManagerLayout';
import { getAuthHeader } from '@/lib/auth-utils';
import { ProtectedRoute } from '@/components/protected-route';

interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  country: string | null;
  isActive: boolean;
  createdAt: string;
}

interface TradingAccount {
  id: string;
  accountNumber: string;
  initialBalance: number;
  currentBalance: number;
  status: string;
  stage: string;
  lastTradeAt: string | null;
  createdAt: string;
}

interface TradePerformance {
  totalTrades: number;
  winRate: number;
  totalPnL: number;
  averageWin: number;
  averageLoss: number;
  largestWin: number;
  largestLoss: number;
}

function UserDetailContent() {
  const router = useRouter();
  const params = useParams();
  const userId = params.userId as string;

  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [tradingAccounts, setTradingAccounts] = useState<TradingAccount[]>([]);
  const [performance, setPerformance] = useState<TradePerformance | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (userId) {
      loadUserDetails();
    }
  }, [userId]);

  const loadUserDetails = async () => {
    try {
      setLoading(true);
      setError('');

      const headers = getAuthHeader();

      // Fetch user profile
      const profileResponse = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/users/${userId}`,
        { headers }
      );

      if (!profileResponse.ok) {
        throw new Error('Failed to fetch user profile');
      }

      const profile = await profileResponse.json();
      setUserProfile(profile);

      // Fetch trading accounts
      const accountsResponse = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/users/${userId}/trading-accounts`,
        { headers }
      );

      if (accountsResponse.ok) {
        const accounts = await accountsResponse.json();
        setTradingAccounts(accounts.data || []);
      }

      // Fetch trading performance
      const perfResponse = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/users/${userId}/performance`,
        { headers }
      );

      if (perfResponse.ok) {
        const perf = await perfResponse.json();
        setPerformance(perf);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load user details');
      console.error('Error loading user:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <ManagerLayout>
        <div className="p-6">
          <div className="animate-pulse">
            <div className="h-8 bg-slate-700 rounded w-1/4 mb-4"></div>
            <div className="h-96 bg-slate-700 rounded"></div>
          </div>
        </div>
      </ManagerLayout>
    );
  }

  if (error) {
    return (
      <ManagerLayout>
        <div className="p-6">
          <button
            onClick={() => router.back()}
            className="mb-6 flex items-center gap-2 text-blue-500 hover:text-blue-400 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <div className="p-4 bg-red-500/10 border border-red-500/50 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-500">{error}</p>
          </div>
        </div>
      </ManagerLayout>
    );
  }

  if (!userProfile) {
    return (
      <ManagerLayout>
        <div className="p-6">
          <p className="text-slate-400">User not found</p>
        </div>
      </ManagerLayout>
    );
  }

  return (
    <ManagerLayout>
      <div className="p-6">
        {/* Header */}
        <button
          onClick={() => router.back()}
          className="mb-6 flex items-center gap-2 text-blue-500 hover:text-blue-400 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Users
        </button>

        {/* User Profile Card */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* User Information */}
            <div>
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <User className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-white">
                    {userProfile.firstName} {userProfile.lastName}
                  </h1>
                  <p className={`text-sm ${userProfile.isActive ? 'text-green-400' : 'text-red-400'}`}>
                    {userProfile.isActive ? 'Active' : 'Inactive'}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-slate-500" />
                  <div>
                    <p className="text-xs text-slate-500">Email</p>
                    <p className="text-white">{userProfile.email}</p>
                  </div>
                </div>
                {userProfile.phone && (
                  <div className="flex items-center gap-3">
                    <FileText className="w-4 h-4 text-slate-500" />
                    <div>
                      <p className="text-xs text-slate-500">Phone</p>
                      <p className="text-white">{userProfile.phone}</p>
                    </div>
                  </div>
                )}
                {userProfile.country && (
                  <div className="flex items-center gap-3">
                    <FileText className="w-4 h-4 text-slate-500" />
                    <div>
                      <p className="text-xs text-slate-500">Country</p>
                      <p className="text-white">{userProfile.country}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Account Details */}
            <div>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-slate-500" />
                  <div>
                    <p className="text-xs text-slate-500">Member Since</p>
                    <p className="text-white">{new Date(userProfile.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>

                {performance && (
                  <>
                    <div className="flex items-center gap-3">
                      <TrendingUp className="w-4 h-4 text-green-500" />
                      <div>
                        <p className="text-xs text-slate-500">Total P&L</p>
                        <p className={`text-white font-semibold ${performance.totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                          ${performance.totalPnL.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <FileText className="w-4 h-4 text-slate-500" />
                      <div>
                        <p className="text-xs text-slate-500">Total Trades</p>
                        <p className="text-white">{performance.totalTrades}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <TrendingUp className="w-4 h-4 text-blue-500" />
                      <div>
                        <p className="text-xs text-slate-500">Win Rate</p>
                        <p className="text-white">{(performance.winRate * 100).toFixed(1)}%</p>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Trading Performance */}
        {performance && (
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold text-white mb-4">Trading Performance</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-700/50 rounded p-4">
                <p className="text-xs text-slate-400">Average Win</p>
                <p className="text-lg font-bold text-green-400">${performance.averageWin.toFixed(2)}</p>
              </div>
              <div className="bg-slate-700/50 rounded p-4">
                <p className="text-xs text-slate-400">Average Loss</p>
                <p className="text-lg font-bold text-red-400">-${Math.abs(performance.averageLoss).toFixed(2)}</p>
              </div>
              <div className="bg-slate-700/50 rounded p-4">
                <p className="text-xs text-slate-400">Largest Win</p>
                <p className="text-lg font-bold text-green-400">${performance.largestWin.toFixed(2)}</p>
              </div>
              <div className="bg-slate-700/50 rounded p-4">
                <p className="text-xs text-slate-400">Largest Loss</p>
                <p className="text-lg font-bold text-red-400">-${Math.abs(performance.largestLoss).toFixed(2)}</p>
              </div>
            </div>
          </div>
        )}

        {/* Trading Accounts */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Trading Accounts</h2>
          {tradingAccounts.length === 0 ? (
            <p className="text-slate-400">No trading accounts yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-700">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-300">Account Number</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-300">Status</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-300">Initial Balance</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-300">Current Balance</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-300">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700">
                  {tradingAccounts.map((account) => (
                    <tr key={account.id} className="hover:bg-slate-700/50 transition">
                      <td className="px-4 py-3 font-mono text-white">{account.accountNumber}</td>
                      <td className="px-4 py-3">
                        <span className={`px-3 py-1 rounded text-xs font-semibold ${
                          account.status === 'ACTIVE' ? 'bg-green-500/20 text-green-400' : 'bg-slate-500/20 text-slate-400'
                        }`}>
                          {account.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-white">${account.initialBalance.toFixed(2)}</td>
                      <td className="px-4 py-3 font-semibold">{account.currentBalance >= account.initialBalance ? (
                        <span className="text-green-400">${account.currentBalance.toFixed(2)}</span>
                      ) : (
                        <span className="text-red-400">${account.currentBalance.toFixed(2)}</span>
                      )}</td>
                      <td className="px-4 py-3 text-slate-400">{new Date(account.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </ManagerLayout>
  );
}

export default function UserDetailPage() {
  return (
    <ProtectedRoute requireRole="MANAGER">
      <UserDetailContent />
    </ProtectedRoute>
  );
}
