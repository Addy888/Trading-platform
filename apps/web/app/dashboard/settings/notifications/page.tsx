'use client';

import { ThemeToggle } from '@/components/theme-toggle';
import { useState } from 'react';
import { useNotificationPreferences } from '@/lib/hooks/useNotifications';

export default function NotificationSettingsPage() {
  const { preferences, loading, updatePreferences } = useNotificationPreferences();
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleToggle = async (key: string, value: boolean) => {
    try {
      setSaving(true);
      setMessage(null);
      await updatePreferences({ [key]: value });
      setMessage({ type: 'success', text: 'Preferences updated successfully' });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Failed to update preferences',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-muted">Loading preferences...</p>
        </div>
      </div>
    );
  }

  if (!preferences) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="bg-tint-red border border-red-200 rounded-lg p-4">
          <p className="text-tone-red">Failed to load notification preferences</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-start justify-between gap-3"><h1 className="text-3xl font-bold text-foreground">Notification Settings</h1><ThemeToggle /></div>
        <p className="mt-2 text-muted">
          Manage how you receive notifications about your trading activity
        </p>
      </div>

      {/* Success/Error Message */}
      {message && (
        <div
          className={`mb-6 p-4 rounded-lg ${
            message.type === 'success'
              ? 'bg-tint-green border border-green-200 text-tone-green'
              : 'bg-tint-red border border-red-200 text-tone-red'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Settings Form */}
      <div className="bg-card rounded-lg border border-line">
        {/* General Settings */}
        <div className="p-6 border-b border-line">
          <h2 className="text-lg font-semibold text-foreground mb-4">General</h2>

          <div className="space-y-4">
            {/* In-App Notifications */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-foreground">In-App Notifications</h3>
                <p className="text-sm text-muted">
                  Receive notifications within the application
                </p>
              </div>
              <button
                onClick={() => handleToggle('inAppEnabled', !preferences.inAppEnabled)}
                disabled={saving}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                  preferences.inAppEnabled ? 'bg-blue-600' : 'bg-raised'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-card shadow ring-0 transition duration-200 ease-in-out ${
                    preferences.inAppEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Email Notifications */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-foreground">Email Notifications</h3>
                <p className="text-sm text-muted">Receive important updates via email</p>
                <p className="text-xs text-muted mt-1">
                  Note: Email must be configured in environment settings
                </p>
              </div>
              <button
                onClick={() => handleToggle('emailEnabled', !preferences.emailEnabled)}
                disabled={saving}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                  preferences.emailEnabled ? 'bg-blue-600' : 'bg-raised'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-card shadow ring-0 transition duration-200 ease-in-out ${
                    preferences.emailEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Notification Types */}
        <div className="p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">Notification Types</h2>

          <div className="space-y-4">
            {/* Trade Notifications */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-foreground">Trade Notifications</h3>
                <p className="text-sm text-muted">Alerts when trades are opened or closed</p>
              </div>
              <button
                onClick={() =>
                  handleToggle('tradeNotifications', !preferences.tradeNotifications)
                }
                disabled={saving}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                  preferences.tradeNotifications ? 'bg-blue-600' : 'bg-raised'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-card shadow ring-0 transition duration-200 ease-in-out ${
                    preferences.tradeNotifications ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Account Notifications */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-foreground">Account Notifications</h3>
                <p className="text-sm text-muted">Updates about your trading accounts</p>
              </div>
              <button
                onClick={() =>
                  handleToggle('accountNotifications', !preferences.accountNotifications)
                }
                disabled={saving}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                  preferences.accountNotifications ? 'bg-blue-600' : 'bg-raised'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-card shadow ring-0 transition duration-200 ease-in-out ${
                    preferences.accountNotifications ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Challenge Notifications */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-foreground">Challenge Notifications</h3>
                <p className="text-sm text-muted">
                  Alerts for challenge progress and status changes
                </p>
              </div>
              <button
                onClick={() =>
                  handleToggle('challengeNotifications', !preferences.challengeNotifications)
                }
                disabled={saving}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                  preferences.challengeNotifications ? 'bg-blue-600' : 'bg-raised'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-card shadow ring-0 transition duration-200 ease-in-out ${
                    preferences.challengeNotifications ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Order Notifications */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-foreground">Order Notifications</h3>
                <p className="text-sm text-muted">
                  Updates about orders and payment status
                </p>
              </div>
              <button
                onClick={() =>
                  handleToggle('orderNotifications', !preferences.orderNotifications)
                }
                disabled={saving}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                  preferences.orderNotifications ? 'bg-blue-600' : 'bg-raised'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-card shadow ring-0 transition duration-200 ease-in-out ${
                    preferences.orderNotifications ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* System Notifications */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-foreground">System Notifications</h3>
                <p className="text-sm text-muted">
                  Important platform updates and announcements
                </p>
              </div>
              <button
                onClick={() =>
                  handleToggle('systemNotifications', !preferences.systemNotifications)
                }
                disabled={saving}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                  preferences.systemNotifications ? 'bg-blue-600' : 'bg-raised'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-card shadow ring-0 transition duration-200 ease-in-out ${
                    preferences.systemNotifications ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Info Box */}
      <div className="mt-6 bg-tint-blue border border-blue-200 rounded-lg p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg
              className="h-5 w-5 text-tone-blue"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-tone-blue">About Email Notifications</h3>
            <div className="mt-2 text-sm text-tone-blue">
              <p>
                Email notifications are sent only for critical events like account passed,
                account breached, payment completed, and payment rejected. Email delivery must
                be configured in the backend environment settings (EMAIL_ENABLED=true).
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
