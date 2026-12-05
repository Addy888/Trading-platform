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
        <h1 className="text-3xl font-bold text-ink mb-2">Trading Accounts</h1>
        <p className="text-muted mb-8">Monitor trader accounts and positions</p>

        <div className="bg-card border border-line rounded-lg p-12 text-center">
          <TrendingUp className="w-12 h-12 text-muted mx-auto mb-4" />
          <p className="text-muted">Coming soon</p>
        </div>
      </div>
    </ManagerLayout>
  );
}
