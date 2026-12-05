'use client';

import { ThemeToggle } from '@/components/theme-toggle';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import {
  Menu,
  X,
  LogOut,
  Home,
  Users,
  Settings,
  Lock,
  AlertCircle,
} from 'lucide-react';

export default function ManagerLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showPasswordWarning, setShowPasswordWarning] = useState(false);

  useEffect(() => {
    // Check auth and role using auth context (not localStorage)
    if (!loading && (!user || user.role !== 'MANAGER')) {
      router.push('/login');
      return;
    }

    // Check if password change is required
    if (user && (user as any).requiresPasswordChange) {
      setShowPasswordWarning(true);
    }
  }, [user, loading, router]);

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="text-ink">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface text-ink flex">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } bg-sidebar border-r border-line transition-all duration-300 flex flex-col`}
      >
        {/* Logo */}
        <div className="p-6 border-b border-line flex items-center justify-between">
          {sidebarOpen && (
            <Link href="/manager/dashboard" className="font-bold text-lg">
              AF
            </Link>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1 hover:bg-raised rounded"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          <NavLink
            href="/manager/dashboard"
            icon={<Home className="w-5 h-5" />}
            label="Dashboard"
            expanded={sidebarOpen}
          />
          <NavLink
            href="/manager/traders"
            icon={<Users className="w-5 h-5" />}
            label="My Traders"
            expanded={sidebarOpen}
          />
          <NavLink
            href="/manager/tickets"
            icon={<AlertCircle className="w-5 h-5" />}
            label="Support Tickets"
            expanded={sidebarOpen}
          />
          <NavLink
            href="/manager/conversations"
            icon={<AlertCircle className="w-5 h-5" />}
            label="Conversations"
            expanded={sidebarOpen}
          />
          <NavLink
            href="/manager/accounts"
            icon={<Users className="w-5 h-5" />}
            label="Trading Accounts"
            expanded={sidebarOpen}
          />
          <NavLink
            href="/manager/escalations"
            icon={<AlertCircle className="w-5 h-5" />}
            label="Escalations"
            expanded={sidebarOpen}
          />
          <NavLink
            href="/manager/settings"
            icon={<Settings className="w-5 h-5" />}
            label="Settings"
            expanded={sidebarOpen}
          />
        </nav>

        {/* User Profile & Logout */}
        <div className="p-4 border-t border-line space-y-4">
          {sidebarOpen && (
            <div className="p-3 bg-raised/50 rounded">
              <p className="text-sm text-muted">
                {user.firstName} {user.lastName}
              </p>
              <p className="text-xs text-muted">{user.email}</p>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 p-2 hover:bg-raised rounded transition text-muted hover:text-ink"
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {/* Top Bar */}
        <div className="bg-card border-b border-line px-6 py-4 flex items-center justify-between sticky top-0 z-10">
          <h2 className="text-lg font-semibold">Manager Portal</h2>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            {showPasswordWarning && (
              <div className="flex items-center gap-2 px-4 py-2 bg-yellow-500/10 border border-yellow-500/50 rounded text-tone-yellow text-sm">
                <Lock className="w-4 h-4" />
                <span>Change your password on first login</span>
              </div>
            )}
          </div>
        </div>

        {/* Page Content */}
        {children}
      </main>
    </div>
  );
}

function NavLink({
  href,
  icon,
  label,
  expanded,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  expanded: boolean;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 p-3 rounded hover:bg-raised transition text-muted hover:text-ink"
      title={expanded ? '' : label}
    >
      {icon}
      {expanded && <span>{label}</span>}
    </Link>
  );
}
