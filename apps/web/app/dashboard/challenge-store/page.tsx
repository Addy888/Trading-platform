'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ProtectedRoute } from '@/components/protected-route';
import { UserLayout } from '@/components/layout/user-layout';
import { useAuth } from '@/lib/auth-context';
import { challengePlansApi, ChallengePlan } from '@/lib/challenge-plans-api';
import { ordersApi } from '@/lib/orders-api';

type ChallengeTypeKey = 'TWO_STEP' | 'ONE_STEP' | 'INSTANT_FUNDING';
type AccountSizeKey = number;

interface ChallengesByAccount {
  accountSize: number;
  challenges: {
    twoStep: ChallengePlan | null;
    oneStep: ChallengePlan | null;
    instantFunding: ChallengePlan | null;
  };
}

export default function ChallengeStorePage() {
  const router = useRouter();
  const { accessToken } = useAuth();
  const [challenges, setChallenges] = useState<ChallengePlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedChallenge, setSelectedChallenge] = useState<ChallengePlan | null>(null);
  const [showCheckout, setShowCheckout] = useState(false);
  const [purchasing, setPurchasing] = useState(false);
  const [purchaseError, setPurchaseError] = useState('');

  useEffect(() => {
    loadChallenges();
  }, []);

  const loadChallenges = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await challengePlansApi.getAllPublic();
      setChallenges(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load challenges');
    } finally {
      setLoading(false);
    }
  };

  // Group challenges by account size
  const challengesByAccount: ChallengesByAccount[] = [
    5000, 10000, 25000, 50000, 100000,
  ].map((size) => ({
    accountSize: size,
    challenges: {
      twoStep: challenges.find(
        (c) =>
          parseFloat(c.accountSize) === size &&
          c.challengeType === 'TWO_STEP',
      ) || null,
      oneStep: challenges.find(
        (c) =>
          parseFloat(c.accountSize) === size &&
          c.challengeType === 'ONE_STEP',
      ) || null,
      instantFunding: challenges.find(
        (c) =>
          parseFloat(c.accountSize) === size &&
          c.challengeType === 'INSTANT_FUNDING',
      ) || null,
    },
  }));

  const handleSelectChallenge = (challenge: ChallengePlan) => {
    setSelectedChallenge(challenge);
    setPurchaseError('');
    setShowCheckout(true);
  };

  const handlePurchase = async () => {
    if (!selectedChallenge || !accessToken) return;

    try {
      setPurchasing(true);
      setPurchaseError('');

      // Create order
      const order = await ordersApi.create(accessToken, {
        challengePlanId: selectedChallenge.id,
      });

      // Test payment for now (in production, redirect to Stripe/payment gateway)
      if (order.payment) {
        // Simulate payment success
        const paymentResult = await ordersApi.testPayment(accessToken, order.id);

        if (paymentResult.success) {
          // Payment successful, redirect to trading account
          router.push(`/dashboard/accounts?orderCreated=${order.id}`);
        } else {
          setPurchaseError('Payment failed. Please try again.');
        }
      }
    } catch (err: any) {
      setPurchaseError(err.message || 'Failed to process purchase');
    } finally {
      setPurchasing(false);
    }
  };

  const getChallengeTypeLabel = (type: string) => {
    switch (type) {
      case 'TWO_STEP':
        return '2-Step Challenge';
      case 'ONE_STEP':
        return '1-Step Challenge';
      case 'INSTANT_FUNDING':
        return 'Instant Funding';
      default:
        return type;
    }
  };

  const getChallengeTypeDescription = (type: string) => {
    switch (type) {
      case 'TWO_STEP':
        return 'Pass a 2-step evaluation to get funded';
      case 'ONE_STEP':
        return 'Single-step assessment';
      case 'INSTANT_FUNDING':
        return 'Start trading immediately';
      default:
        return '';
    }
  };

  return (
    <ProtectedRoute>
      <UserLayout>
        <div className="min-h-screen bg-gradient-to-br from-surface to-surface">
          {/* Header */}
          <div className="bg-card border-b border-line shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <div>
                <h1 className="text-4xl font-bold text-foreground">Challenge Store</h1>
                <p className="mt-2 text-lg text-muted">
                  Choose your trading challenge and start your journey to funded trading
                </p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            {error && (
              <div className="mb-8 bg-tint-red border border-red-200 rounded-lg p-4">
                <p className="text-tone-red">{error}</p>
              </div>
            )}

            {loading ? (
              <div className="text-center py-16">
                <div className="inline-flex items-center justify-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                  <span className="ml-3 text-muted">Loading challenges...</span>
                </div>
              </div>
            ) : challengesByAccount.every(
                (item) =>
                  !item.challenges.twoStep &&
                  !item.challenges.oneStep &&
                  !item.challenges.instantFunding,
              ) ? (
              <div className="bg-card rounded-lg shadow-sm p-12 text-center">
                <p className="text-muted text-lg">No challenges available</p>
                <p className="text-muted mt-2">Check back soon!</p>
              </div>
            ) : (
              <>
                {/* Pricing Table */}
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b-2 border-line">
                        <th className="px-6 py-4 text-left text-sm font-semibold text-foreground bg-surface">
                          Account Size
                        </th>
                        <th className="px-6 py-4 text-center text-sm font-semibold text-foreground bg-surface">
                          <div className="font-bold text-tone-blue">2-Step Challenge</div>
                          <div className="text-xs text-muted font-normal mt-1">Pass evaluation</div>
                        </th>
                        <th className="px-6 py-4 text-center text-sm font-semibold text-foreground bg-surface">
                          <div className="font-bold text-tone-blue">1-Step Challenge</div>
                          <div className="text-xs text-muted font-normal mt-1">Single assessment</div>
                        </th>
                        <th className="px-6 py-4 text-center text-sm font-semibold text-foreground bg-tint-blue border-l-2 border-blue-200">
                          <div className="font-bold text-tone-blue">Instant Funding</div>
                          <div className="text-xs text-muted font-normal mt-1">Start now</div>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {challengesByAccount.map((item) => (
                        <tr key={item.accountSize} className="hover:bg-surface">
                          <td className="px-6 py-6 text-sm font-semibold text-foreground bg-card">
                            ${item.accountSize.toLocaleString()}
                          </td>

                          {/* 2-Step */}
                          <td className="px-6 py-6 text-center bg-card">
                            {item.challenges.twoStep ? (
                              <div className="space-y-3">
                                <div className="text-2xl font-bold text-foreground">
                                  ${item.challenges.twoStep.price}
                                </div>
                                <button
                                  onClick={() => handleSelectChallenge(item.challenges.twoStep!)}
                                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
                                >
                                  Select
                                </button>
                              </div>
                            ) : (
                              <div className="text-muted">-</div>
                            )}
                          </td>

                          {/* 1-Step */}
                          <td className="px-6 py-6 text-center bg-card">
                            {item.challenges.oneStep ? (
                              <div className="space-y-3">
                                <div className="text-2xl font-bold text-foreground">
                                  ${item.challenges.oneStep.price}
                                </div>
                                <button
                                  onClick={() => handleSelectChallenge(item.challenges.oneStep!)}
                                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
                                >
                                  Select
                                </button>
                              </div>
                            ) : (
                              <div className="text-muted">-</div>
                            )}
                          </td>

                          {/* Instant Funding */}
                          <td className="px-6 py-6 text-center bg-tint-blue border-l-2 border-blue-200">
                            {item.challenges.instantFunding ? (
                              <div className="space-y-3">
                                <div className="inline-block bg-tint-blue text-tone-blue text-xs font-bold px-3 py-1 rounded-full mb-2">
                                  FEATURED
                                </div>
                                <div className="text-2xl font-bold text-tone-blue">
                                  ${item.challenges.instantFunding.price}
                                </div>
                                <button
                                  onClick={() => handleSelectChallenge(item.challenges.instantFunding!)}
                                  className="w-full px-4 py-2 bg-blue-700 text-white rounded-lg font-medium hover:bg-blue-800 transition-colors"
                                >
                                  Select
                                </button>
                              </div>
                            ) : (
                              <div className="text-muted">-</div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Challenge Rules Info */}
                <div className="mt-12 grid grid-cols-1 md:grid-cols-4 gap-6">
                  {[
                    {
                      icon: '📊',
                      title: 'Profit Target',
                      description: 'Earn 10% profit to pass',
                    },
                    {
                      icon: '📉',
                      title: 'Daily Loss Limit',
                      description: 'Maximum 5% daily loss',
                    },
                    {
                      icon: '⬇️',
                      title: 'Max Drawdown',
                      description: 'Maximum 10% drawdown',
                    },
                    {
                      icon: '📅',
                      title: 'Minimum Trading Days',
                      description: 'At least 1 trading day',
                    },
                  ].map((rule) => (
                    <div key={rule.title} className="bg-card rounded-lg p-6 shadow-sm border border-line">
                      <div className="text-3xl mb-3">{rule.icon}</div>
                      <h3 className="font-semibold text-foreground mb-2">{rule.title}</h3>
                      <p className="text-sm text-muted">{rule.description}</p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Checkout Modal */}
          {showCheckout && selectedChallenge && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
              <div className="bg-card rounded-lg shadow-xl max-w-md w-full">
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white">
                  <h2 className="text-2xl font-bold">Confirm Purchase</h2>
                </div>

                <div className="p-6 space-y-6">
                  {purchaseError && (
                    <div className="bg-tint-red border border-red-200 rounded-lg p-4">
                      <p className="text-tone-red text-sm">{purchaseError}</p>
                    </div>
                  )}

                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-muted">Challenge Type</p>
                      <p className="text-lg font-semibold text-foreground">
                        {getChallengeTypeLabel(selectedChallenge.challengeType)}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-muted">Account Size</p>
                      <p className="text-lg font-semibold text-foreground">
                        ${parseFloat(selectedChallenge.accountSize).toLocaleString()}
                      </p>
                    </div>

                    <div className="bg-surface rounded-lg p-4">
                      <div className="flex justify-between items-center">
                        <span className="text-muted">Purchase Price</span>
                        <span className="text-2xl font-bold text-tone-blue">
                          ${selectedChallenge.price}
                        </span>
                      </div>
                    </div>

                    <div className="bg-tint-blue rounded-lg p-4 border border-blue-200">
                      <h4 className="font-semibold text-foreground mb-3">Challenge Rules</h4>
                      <ul className="space-y-2 text-sm text-muted">
                        {selectedChallenge.ruleSet?.ruleSetRules?.map((rsr) => (
                          <li key={rsr.id} className="flex justify-between">
                            <span>{rsr.rule.name}</span>
                            <span className="font-semibold">
                              {rsr.rule.value}
                              {rsr.rule.isPercentage ? '%' : ''}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="border-t pt-6 space-y-3">
                    <button
                      onClick={handlePurchase}
                      disabled={purchasing}
                      className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {purchasing ? 'Processing...' : 'Complete Purchase'}
                    </button>
                    <button
                      onClick={() => {
                        setShowCheckout(false);
                        setSelectedChallenge(null);
                        setPurchaseError('');
                      }}
                      disabled={purchasing}
                      className="w-full px-4 py-3 bg-surface text-foreground rounded-lg font-semibold hover:bg-raised transition-colors disabled:opacity-50"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </UserLayout>
    </ProtectedRoute>
  );
}
