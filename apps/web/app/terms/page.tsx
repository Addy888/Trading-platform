'use client';

import { ThemeToggle } from '@/components/theme-toggle';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function TermsPage() {
  const sections = [
    {
      title: '1. Introduction and Acceptance',
      content: 'Welcome to ASSETS FUNDED ("Company", "we", "us", "our"). These Terms and Conditions ("Terms") govern your use of our platform and participation in our trading challenges. By accessing or using ASSETS FUNDED, you accept and agree to be bound by these Terms. If you do not agree with any part of these Terms, you must not use our services.',
    },
    {
      title: '2. Eligibility',
      content: 'You must be at least 18 years old and have the legal capacity to enter into a binding agreement. ASSETS FUNDED is not available in certain jurisdictions. You are responsible for ensuring your participation complies with all applicable laws and regulations in your country and region. We reserve the right to refuse service to any person or entity at our discretion.',
    },
    {
      title: '3. Account Registration',
      content: 'To participate in our challenges, you must create an account. You agree to provide accurate, current, and complete information during registration. You are responsible for maintaining the confidentiality of your account credentials. You are solely responsible for all activity that occurs under your account. You must notify us immediately of any unauthorized use of your account.',
    },
    {
      title: '4. Challenge Participation',
      content: 'ASSETS FUNDED offers various trading challenges with different rules, funding levels, and evaluation periods. By participating in a challenge, you agree to comply with the specific rules associated with that challenge. Each challenge may have different requirements, profit targets, and rules. You must review and understand the rules of each challenge before participating.',
    },
    {
      title: '5. Evaluation Rules and Criteria',
      content: 'Trading performance is evaluated based on predefined criteria specific to each challenge. Evaluation may include profit targets, maximum daily losses, maximum account loss limits, and other metrics. Specific evaluation rules are disclosed for each challenge at the time of registration. We reserve the right to modify or discontinue challenges at any time.',
    },
    {
      title: '6. Trading Rules',
      content: 'Participants must comply with all trading rules associated with their selected challenge. Rules may include restrictions on specific trading instruments, maximum leverage, trading hours, and position sizing. Violations of trading rules may result in immediate account termination without refund. Manipulative trading practices, including scalping beyond allowed levels or exploiting technical glitches, are prohibited and may result in account suspension.',
    },
    {
      title: '7. Account Suspension and Termination',
      content: 'ASSETS FUNDED reserves the right to suspend or terminate any account that violates these Terms, challenge rules, or our policies. Reasons for suspension may include but are not limited to: rule violations, suspicious activity, unsuccessful challenge attempts, or breach of this agreement. Account termination may result in forfeiture of any remaining balance without refund.',
    },
    {
      title: '8. Payments and Refunds',
      content: '[PENDING LEGAL REVIEW] This section requires company approval regarding refund policies, payment methods, fees, and withdrawal procedures. Contact support@assetsfunded.com for current payment terms.',
    },
    {
      title: '9. Intellectual Property',
      content: 'All content on the ASSETS FUNDED platform, including logos, branding, text, graphics, and code, is the intellectual property of ASSETS FUNDED or its licensors. You may not reproduce, distribute, or modify any content without explicit permission. Your use is limited to personal, non-commercial purposes.',
    },
    {
      title: '10. Limitation of Liability',
      content: 'ASSETS FUNDED and its officers, directors, employees, and agents shall not be liable for any direct, indirect, incidental, special, or consequential damages arising from your use of our platform, including but not limited to: loss of profits, loss of data, trading losses, or interruption of service. This limitation applies even if we have been advised of the possibility of such damages.',
    },
    {
      title: '11. Amendments',
      content: 'We reserve the right to modify these Terms at any time. Changes will be effective immediately upon posting to the platform. Your continued use of ASSETS FUNDED following any changes constitutes your acceptance of the new Terms. We encourage you to review these Terms regularly.',
    },
    {
      title: '12. Contact Information',
      content: 'For questions regarding these Terms and Conditions, please contact us at: support@assetsfunded.com. We will respond to inquiries within 24-48 business hours.',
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
          
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
            Terms & Conditions
          </h1>
          <p className="text-lg text-muted max-w-2xl">
            Please read these terms carefully before using ASSETS FUNDED.
          </p>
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
            <span className="font-semibold text-foreground">Important:</span> This document contains sections marked for legal review. Some policies are pending company approval before final publication.
          </p>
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
            ⚠️ Legal Disclaimer
          </h3>
          <p className="text-sm text-muted mb-3">
            This Terms & Conditions document is provided for informational purposes. <span className="font-semibold">This document has not been reviewed or approved by legal counsel.</span>
          </p>
          <p className="text-sm text-muted">
            Before this document is published as the official Terms & Conditions for ASSETS FUNDED, it must be reviewed and approved by qualified legal counsel to ensure compliance with all applicable laws and regulations.
          </p>
        </div>

        {/* Support Contact */}
        <div className="mt-8 text-center">
          <p className="text-muted mb-4">
            Have questions about our Terms? Contact our support team.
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
