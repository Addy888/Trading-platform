'use client';

import { useEffect, useState } from 'react';
import { ProtectedRoute } from '@/components/protected-route';
import { AdminLayout } from '@/components/layout/admin-layout';
import { useAuth } from '@/lib/auth-context';
import { challengePlansApi, ChallengePlan, CreateChallengePlanDto } from '@/lib/challenge-plans-api';
import { ruleSetsApi, RuleSet } from '@/lib/rule-sets-api';

export default function ChallengePlansPage() {
  const { accessToken } = useAuth();
  const [plans, setPlans] = useState<ChallengePlan[]>([]);
  const [ruleSets, setRuleSets] = useState<RuleSet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState<ChallengePlan | null>(null);
  const [formData, setFormData] = useState<CreateChallengePlanDto>({
    name: '',
    description: '',
    accountSize: 0,
    price: 0,
    currency: 'USD',
    ruleSetId: '',
  });

  useEffect(() => {
    fetchPlans();
    fetchRuleSets();
  }, [accessToken]);

  const fetchPlans = async () => {
    if (!accessToken) return;

    try {
      setLoading(true);
      const data = await challengePlansApi.getAllAdmin(accessToken);
      setPlans(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load challenge plans');
    } finally {
      setLoading(false);
    }
  };

  const fetchRuleSets = async () => {
    if (!accessToken) return;

    try {
      const data = await ruleSetsApi.getAll(accessToken);
      setRuleSets(data.filter(rs => rs.isActive));
    } catch (err: any) {
      console.error('Failed to load rule sets:', err);
    }
  };

  const handleCreate = () => {
    setEditingPlan(null);
    setFormData({
      name: '',
      description: '',
      accountSize: 0,
      price: 0,
      currency: 'USD',
      ruleSetId: '',
    });
    setShowModal(true);
  };

  const handleEdit = (plan: ChallengePlan) => {
    setEditingPlan(plan);
    setFormData({
      name: plan.name,
      description: plan.description || '',
      accountSize: parseFloat(plan.accountSize),
      price: parseFloat(plan.price),
      currency: plan.currency,
      ruleSetId: plan.ruleSetId,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken) return;

    try {
      if (editingPlan) {
        await challengePlansApi.update(accessToken, editingPlan.id, formData);
      } else {
        await challengePlansApi.create(accessToken, formData);
      }
      setShowModal(false);
      fetchPlans();
    } catch (err: any) {
      setError(err.message || 'Failed to save challenge plan');
    }
  };

  const handleUpdateStatus = async (plan: ChallengePlan, status: 'DRAFT' | 'ACTIVE' | 'INACTIVE') => {
    if (!accessToken) return;

    try {
      await challengePlansApi.updateStatus(accessToken, plan.id, status);
      fetchPlans();
    } catch (err: any) {
      setError(err.message || 'Failed to update status');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-tint-green text-tone-green';
      case 'INACTIVE':
        return 'bg-tint-red text-tone-red';
      case 'DRAFT':
        return 'bg-tint-yellow text-tone-yellow';
      default:
        return 'bg-surface text-muted';
    }
  };

  return (
    <ProtectedRoute requireRole="ADMIN">
      <AdminLayout>
        <div>
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-foreground">Challenge Plans</h1>
            <button
              onClick={handleCreate}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              + Create Plan
            </button>
          </div>

          {error && (
            <div className="bg-tint-red border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-tone-red">{error}</p>
              <button onClick={() => setError('')} className="text-tone-red text-sm underline mt-2">
                Dismiss
              </button>
            </div>
          )}

          {loading ? (
            <div className="text-center py-12 text-muted">Loading...</div>
          ) : plans.length === 0 ? (
            <div className="bg-card rounded-lg shadow p-12 text-center">
              <p className="text-muted mb-4">No challenge plans yet</p>
              <button
                onClick={handleCreate}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
              >
                Create Your First Plan
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {plans.map((plan) => (
                <div key={plan.id} className="bg-card rounded-lg shadow-lg overflow-hidden">
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-lg font-semibold text-foreground">{plan.name}</h3>
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(plan.status)}`}>
                        {plan.status}
                      </span>
                    </div>

                    {plan.description && (
                      <p className="text-sm text-muted mb-4">{plan.description}</p>
                    )}

                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted">Account Size:</span>
                        <span className="font-semibold text-foreground">
                          {plan.currency} {parseFloat(plan.accountSize).toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted">Price:</span>
                        <span className="font-semibold text-tone-green">
                          {plan.currency} {parseFloat(plan.price).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="border-t pt-4 mb-4">
                      <div className="text-xs font-medium text-muted mb-2">Rule Set: {plan.ruleSet.name}</div>
                      <div className="space-y-1">
                        {plan.ruleSet.ruleSetRules.map((rsr) => (
                          <div key={rsr.id} className="text-xs text-muted flex items-center">
                            <span className="mr-1">•</span>
                            <span>{rsr.rule.name}: {rsr.rule.value}{rsr.rule.isPercentage ? '%' : ''}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-between items-center space-x-2 pt-4 border-t">
                      <button
                        onClick={() => handleEdit(plan)}
                        className="text-sm text-tone-blue hover:text-tone-blue"
                      >
                        Edit
                      </button>

                      <div className="flex space-x-2">
                        {plan.status !== 'ACTIVE' && (
                          <button
                            onClick={() => handleUpdateStatus(plan, 'ACTIVE')}
                            className="text-xs px-2 py-1 bg-tint-green text-tone-green rounded hover:bg-tint-green"
                          >
                            Activate
                          </button>
                        )}
                        {plan.status !== 'INACTIVE' && (
                          <button
                            onClick={() => handleUpdateStatus(plan, 'INACTIVE')}
                            className="text-xs px-2 py-1 bg-tint-red text-tone-red rounded hover:bg-tint-red"
                          >
                            Deactivate
                          </button>
                        )}
                        {plan.status !== 'DRAFT' && (
                          <button
                            onClick={() => handleUpdateStatus(plan, 'DRAFT')}
                            className="text-xs px-2 py-1 bg-tint-yellow text-tone-yellow rounded hover:bg-tint-yellow"
                          >
                            Draft
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {showModal && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 overflow-y-auto">
              <div className="bg-card rounded-lg p-6 w-full max-w-md my-8">
                <h2 className="text-xl font-bold mb-4">
                  {editingPlan ? 'Edit Challenge Plan' : 'Create Challenge Plan'}
                </h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-muted mb-1">
                      Name
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 border border-line rounded-lg"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-muted mb-1">
                      Description
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full px-3 py-2 border border-line rounded-lg"
                      rows={3}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-muted mb-1">
                      Account Size
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.accountSize}
                      onChange={(e) => setFormData({ ...formData, accountSize: parseFloat(e.target.value) })}
                      className="w-full px-3 py-2 border border-line rounded-lg"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-muted mb-1">
                      Price
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                      className="w-full px-3 py-2 border border-line rounded-lg"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-muted mb-1">
                      Currency
                    </label>
                    <input
                      type="text"
                      value={formData.currency}
                      onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                      className="w-full px-3 py-2 border border-line rounded-lg"
                      placeholder="USD"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-muted mb-1">
                      Rule Set
                    </label>
                    <select
                      value={formData.ruleSetId}
                      onChange={(e) => setFormData({ ...formData, ruleSetId: e.target.value })}
                      className="w-full px-3 py-2 border border-line rounded-lg"
                      required
                    >
                      <option value="">-- Select a rule set --</option>
                      {ruleSets.map((rs) => (
                        <option key={rs.id} value={rs.id}>
                          {rs.name} ({rs.ruleSetRules.length} rules)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex justify-end space-x-2 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="px-4 py-2 border border-line rounded-lg hover:bg-surface"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      {editingPlan ? 'Update' : 'Create'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </AdminLayout>
    </ProtectedRoute>
  );
}
