'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ProtectedRoute } from '@/components/protected-route';
import { useAuth } from '@/lib/auth-context';
import { ordersApi, Order } from '@/lib/orders-api';

export default function OrdersPage() {
  const router = useRouter();
  const { accessToken } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrders();
  }, [accessToken]);

  const fetchOrders = async () => {
    if (!accessToken) return;

    try {
      setLoading(true);
      const data = await ordersApi.getUserOrders(accessToken);
      setOrders(data.orders);
    } catch (err: any) {
      setError(err.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PAID':
        return 'bg-tint-green text-tone-green';
      case 'PENDING':
        return 'bg-tint-yellow text-tone-yellow';
      case 'CANCELLED':
      case 'FAILED':
        return 'bg-tint-red text-tone-red';
      default:
        return 'bg-surface text-muted';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'SUCCESS':
        return 'bg-tint-green text-tone-green';
      case 'PENDING':
        return 'bg-tint-yellow text-tone-yellow';
      case 'FAILED':
      case 'REFUNDED':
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
            <h1 className="text-3xl font-bold text-foreground">My Orders</h1>
            <p className="mt-2 text-muted">
              View and manage your challenge orders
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
            <div className="text-center py-12 text-muted">Loading orders...</div>
          ) : orders.length === 0 ? (
            <div className="bg-card rounded-lg shadow p-12 text-center">
              <p className="text-muted text-lg mb-4">No orders yet</p>
              <p className="text-muted mb-6">Start by purchasing a challenge</p>
              <button
                onClick={() => router.push('/dashboard/challenges')}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
              >
                Browse Challenges
              </button>
            </div>
          ) : (
            <div className="bg-card rounded-lg shadow overflow-hidden">
              <table className="min-w-full divide-y divide-line">
                <thead className="bg-surface">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase">Order ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase">Challenge</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase">Amount</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase">Order Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase">Payment</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted uppercase">Date</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-muted uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-card divide-y divide-line">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-surface">
                      <td className="px-6 py-4 text-sm text-foreground font-mono">
                        {order.id.substring(0, 8)}...
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-foreground">
                          {order.planSnapshot?.name || 'N/A'}
                        </div>
                        <div className="text-sm text-muted">
                          Account: {order.currency} {order.planSnapshot?.accountSize ? parseFloat(order.planSnapshot.accountSize).toLocaleString() : 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-foreground">
                        {order.currency} {parseFloat(order.amount).toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getPaymentStatusColor(order.payment?.status || 'PENDING')}`}>
                          {order.payment?.status || 'PENDING'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-muted">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right text-sm">
                        <button
                          onClick={() => router.push(`/dashboard/orders/${order.id}`)}
                          className="text-tone-blue hover:text-tone-blue"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
