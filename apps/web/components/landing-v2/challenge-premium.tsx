'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, ArrowRight, AlertCircle } from 'lucide-react';

interface Challenge {
  id: string;
  name: string;
  accountSize: number;
  price: number;
  profitTarget: number;
  dailyDrawdown: number;
  maxDrawdown: number;
  minTradingDays: number;
  rewardSplit: number;
  description: string;
}

const challenges: Challenge[] = [
  {
    id: 'phase1',
    name: 'Phase 1 Challenge',
    accountSize: 10000,
    price: 99,
    profitTarget: 1000,
    dailyDrawdown: 5,
    maxDrawdown: 10,
    minTradingDays: 1,
    rewardSplit: 50,
    description: 'Start your journey to becoming a funded trader',
  },
  {
    id: 'phase2',
    name: 'Phase 2 Challenge',
    accountSize: 25000,
    price: 199,
    profitTarget: 2500,
    dailyDrawdown: 5,
    maxDrawdown: 10,
    minTradingDays: 1,
    rewardSplit: 60,
    description: 'Demonstrate consistent performance',
  },
  {
    id: 'funded',
    name: 'Funded Account',
    accountSize: 100000,
    price: 0,
    profitTarget: 0,
    dailyDrawdown: 5,
    maxDrawdown: 10,
    minTradingDays: 1,
    rewardSplit: 70,
    description: 'Trade with our capital and earn real rewards',
  },
];

export function PremiumChallengeSelector() {
  const [selectedChallenge, setSelectedChallenge] = useState<string>(challenges[0].id);

  const challenge = challenges.find(c => c.id === selectedChallenge) || challenges[0];

  return (
    <section id="challenges" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-4xl sm:text-5xl font-bold text-[#102B50]">Choose Your Challenge</h2>
          <p className="text-lg text-[#64748B] max-w-2xl mx-auto">
            Select the challenge that fits your trading style and risk appetite.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Challenge Cards */}
          <div className="space-y-4">
            {challenges.map((chal) => (
              <button
                key={chal.id}
                onClick={() => setSelectedChallenge(chal.id)}
                className={`w-full text-left p-6 rounded-xl border-2 transition-all ${
                  selectedChallenge === chal.id
                    ? 'border-[#1769E8] bg-blue-50 shadow-lg'
                    : 'border-blue-100 bg-white hover:border-blue-200'
                }`}
              >
                <h3 className="font-bold text-[#102B50] text-lg">{chal.name}</h3>
                <p className="text-sm text-[#64748B] mt-1">{chal.description}</p>
                <div className="mt-4 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-[#64748B]">Account Size:</span>
                    <span className="font-semibold text-[#102B50]">${chal.accountSize.toLocaleString()}</span>
                  </div>
                  {chal.price > 0 && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-[#64748B]">Entry Fee:</span>
                      <span className="font-semibold text-[#1769E8]">${chal.price}</span>
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>

          {/* Challenge Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Selected Challenge Card */}
            <div className="bg-gradient-to-br from-blue-50 to-white rounded-2xl border-2 border-blue-200 p-8 shadow-lg">
              {/* Header */}
              <div className="mb-8">
                <h3 className="text-3xl font-bold text-[#102B50]">{challenge.name}</h3>
                <p className="text-[#64748B] mt-2">{challenge.description}</p>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mb-8 p-6 bg-white rounded-xl border border-blue-100">
                <div>
                  <p className="text-xs font-semibold text-[#64748B] uppercase">Account Balance</p>
                  <p className="text-2xl font-bold text-[#102B50] mt-2">
                    ${challenge.accountSize.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#64748B] uppercase">Profit Target</p>
                  <p className="text-2xl font-bold text-green-600 mt-2">
                    {challenge.profitTarget > 0 ? `$${challenge.profitTarget.toLocaleString()}` : 'Unlimited'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#64748B] uppercase">Daily Drawdown</p>
                  <p className="text-2xl font-bold text-[#102B50] mt-2">
                    {challenge.dailyDrawdown}%
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#64748B] uppercase">Max Drawdown</p>
                  <p className="text-2xl font-bold text-[#102B50] mt-2">
                    {challenge.maxDrawdown}%
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#64748B] uppercase">Profit Split</p>
                  <p className="text-2xl font-bold text-[#1769E8] mt-2">
                    {challenge.rewardSplit}%
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#64748B] uppercase">Min Trading Days</p>
                  <p className="text-2xl font-bold text-[#102B50] mt-2">
                    {challenge.minTradingDays}
                  </p>
                </div>
              </div>

              {/* Trading Rules */}
              <div className="mb-8 p-6 bg-blue-50 rounded-xl border border-blue-100">
                <h4 className="font-bold text-[#102B50] mb-4 flex items-center gap-2">
                  <Check size={20} className="text-[#1769E8]" />
                  Trading Rules
                </h4>
                <ul className="space-y-2">
                  <li className="text-sm text-[#64748B] flex items-start gap-2">
                    <span className="text-[#1769E8] font-bold mt-0.5">•</span>
                    Daily loss limit: {challenge.dailyDrawdown}% of account balance
                  </li>
                  <li className="text-sm text-[#64748B] flex items-start gap-2">
                    <span className="text-[#1769E8] font-bold mt-0.5">•</span>
                    Maximum account drawdown: {challenge.maxDrawdown}%
                  </li>
                  <li className="text-sm text-[#64748B] flex items-start gap-2">
                    <span className="text-[#1769E8] font-bold mt-0.5">•</span>
                    Minimum trading days: {challenge.minTradingDays}
                  </li>
                  <li className="text-sm text-[#64748B] flex items-start gap-2">
                    <span className="text-[#1769E8] font-bold mt-0.5">•</span>
                    Profit split: {challenge.rewardSplit}% of profits
                  </li>
                  <li className="text-sm text-[#64748B] flex items-start gap-2">
                    <span className="text-[#1769E8] font-bold mt-0.5">•</span>
                    No scalping or expert advisors allowed
                  </li>
                </ul>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href={challenge.price > 0 ? '/register' : '#'}
                  className="flex-1 py-4 px-6 bg-gradient-to-r from-[#1769E8] to-[#1554B8] text-white rounded-lg font-semibold hover:shadow-lg hover:shadow-blue-300/40 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2 group"
                >
                  Start Challenge
                  <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  href="#how-it-works"
                  className="flex-1 py-4 px-6 border-2 border-[#1769E8] text-[#1769E8] rounded-lg font-semibold hover:bg-blue-50 transition-all"
                >
                  Learn More
                </Link>
              </div>

              {/* Info */}
              <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3">
                <AlertCircle size={20} className="text-amber-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-amber-800">
                  Complete our trading evaluation to verify your skills before funding your account.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
