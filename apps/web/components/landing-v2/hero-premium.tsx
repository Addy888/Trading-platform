'use client';

import Link from 'next/link';
import { ArrowRight, TrendingUp, BarChart3, Zap } from 'lucide-react';

export function PremiumHero() {
  return (
    <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-8 animate-fade-in-up">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-full border border-blue-200">
              <Zap size={16} className="text-[#1769E8]" />
              <span className="text-sm font-semibold text-[#1769E8]">Premium Trading Platform</span>
            </div>

            {/* Headline */}
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-[#102B50] leading-tight">
              Trade Your Edge.
              <br />
              <span className="bg-gradient-to-r from-[#1769E8] to-[#1554B8] bg-clip-text text-transparent">
                Unlock Your Potential.
              </span>
            </h1>

            {/* Supporting Text */}
            <p className="text-lg text-[#64748B] leading-relaxed max-w-lg">
              Take your trading journey further with structured challenges, transparent trading rules and a platform built for ambitious traders who want to prove their edge.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link
                href="#challenges"
                className="px-8 py-4 bg-gradient-to-r from-[#1769E8] to-[#1554B8] text-white rounded-lg font-semibold hover:shadow-lg hover:shadow-blue-300/40 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2 group"
              >
                Explore Challenges
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/login"
                className="px-8 py-4 border-2 border-[#1769E8] text-[#1769E8] rounded-lg font-semibold hover:bg-blue-50 transition-all flex items-center justify-center gap-2"
              >
                Sign In
              </Link>
            </div>

            {/* Trust Indicators */}
            <div className="flex items-center gap-6 pt-4">
              <div className="flex -space-x-2">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="w-10 h-10 rounded-full bg-gradient-to-br from-[#1769E8] to-[#1554B8] border-2 border-white flex items-center justify-center text-white text-sm font-bold"
                  >
                    {i * 100}+
                  </div>
                ))}
              </div>
              <p className="text-sm text-[#64748B]">
                <span className="font-semibold text-[#102B50]">1000+</span> Active Traders
              </p>
            </div>
          </div>

          {/* Right Dashboard Visual */}
          <div className="relative hidden lg:block">
            {/* Dashboard Mock */}
            <div className="bg-white rounded-2xl border-2 border-blue-100 shadow-2xl overflow-hidden">
              {/* Header */}
              <div className="bg-gradient-to-r from-[#1769E8]/10 to-[#1554B8]/10 px-6 py-4 border-b border-blue-100">
                <h3 className="text-sm font-semibold text-[#102B50]">Trading Account Overview</h3>
                <p className="text-xs text-[#64748B] mt-1">[Illustrative preview only - not actual trader data]</p>
              </div>

              {/* Content */}
              <div className="p-6 space-y-6">
                {/* Stats Row */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                    <p className="text-xs text-[#64748B] font-medium">Account Balance</p>
                    <p className="text-2xl font-bold text-[#102B50] mt-2">$50,000</p>
                    <p className="text-xs text-green-600 mt-1">+$2,500 (5%)</p>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                    <p className="text-xs text-[#64748B] font-medium">Daily P&L</p>
                    <p className="text-2xl font-bold text-[#102B50] mt-2">+$450</p>
                    <p className="text-xs text-green-600 mt-1">Win Rate: 68%</p>
                  </div>
                </div>

                {/* Chart Placeholder */}
                <div className="bg-gradient-to-b from-blue-50 to-blue-25 rounded-lg p-4 h-32 flex items-end justify-center gap-1 border border-blue-100">
                  {[65, 45, 72, 55, 80, 50, 75].map((height, i) => (
                    <div
                      key={i}
                      className="flex-1 bg-gradient-to-t from-[#1769E8] to-[#1769E8]/60 rounded-t opacity-70"
                      style={{ height: `${height}%` }}
                    />
                  ))}
                </div>

                {/* Positions */}
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-[#102B50]">Open Positions</p>
                  {[
                    { symbol: 'EURUSD', size: '+2.5 Lots', pnl: '+$180' },
                    { symbol: 'GBPUSD', size: '+1.0 Lots', pnl: '+$245' },
                  ].map((pos, i) => (
                    <div key={i} className="flex items-center justify-between p-2 bg-blue-50 rounded border border-blue-100">
                      <div>
                        <p className="text-sm font-semibold text-[#102B50]">{pos.symbol}</p>
                        <p className="text-xs text-[#64748B]">{pos.size}</p>
                      </div>
                      <p className="text-sm font-bold text-green-600">{pos.pnl}</p>
                    </div>
                  ))}
                </div>

                {/* CTA */}
                <Link
                  href="#"
                  className="w-full py-2 bg-gradient-to-r from-[#1769E8] to-[#1554B8] text-white rounded-lg font-semibold text-sm hover:shadow-lg transition-all text-center"
                >
                  Open Platform
                </Link>
              </div>
            </div>

            {/* Decorative Elements */}
            <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-br from-[#1769E8]/10 to-transparent rounded-full blur-3xl -z-10" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-blue-100/20 to-transparent rounded-full blur-3xl -z-10" />
          </div>
        </div>
      </div>
    </section>
  );
}
