'use client';
import ManagerLayout from '@/components/manager/ManagerLayout';
import { useAuth } from '@/lib/auth-context';
import { AlertTriangle } from 'lucide-react';

export default function EscalationsPage() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <ManagerLayout>
      <div className="p-6">
        <h1 className="text-3xl font-bold text-ink mb-2">Escalations</h1>
        <p className="text-muted mb-8">Critical issues and escalated tickets</p>

        <div className="bg-card border border-line rounded-lg p-12 text-center">
          <AlertTriangle className="w-12 h-12 text-muted mx-auto mb-4" />
          <p className="text-muted">Coming soon</p>
        </div>
      </div>
    </ManagerLayout>
  );
}
