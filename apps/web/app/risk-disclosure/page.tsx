'use client';

import { ThemeToggle } from '@/components/theme-toggle';
import Link from 'next/link';
import { ArrowRight, AlertTriangle } from 'lucide-react';

export default function RiskDisclosurePage() {
  const riskSections = [
    {
      title: 'Financial Market Risks',
      description: 'All financial trading involves substantial risk of loss. The value of financial instruments can change rapidly and unpredictably. Market prices are influenced by numerous factors including economic data, geopolitical events, and market sentiment. Past performance does not indicate future results.',
    },
    {
      title: 'Forex and Commodity Trading Risks',
      description: 'Foreign exchange (forex) and commodity markets are highly volatile. Currency exchange rates and commodity prices can fluctuate significantly within short time periods. Trading these instruments requires substantial knowledge and experience. Even small market movements can result in substantial losses.',
    },
    {
      title: 'Leverage and Margin Risks',
      description: 'If ASSETS FUNDED challenges use leveraged trading instruments, leverage amplifies both gains and losses. Using leverage increases your risk exposure beyond your initial capital. A small adverse price movement can result in losses exceeding your initial investment. Margin calls may force liquidation of your positions at unfavorable prices.',
    },
    {
      title: 'Possible Account Losses',
      description: 'You may lose your entire trading capital during a challenge. Even skilled traders experience losing trades. Consecutive losses or unexpected market movements can result in account losses exceeding your initial challenge entry fee or deposit. There is no guaranteed return on your trading activity.',
    },
    {
      title: 'Market Volatility',
      description: 'Market volatility creates both opportunities and risks. High volatility periods can result in rapid, substantial losses. Market gaps (prices jumping without warning) can prevent stop-loss orders from executing at intended levels. Illiquid markets may prevent you from exiting positions at desired prices.',
    },
    {
      title: 'Technical and Connectivity Risks',
      description: 'Internet connection failures, platform outages, or technical glitches may prevent timely execution of trades. During extreme market conditions, trading platforms may experience delays or limitations. System failures could result in missed trading opportunities or inability to manage open positions.',
    },
    {
      title: 'Simulated Trading Environment',
      description: 'ASSETS FUNDED challenges use simulated/paper trading environments. Simulated trading does not replicate all aspects of live market trading. Psychological factors (fear and greed) may differ in simulated versus real trading. Execution speed and slippage may differ from live market conditions. Simulated performance may not predict real-world trading results.',
    },
    {
      title: 'No Guaranteed Profits or Funding',
      description: 'Successful completion of a challenge does not guarantee future profits in live trading. Access to funded accounts is conditional and may be revoked if performance or compliance requirements are not met. ASSETS FUNDED does not guarantee any level of profitability or returns. There is no guaranteed path from challenge completion to funded account access.',
    },
    {
      title: 'Independent Decision-Making',
      description: 'All trading decisions are your responsibility. ASSETS FUNDED does not provide investment advice or recommendations. You should conduct your own research and analysis before entering trades. Consult with qualified financial advisors if necessary. You alone are responsible for the consequences of your trading decisions.',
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
            <div className="bg-tint-red rounded-lg p-3">
              <AlertTriangle className="text-tone-red" size={32} />
            </div>
            <div>
              <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
                Risk Disclosure
              </h1>
              <p className="text-lg text-muted max-w-2xl">
                Important: Please read this risk disclosure carefully before participating in any ASSETS FUNDED trading challenge.
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Critical Warning */}
        <div className="mb-8 p-6 bg-tint-red border-2 border-red-300 rounded-lg">
          <div className="flex items-start gap-4">
            <AlertTriangle className="text-tone-red flex-shrink-0 mt-1" size={24} />
            <div>
              <h2 className="text-lg font-bold text-tone-red mb-2">
                ⚠️ Critical Risk Warning
              </h2>
              <p className="text-tone-red mb-3">
                Trading financial instruments involves substantial risk of loss. You may lose all or more than your initial investment. The risks described below are not exhaustive.
              </p>
              <p className="text-tone-red font-semibold">
                Only trade with money you can afford to lose completely.
              </p>
            </div>
          </div>
        </div>

        {/* Key Risks - Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {riskSections.slice(0, 6).map((section, index) => (
            <div key={index} className="bg-gradient-to-br from-tint-red/50 to-tint-orange/50 border border-orange-200 rounded-lg p-6 hover:shadow-lg transition-shadow">
              <h3 className="font-bold text-foreground mb-2 flex items-start gap-2">
                <span className="text-tone-red mt-1">●</span>
                {section.title}
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                {section.description}
              </p>
            </div>
          ))}
        </div>

        {/* Additional Risks */}
        <div className="space-y-6 mb-12">
          {riskSections.slice(6).map((section, index) => (
            <div
              key={index + 6}
              className="border-l-4 border-red-500 pl-6 py-4 hover:bg-tint-red/30 rounded-r transition-colors"
            >
              <h2 className="text-lg font-bold text-foreground mb-2">
                {section.title}
              </h2>
              <p className="text-muted leading-relaxed">
                {section.description}
              </p>
            </div>
          ))}
        </div>

        {/* Important Acknowledgments */}
        <div className="p-6 bg-tint-blue border border-blue-200 rounded-lg mb-8">
          <h3 className="text-lg font-bold text-foreground mb-4">
            Important Acknowledgments
          </h3>
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <span className="text-tone-blue font-bold mt-1">•</span>
              <span className="text-muted">
                <span className="font-semibold text-foreground">No Guarantees:</span> There are no guarantees of profit or funding access.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-tone-blue font-bold mt-1">•</span>
              <span className="text-muted">
                <span className="font-semibold text-foreground">Your Responsibility:</span> You are solely responsible for your trading decisions.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-tone-blue font-bold mt-1">•</span>
              <span className="text-muted">
                <span className="font-semibold text-foreground">Simulated Trading:</span> ASSETS FUNDED uses simulated trading environments, not real market execution.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-tone-blue font-bold mt-1">•</span>
              <span className="text-muted">
                <span className="font-semibold text-foreground">No Investment Advice:</span> ASSETS FUNDED does not provide investment advice or recommendations.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-tone-blue font-bold mt-1">•</span>
              <span className="text-muted">
                <span className="font-semibold text-foreground">Review Terms:</span> Always review challenge-specific rules before participating.
              </span>
            </li>
          </ul>
        </div>

        {/* Legal Disclaimer */}
        <div className="p-6 bg-gradient-to-br from-tint-yellow to-tint-orange border border-orange-300 rounded-lg mb-8">
          <h3 className="text-lg font-bold text-foreground mb-3">
            ⚠️ Disclosure Notice
          </h3>
          <p className="text-sm text-muted mb-3">
            This Risk Disclosure is provided for informational purposes. <span className="font-semibold">This document has not been reviewed or approved by qualified legal counsel or a risk compliance officer.</span>
          </p>
          <p className="text-sm text-muted">
            Before this document is published as the official Risk Disclosure for ASSETS FUNDED, it must be reviewed by qualified legal counsel to ensure accuracy and compliance with all applicable financial regulations and disclosure requirements.
          </p>
        </div>

        {/* Before You Trade */}
        <div className="p-6 bg-gradient-to-br from-tint-green to-tint-emerald border border-green-300 rounded-lg mb-8">
          <h3 className="text-lg font-bold text-foreground mb-4">
            ✓ Before You Start Trading
          </h3>
          <div className="space-y-3">
            <label className="flex items-start gap-3">
              <input type="checkbox" disabled className="mt-1 cursor-pointer" />
              <span className="text-muted">I understand that I may lose my entire investment</span>
            </label>
            <label className="flex items-start gap-3">
              <input type="checkbox" disabled className="mt-1 cursor-pointer" />
              <span className="text-muted">I have read and understand all trading rules and risks</span>
            </label>
            <label className="flex items-start gap-3">
              <input type="checkbox" disabled className="mt-1 cursor-pointer" />
              <span className="text-muted">I am using money I can afford to lose</span>
            </label>
            <label className="flex items-start gap-3">
              <input type="checkbox" disabled className="mt-1 cursor-pointer" />
              <span className="text-muted">I will make my own trading decisions</span>
            </label>
            <label className="flex items-start gap-3">
              <input type="checkbox" disabled className="mt-1 cursor-pointer" />
              <span className="text-muted">I understand this is simulated trading, not live market execution</span>
            </label>
          </div>
        </div>

        {/* Support Contact */}
        <div className="text-center">
          <p className="text-muted mb-4">
            Questions about these risks? Contact our support team.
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
