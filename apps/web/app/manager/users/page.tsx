'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, AlertCircle, Mail, Users, TrendingUp, Eye, FileText, ChevronRight, RefreshCw } from 'lucide-react';
import ManagerLayout from '@/components/manager/ManagerLayout';
import { getAuthHeader } from '@/lib/auth-utils';
import { useAuth } from '@/lib/auth-context';

interface AssignedUser {
  id: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
  assignedAt: string;
  notes?: string;
}

interface ApiResponse {
  data: AssignedUser[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export default function ManagerUsersPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [users, setUsers] = useState<AssignedUser[]>([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [pageLoading, setPageLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!loading && (!user || user.role !== 'MANAGER')) {
      router.push('/login');
      return;
    }
    
    if (user && user.role === 'MANAGER') {
      loadUsers();
    }
  }, [router, page, search, user, loading]);

  const loadUsers = async () => {
    try {
      setPageLoading(true);
      setError('');

      const headers = getAuthHeader();
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        ...(search && { search }),
      });

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/managers/self/assigned-users?${params}`,
        { headers }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch users');
      }

      const data: ApiResponse = await response.json();
      setUsers(data.data);
      setTotalPages(data.pagination.pages);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load users');
    } finally {
      setPageLoading(false);
    }
  };

  if (!user) return null;

  return (
    <ManagerLayout>
      <div className="p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-ink mb-2">Assigned Users</h1>
          <p className="text-muted">Manage and monitor your assigned trader accounts</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-tone-red flex-shrink-0 mt-0.5" />
            <p className="text-sm text-tone-red">{error}</p>
          </div>
        )}

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-muted" />
            <input
              type="text"
              placeholder="Search users by name or email..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full pl-10 pr-4 py-2 bg-card border border-line rounded-lg text-ink placeholder-muted focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-card border border-line rounded-lg overflow-hidden">
          {pageLoading ? (
            <div className="p-8 text-center">
              <p className="text-muted">Loading users...</p>
            </div>
          ) : users.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-muted">No users assigned yet</p>
            </div>
          ) : (
            <>
              <table className="w-full">
                <thead className="border-b border-line bg-raised/50">
                  <tr>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-muted">
                      User Name
                    </th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-muted">
                      Email
                    </th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-muted">
                      Assigned Date
                    </th>
                    <th className="text-right px-6 py-4 text-sm font-semibold text-muted">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {users.map((assignedUser) => (
                    <tr key={assignedUser.id} className="hover:bg-raised/50 transition">
                      <td className="px-6 py-4 text-sm text-ink">
                        {assignedUser.user.firstName} {assignedUser.user.lastName}
                      </td>
                      <td className="px-6 py-4 text-sm text-muted">
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4 text-muted" />
                          {assignedUser.user.email}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-muted">
                        {new Date(assignedUser.assignedAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          className="px-3 py-1 text-sm bg-blue-600 hover:bg-blue-700 rounded transition"
                          onClick={() => router.push(`/manager/users/${assignedUser.user.id}`)}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="p-4 border-t border-line flex items-center justify-between">
                  <button
                    onClick={() => setPage(Math.max(1, page - 1))}
                    disabled={page === 1}
                    className="px-4 py-2 bg-raised hover:bg-raised disabled:opacity-50 disabled:cursor-not-allowed rounded transition"
                  >
                    Previous
                  </button>
                  <span className="text-sm text-muted">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    onClick={() => setPage(Math.min(totalPages, page + 1))}
                    disabled={page === totalPages}
                    className="px-4 py-2 bg-raised hover:bg-raised disabled:opacity-50 disabled:cursor-not-allowed rounded transition"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </ManagerLayout>
  );
}
