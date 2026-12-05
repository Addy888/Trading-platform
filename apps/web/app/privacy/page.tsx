'use client';

import { ThemeToggle } from '@/components/theme-toggle';
import Link from 'next/link';
import { ArrowRight, Lock } from 'lucide-react';

export default function PrivacyPage() {
  const sections = [
    {
      title: '1. Information We Collect',
      content: 'ASSETS FUNDED collects various types of information to provide and improve our services: Account information you provide during registration, trading and account activity data, communication records, technical information about your device and browser, usage analytics and preferences, and payment information when applicable.',
    },
    {
      title: '2. Account Information',
      content: 'During account creation and use of our platform, we collect your full name, email address, password (encrypted), phone number (optional), country and region, date of birth for age verification, and trading experience level. This information is used to create your account, verify your identity, comply with applicable laws, and provide customer support.',
    },
    {
      title: '3. Personal Data Usage',
      content: 'We use collected personal data to: provide and maintain our services, process your participation in trading challenges, communicate with you regarding your account and challenges, send important updates and announcements, improve our platform and user experience, comply with legal obligations, and prevent fraud or unauthorized access.',
    },
    {
      title: '4. Authentication and Account Security',
      content: 'Your password is encrypted and stored securely. We do not store plain-text passwords. We use industry-standard security practices to protect your account. You are responsible for maintaining the confidentiality of your login credentials. Enable two-factor authentication (2FA) if available to enhance your account security. We will never ask for your password via email or support communications.',
    },
    {
      title: '5. Cookies and Sessions',
      content: 'ASSETS FUNDED uses cookies and session data to maintain your logged-in status, remember your preferences, improve user experience, and analyze platform usage. You can control cookie settings through your browser. Disabling cookies may affect your ability to use certain features of the platform. We use both necessary (functional) and analytics cookies.',
    },
    {
      title: '6. Data Sharing',
      content: 'We do not sell your personal data to third parties. We may share your information with: service providers who assist in platform operations (under confidentiality agreements), legal authorities when required by law or to protect our rights, other users (only as necessary for platform functionality), and aggregated, anonymized data for analytics purposes. Data sharing is limited to what is necessary to provide our services.',
    },
    {
      title: '7. Data Retention',
      content: 'We retain your personal data for as long as your account is active and for a reasonable period afterward to comply with legal obligations and resolve disputes. You may request deletion of your account and associated data by contacting support@assetsfunded.com. Some data may be retained for legal compliance, fraud prevention, or historical record-keeping purposes.',
    },
    {
      title: '8. User Privacy Rights',
      content: 'You have the right to: access your personal data we hold, request correction of inaccurate data, request deletion of your data (subject to legal obligations), export your data in a commonly used format, and opt-out of non-essential communications. To exercise any of these rights, please contact us at support@assetsfunded.com with your request and verification.',
    },
    {
      title: '9. Data Protection',
      content: '[PENDING REVIEW] ASSETS FUNDED implements security measures to protect your data. However, no security system is impenetrable. We use encryption for sensitive data, secure servers, and limited access controls. We cannot guarantee absolute security of your information transmitted over the internet. Users should take precautions to protect their account credentials.',
    },
    {
      title: '10. Contact Information',
      content: 'For privacy-related questions or to exercise your privacy rights, contact us at: support@assetsfunded.com. We will respond to inquiries within 24-48 business hours. You can also visit our Contact page for additional ways to reach our support team.',
    },
  ];

  return (
    <main className="min-h-screen bg-card">
      {/* Header */}
      <header className="bg-gradient-to-br from-card to-tint-blue border-b border-blue-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-start justify-between gap-3"><Link href="/" className="inline-flex items-center text-link hover:text-link mb-6 transition-colors">
            <ArrowRight size={18} className="mr-2 rotate-180" />
            Back to Home
          </Link><ThemeToggle /></div>
          
          <div className="flex items-start gap-4">
            <div className="bg-[#1769E8] rounded-lg p-3">
              <Lock className="text-ink" size={32} />
            </div>
            <div>
              <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
                Privacy Policy
              </h1>
              <p className="text-lg text-muted max-w-2xl">
                Your privacy matters to us. Learn how we collect, use, and protect your personal information.
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Last Updated */}
        <div className="mb-8 p-4 bg-tint-blue border border-blue-200 rounded-lg">
          <p className="text-sm text-muted">
            <span className="font-semibold text-foreground">Last Updated:</span> November 2026
          </p>
          <p className="text-sm text-muted mt-2">
            <span className="font-semibold text-foreground">Important:</span> This policy contains sections marked for review. Some data protection details are pending technical implementation and company approval.
          </p>
        </div>

        {/* Key Points */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <div className="bg-tint-blue border border-blue-200 rounded-lg p-6">
            <h3 className="font-semibold text-foreground mb-2">🔒 Secure</h3>
            <p className="text-sm text-muted">
              Your data is protected with encryption and secure storage practices.
            </p>
          </div>
          <div className="bg-tint-blue border border-blue-200 rounded-lg p-6">
            <h3 className="font-semibold text-foreground mb-2">🚫 Not Sold</h3>
            <p className="text-sm text-muted">
              We never sell your personal information to third parties.
            </p>
          </div>
          <div className="bg-tint-blue border border-blue-200 rounded-lg p-6">
            <h3 className="font-semibold text-foreground mb-2">📋 Transparent</h3>
            <p className="text-sm text-muted">
              We clearly communicate how your data is used.
            </p>
          </div>
          <div className="bg-tint-blue border border-blue-200 rounded-lg p-6">
            <h3 className="font-semibold text-foreground mb-2">✋ Control</h3>
            <p className="text-sm text-muted">
              You have rights over your personal information.
            </p>
          </div>
        </div>

        {/* Sections */}
        <div className="space-y-8">
          {sections.map((section, index) => (
            <div
              key={index}
              className="border-l-4 border-[#1769E8] pl-6 py-4 hover:bg-tint-blue rounded-r transition-colors"
            >
              <h2 className="text-xl font-bold text-foreground mb-3">
                {section.title}
              </h2>
              <p className="text-muted leading-relaxed">
                {section.content}
              </p>
            </div>
          ))}
        </div>

        {/* Legal Disclaimer */}
        <div className="mt-12 p-6 bg-gradient-to-br from-tint-blue to-card border border-blue-200 rounded-lg">
          <h3 className="text-lg font-bold text-foreground mb-3">
            ⚠️ Important Notice
          </h3>
          <p className="text-sm text-muted mb-3">
            This Privacy Policy is provided for informational purposes. <span className="font-semibold">This document has not been reviewed or approved by qualified legal counsel or a data protection officer.</span>
          </p>
          <p className="text-sm text-muted">
            Before this policy is published as the official Privacy Policy for ASSETS FUNDED, it should be reviewed by qualified legal counsel to ensure compliance with applicable data protection regulations (GDPR, CCPA, etc.).
          </p>
        </div>

        {/* Your Rights */}
        <div className="mt-8 p-6 bg-gradient-to-br from-[#1769E8]/5 to-card border border-[#1769E8]/20 rounded-lg">
          <h3 className="text-lg font-bold text-foreground mb-4">
            Your Privacy Rights
          </h3>
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <span className="text-link font-bold mt-1">✓</span>
              <span className="text-muted"><span className="font-semibold text-foreground">Right to Access:</span> Request a copy of your personal data</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-link font-bold mt-1">✓</span>
              <span className="text-muted"><span className="font-semibold text-foreground">Right to Correction:</span> Request corrections to inaccurate data</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-link font-bold mt-1">✓</span>
              <span className="text-muted"><span className="font-semibold text-foreground">Right to Deletion:</span> Request deletion of your data (subject to legal obligations)</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-link font-bold mt-1">✓</span>
              <span className="text-muted"><span className="font-semibold text-foreground">Right to Portability:</span> Export your data in a standard format</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-link font-bold mt-1">✓</span>
              <span className="text-muted"><span className="font-semibold text-foreground">Right to Opt-Out:</span> Decline non-essential communications</span>
            </li>
          </ul>
        </div>

        {/* Support Contact */}
        <div className="mt-8 text-center">
          <p className="text-muted mb-4">
            Have privacy concerns or questions? Contact our support team.
          </p>
          <a
            href="mailto:support@assetsfunded.com"
            className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-[#1769E8] to-[#0d47a1] text-white rounded-lg font-semibold hover:shadow-lg hover:shadow-blue-300/40 transition-all hover:scale-105"
          >
            Contact Support
            <ArrowRight size={18} className="ml-2" />
          </a>
        </div>
      </section>
    </main>
  );
}
