'use client';

import { Shield, TrendingUp, Zap, BarChart3, Lock, Headphones } from 'lucide-react';

const features = [
  {
    icon: Shield,
    title: 'Transparent Trading Rules',
    description: 'Clear, enforced trading rules designed to protect trader accounts and ensure consistent risk management practices.',
  },
  {
    icon: BarChart3,
    title: 'Professional Trading Dashboard',
    description: 'Real-time trading interface with advanced charting, multiple timeframes, and professional-grade tools.',
  },
  {
    icon: TrendingUp,
    title: 'Risk Management',
    description: 'Automated position monitoring with daily and maximum drawdown limits to protect your account.',
  },
  {
    icon: Zap,
    title: 'Performance Tracking',
    description: 'Detailed performance analytics, win rates, and comprehensive trading statistics at your fingertips.',
  },
  {
    icon: Lock,
    title: 'Secure Account Access',
    description: 'Bank-level security with two-factor authentication and encrypted connections for peace of mind.',
  },
  {
    icon: Headphones,
    title: 'Dedicated Trader Support',
    description: '24/7 customer support team ready to help with any questions or technical issues.',
  },
];

export function PremiumFeatures() {
  return (
    <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-4xl sm:text-5xl font-bold text-[#102B50]">Why ASSETS FUNDED</h2>
          <p className="text-lg text-[#64748B] max-w-2xl mx-auto">
            Built for serious traders who demand professional tools, transparent rules, and genuine support.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div
                key={idx}
                className="group p-8 bg-gradient-to-br from-blue-50/50 to-white rounded-xl border border-blue-100 hover:border-blue-300 hover:shadow-lg transition-all duration-300"
              >
                {/* Icon */}
                <div className="mb-6 inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-[#1769E8] to-[#1554B8] rounded-lg group-hover:scale-110 transition-transform">
                  <Icon size={28} className="text-white" />
                </div>

                {/* Title */}
                <h3 className="text-xl font-bold text-[#102B50] mb-3 group-hover:text-[#1769E8] transition-colors">
                  {feature.title}
                </h3>

                {/* Description */}
                <p className="text-[#64748B] leading-relaxed">
                  {feature.description}
                </p>

                {/* Accent Line */}
                <div className="mt-6 h-1 w-0 bg-gradient-to-r from-[#1769E8] to-[#1554B8] group-hover:w-12 transition-all duration-300" />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
