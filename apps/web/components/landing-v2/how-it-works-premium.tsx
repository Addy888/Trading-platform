'use client';

import { Check, Zap, Award, Rocket } from 'lucide-react';

const steps = [
  {
    icon: Check,
    number: '01',
    title: 'Choose Your Challenge',
    description: 'Select a challenge level based on your experience and trading capital requirements.',
  },
  {
    icon: Zap,
    number: '02',
    title: 'Complete the Evaluation',
    description: 'Trade with our simulated account following our trading rules and risk management guidelines.',
  },
  {
    icon: Award,
    number: '03',
    title: 'Demonstrate Consistency',
    description: 'Show consistent profitability while maintaining proper risk management and rule compliance.',
  },
  {
    icon: Rocket,
    number: '04',
    title: 'Qualify & Get Funded',
    description: 'Upon successful completion, receive access to a funded trading account with real capital.',
  },
];

export function PremiumHowItWorks() {
  return (
    <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-blue-50 via-white to-blue-50">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-4xl sm:text-5xl font-bold text-[#102B50]">How It Works</h2>
          <p className="text-lg text-[#64748B] max-w-2xl mx-auto">
            Four simple steps to prove your trading edge and secure your funding.
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div key={idx} className="relative group">
                {/* Card */}
                <div className="h-full p-8 bg-white rounded-xl border-2 border-blue-100 hover:border-blue-300 hover:shadow-lg transition-all group-hover:-translate-y-1 relative z-10">
                  {/* Number Circle */}
                  <div className="mb-6 inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-[#1769E8] to-[#1554B8] rounded-full">
                    <span className="text-2xl font-bold text-white">{step.number}</span>
                  </div>

                  {/* Icon */}
                  <div className="mb-4 p-3 bg-blue-100 rounded-lg w-fit group-hover:scale-110 transition-transform">
                    <Icon size={24} className="text-[#1769E8]" />
                  </div>

                  {/* Content */}
                  <h3 className="text-xl font-bold text-[#102B50] mb-3">{step.title}</h3>
                  <p className="text-[#64748B] leading-relaxed">
                    {step.description}
                  </p>
                </div>

                {/* Connecting Line */}
                {idx < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-16 -right-4 w-8 h-1 bg-gradient-to-r from-[#1769E8] to-transparent z-0" />
                )}
              </div>
            );
          })}
        </div>

        {/* Success Metrics */}
        <div className="mt-16 p-8 bg-white rounded-xl border-2 border-blue-100">
          <h3 className="text-2xl font-bold text-[#102B50] mb-6">What You Need to Succeed</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: 'Profitability', value: 'Positive ROI' },
              { label: 'Consistency', value: 'Win Rate 50%+' },
              { label: 'Risk Management', value: 'Follow Rules' },
              { label: 'Trading Days', value: 'Min Requirement' },
            ].map((metric, idx) => (
              <div key={idx} className="text-center p-4">
                <p className="text-sm font-semibold text-[#1769E8] uppercase tracking-wider">
                  {metric.label}
                </p>
                <p className="text-xl font-bold text-[#102B50] mt-2">
                  {metric.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
