'use client';

import { useState } from 'react';

interface ClosePositionDialogProps {
  isOpen: boolean;
  symbol: string;
  side: 'BUY' | 'SELL';
  quantity: string;
  entryPrice: string;
  currentPrice: string | null;
  unrealizedPnl: string | null;
  isLoading: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ClosePositionDialog({
  isOpen,
  symbol,
  side,
  quantity,
  entryPrice,
  currentPrice,
  unrealizedPnl,
  isLoading,
  onConfirm,
  onCancel,
}: ClosePositionDialogProps) {
  if (!isOpen) return null;

  const formatPrice = (value: string | number | null, decimals: number = 5) => {
    if (value === null) return '-';
    const num = typeof value === 'string' ? parseFloat(value) : value;
    return isNaN(num) ? '-' : num.toFixed(decimals);
  };

  const formatCurrency = (value: string | number | null) => {
    if (value === null) return '-';
    const num = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(num)) return '-';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);
  };

  const pnlNum = unrealizedPnl ? parseFloat(unrealizedPnl) : 0;
  const pnlColor = pnlNum >= 0 ? 'text-tone-green' : 'text-tone-red';

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-card rounded-lg shadow-lg max-w-md w-full mx-4">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-500 to-red-600 px-6 py-4 text-white rounded-t-lg">
          <h2 className="text-xl font-bold">Close Position</h2>
          <p className="text-tone-red text-sm">Close this {side} position?</p>
        </div>

        {/* Content */}
        <div className="px-6 py-6">
          <div className="space-y-4">
            {/* Symbol & Side */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-medium text-muted uppercase">Instrument</p>
                <p className="text-lg font-bold text-foreground mt-1">{symbol}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-muted uppercase">Direction</p>
                <p className="mt-1">
                  <span
                    className={`px-3 py-1 text-sm font-medium rounded ${
                      side === 'BUY' ? 'bg-tint-green text-tone-green' : 'bg-tint-red text-tone-red'
                    }`}
                  >
                    {side}
                  </span>
                </p>
              </div>
            </div>

            {/* Divider */}
            <hr className="border-line" />

            {/* Position Details */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <p className="text-sm text-muted">Quantity</p>
                <p className="text-sm font-semibold text-foreground">{quantity}</p>
              </div>
              <div className="flex justify-between items-center">
                <p className="text-sm text-muted">Entry Price</p>
                <p className="text-sm font-mono text-foreground">{formatPrice(entryPrice)}</p>
              </div>
              <div className="flex justify-between items-center">
                <p className="text-sm text-muted">Closing Price</p>
                <p className="text-sm font-mono text-foreground">{formatPrice(currentPrice)}</p>
              </div>
            </div>

            {/* Divider */}
            <hr className="border-line" />

            {/* Estimated P&L */}
            <div className="bg-surface rounded-lg p-4">
              <p className="text-xs font-medium text-muted uppercase mb-2">Estimated P&L</p>
              <p className={`text-2xl font-bold ${pnlColor}`}>{formatCurrency(unrealizedPnl)}</p>
              <p className="text-xs text-muted mt-1">Based on current market price</p>
            </div>

            {/* Warning */}
            <div className="bg-tint-yellow border border-yellow-200 rounded-lg p-3">
              <p className="text-xs text-tone-yellow">
                <span className="font-semibold">Warning:</span> This action will close the position
                immediately and realize the P&L shown above.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-line px-6 py-4 flex gap-3 bg-surface rounded-b-lg">
          <button
            onClick={onCancel}
            disabled={isLoading}
            className="flex-1 px-4 py-2 bg-raised text-muted rounded-lg hover:bg-raised disabled:opacity-50 disabled:cursor-not-allowed font-medium transition"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition"
          >
            {isLoading ? 'Closing...' : 'Close Position'}
          </button>
        </div>
      </div>
    </div>
  );
}
