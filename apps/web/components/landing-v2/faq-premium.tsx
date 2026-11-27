'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    question: 'How do challenges work?',
    answer:
      'Challenges are evaluation periods where you trade with our simulated capital. You need to demonstrate consistent profitability while following our trading rules. Upon successful completion, you gain access to a funded account with real trading capital.',
  },
  {
    question: 'What are the trading rules?',
    answer:
      'Trading rules include daily loss limits, maximum drawdown restrictions, minimum trading requirements, and account management standards. These rules are designed to protect trader accounts and ensure consistent risk management practices.',
  },
  {
    question: 'What is maximum drawdown?',
    answer:
      'Maximum drawdown is the largest decline from a peak in your account equity. For example, a 10% maximum drawdown means your account can decline by no more than 10% from its highest point. Daily drawdown is the maximum loss allowed in a single trading day.',
  },
  {
    question: 'How are profits calculated and split?',
    answer:
      'Once funded, profits are calculated based on your account growth. We share profits with you according to your challenge level (typically 50-70%). This incentivizes us to support your trading success while maintaining risk management standards.',
  },
  {
    question: 'How can I access my funded account?',
    answer:
      'Upon successful challenge completion, you receive immediate access to your funded trading account. You can start trading immediately through our professional trading platform with real market conditions.',
  },
  {
    question: 'How can I contact support?',
    answer:
      'Our 24/7 customer support team is available via email, live chat, and phone. We respond to inquiries within 2 hours and provide technical support, trading guidance, and account management assistance.',
  },
];

export function PremiumFAQ() {
  const [expandedIdx, setExpandedIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-4xl sm:text-5xl font-bold text-[#102B50]">Frequently Asked Questions</h2>
          <p className="text-lg text-[#64748B]">
            Find answers to common questions about our platform and trading challenges.
          </p>
        </div>

        {/* FAQ Items */}
        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="border-2 border-blue-100 rounded-xl overflow-hidden hover:border-blue-300 transition-all"
            >
              <button
                onClick={() => setExpandedIdx(expandedIdx === idx ? null : idx)}
                className="w-full p-6 text-left flex items-center justify-between bg-white hover:bg-blue-50 transition-colors"
              >
                <h3 className="text-lg font-semibold text-[#102B50]">{faq.question}</h3>
                <ChevronDown
                  size={24}
                  className={`text-[#1769E8] flex-shrink-0 transition-transform duration-300 ${
                    expandedIdx === idx ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {/* Answer */}
              {expandedIdx === idx && (
                <div className="px-6 pb-6 bg-blue-50 border-t-2 border-blue-100">
                  <p className="text-[#64748B] leading-relaxed">{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Help Section */}
        <div className="mt-12 p-8 bg-gradient-to-r from-[#1769E8]/10 to-[#1554B8]/10 rounded-xl border-2 border-blue-100 text-center">
          <h3 className="text-xl font-bold text-[#102B50] mb-2">Still have questions?</h3>
          <p className="text-[#64748B] mb-4">
            Our dedicated support team is here to help. Reach out anytime.
          </p>
          <a
            href="mailto:support@assetsfunded.com"
            className="inline-flex items-center gap-2 text-[#1769E8] font-semibold hover:text-[#1554B8] transition-colors"
          >
            Contact Support →
          </a>
        </div>
      </div>
    </section>
  );
}
