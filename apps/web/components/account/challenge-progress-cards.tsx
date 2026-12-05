'use client';

import { ChallengeProgress } from '@/lib/analytics-api';

interface ChallengeProgressCardsProps {
  progress: ChallengeProgress;
}

export function ChallengeProgressCards({ progress }: ChallengeProgressCardsProps) {
  const formatCurrency = (value: string) => {
    const num = parseFloat(value);
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(num);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Profit Target */}
      {progress.rules.profitTarget && (
        <div className="bg-card border border-line rounded-lg p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-foreground">Profit Target</h3>
            {progress.rules.profitTarget.completed && (
              <span className="text-tone-green text-sm font-semibold">✓ Completed</span>
            )}
          </div>
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-muted">Progress</span>
              <span className="font-semibold text-foreground">
                {progress.rules.profitTarget.progressPercentage}%
              </span>
            </div>
            <div className="w-full bg-raised rounded-full h-2">
              <div
                className={`h-2 rounded-full ${
                  progress.rules.profitTarget.completed ? 'bg-green-500' : 'bg-blue-500'
                }`}
                style={{
                  width: `${Math.min(100, parseFloat(progress.rules.profitTarget.progressPercentage))}%`,
                }}
              />
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-foreground mb-1">
              {formatCurrency(progress.rules.profitTarget.currentProfit)} /{' '}
              {formatCurrency(progress.rules.profitTarget.requiredProfit)}
            </div>
            <div className="text-sm text-muted">
              Remaining: {formatCurrency(progress.rules.profitTarget.remainingProfit)}
            </div>
          </div>
        </div>
      )}

      {/* Maximum Drawdown */}
      {progress.rules.maxDrawdown && (
        <div className={`border rounded-lg p-6 ${
          progress.rules.maxDrawdown.breached ? 'bg-tint-red border-red-300' : 'bg-card border-line'
        }`}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-foreground">Maximum Drawdown</h3>
            {progress.rules.maxDrawdown.breached && (
              <span className="text-tone-red text-sm font-semibold">⚠ Breached</span>
            )}
          </div>
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-muted">Usage</span>
              <span className="font-semibold text-foreground">
                {progress.rules.maxDrawdown.usagePercentage}%
              </span>
            </div>
            <div className="w-full bg-raised rounded-full h-2">
              <div
                className={`h-2 rounded-full ${
                  parseFloat(progress.rules.maxDrawdown.usagePercentage) > 80
                    ? 'bg-red-500'
                    : parseFloat(progress.rules.maxDrawdown.usagePercentage) > 60
                    ? 'bg-yellow-500'
                    : 'bg-green-500'
                }`}
                style={{
                  width: `${Math.min(100, parseFloat(progress.rules.maxDrawdown.usagePercentage))}%`,
                }}
              />
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-foreground mb-1">
              {formatCurrency(progress.rules.maxDrawdown.currentDrawdown)} /{' '}
              {formatCurrency(progress.rules.maxDrawdown.maximumAllowedLoss)}
            </div>
            <div className="text-sm text-muted">
              Remaining: {formatCurrency(progress.rules.maxDrawdown.remainingLossAllowance)}
            </div>
          </div>
        </div>
      )}

      {/* Daily Loss */}
      {progress.rules.dailyLoss && (
        <div className={`border rounded-lg p-6 ${
          progress.rules.dailyLoss.breached ? 'bg-tint-red border-red-300' : 'bg-card border-line'
        }`}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-foreground">Daily Loss Limit</h3>
            {progress.rules.dailyLoss.breached && (
              <span className="text-tone-red text-sm font-semibold">⚠ Breached</span>
            )}
          </div>
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-muted">Usage</span>
              <span className="font-semibold text-foreground">
                {progress.rules.dailyLoss.usagePercentage}%
              </span>
            </div>
            <div className="w-full bg-raised rounded-full h-2">
              <div
                className={`h-2 rounded-full ${
                  parseFloat(progress.rules.dailyLoss.usagePercentage) > 80
                    ? 'bg-red-500'
                    : parseFloat(progress.rules.dailyLoss.usagePercentage) > 60
                    ? 'bg-yellow-500'
                    : 'bg-green-500'
                }`}
                style={{
                  width: `${Math.min(100, parseFloat(progress.rules.dailyLoss.usagePercentage))}%`,
                }}
              />
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-foreground mb-1">
              {formatCurrency(progress.rules.dailyLoss.currentDailyLoss)} /{' '}
              {formatCurrency(progress.rules.dailyLoss.dailyLossLimit)}
            </div>
            <div className="text-sm text-muted">
              Remaining: {formatCurrency(progress.rules.dailyLoss.remainingDailyLoss)}
            </div>
          </div>
        </div>
      )}

      {/* Minimum Trading Days */}
      {progress.rules.minimumTradingDays && (
        <div className="bg-card border border-line rounded-lg p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-foreground">Minimum Trading Days</h3>
            {progress.rules.minimumTradingDays.completed && (
              <span className="text-tone-green text-sm font-semibold">✓ Completed</span>
            )}
          </div>
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-muted">Progress</span>
              <span className="font-semibold text-foreground">
                {progress.rules.minimumTradingDays.progressPercentage}%
              </span>
            </div>
            <div className="w-full bg-raised rounded-full h-2">
              <div
                className={`h-2 rounded-full ${
                  progress.rules.minimumTradingDays.completed ? 'bg-green-500' : 'bg-blue-500'
                }`}
                style={{
                  width: `${Math.min(100, parseFloat(progress.rules.minimumTradingDays.progressPercentage))}%`,
                }}
              />
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-foreground mb-1">
              {progress.rules.minimumTradingDays.completedTradingDays} /{' '}
              {progress.rules.minimumTradingDays.requiredTradingDays} Days
            </div>
            <div className="text-sm text-muted">
              Remaining: {progress.rules.minimumTradingDays.remainingTradingDays} days
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
