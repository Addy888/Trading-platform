'use client';
import ManagerLayout from '@/components/manager/ManagerLayout';
import { useAuth } from '@/lib/auth-context';
import { TrendingUp } from 'lucide-react';

export default function AccountsPage() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <ManagerLayout>
      <div className="p-6">
        <h1 className="text-3xl font-bold text-white mb-2">Trading Accounts</h1>
        <p className="text-slate-400 mb-8">Monitor trader accounts and positions</p>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-12 text-center">
          <TrendingUp className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400">Coming soon</p>
        </div>
      </div>
    </ManagerLayout>
  );
}
