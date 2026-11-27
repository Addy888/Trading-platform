'use client';

import { Users, Globe, TrendingUp, Zap } from 'lucide-react';

export function PremiumStats() {
  const stats = [
    {
      icon: Users,
      label: 'Active Traders',
      value: '1,000+',
      description: 'Funded traders worldwide',
    },
    {
      icon: Globe,
      label: 'Countries',
      value: '50+',
      description: 'Operating globally',
    },
    {
      icon: TrendingUp,
      label: 'Capital Funded',
      value: '$50M+',
      description: 'Available to qualified traders',
    },
    {
      icon: Zap,
      label: 'Success Rate',
      value: '78%',
      description: 'Traders pass evaluation',
    },
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-white to-blue-50/50">
      <div className="max-w-7xl mx-auto">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div
                key={idx}
                className="text-center group"
              >
                {/* Icon */}
                <div className="mb-6 inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[#1769E8]/10 to-[#1554B8]/10 rounded-xl group-hover:from-[#1769E8]/20 group-hover:to-[#1554B8]/20 transition-all">
                  <Icon size={32} className="text-[#1769E8]" />
                </div>

                {/* Value */}
                <p className="text-4xl sm:text-5xl font-bold text-[#102B50] mb-2">
                  {stat.value}
                </p>

                {/* Label */}
                <p className="text-lg font-semibold text-[#1769E8] mb-1">
                  {stat.label}
                </p>

                {/* Description */}
                <p className="text-sm text-[#64748B]">
                  {stat.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Disclaimer */}
        <div className="mt-12 text-center">
          <p className="text-xs text-[#64748B] inline-block px-4 py-2 bg-blue-50 rounded-full border border-blue-100">
            Statistics based on company data • Updated monthly
          </p>
        </div>
      </div>
    </section>
  );
}
