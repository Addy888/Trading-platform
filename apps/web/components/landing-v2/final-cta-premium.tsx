'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

export function PremiumFinalCTA() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[#1769E8] via-[#1554B8] to-[#102B50]">
      <div className="max-w-4xl mx-auto text-center space-y-8">
        <h2 className="text-4xl sm:text-5xl font-bold text-white">Start Your Trading Journey Today</h2>
        <p className="text-xl text-white/90">
          Join the community of funded traders proving their trading edge.
        </p>
        <Link
          href="#challenges"
          className="inline-flex items-center gap-2 px-8 py-4 bg-white text-[#1769E8] rounded-lg font-semibold hover:shadow-lg transition-all hover:scale-105 active:scale-95 group"
        >
          Get Started Free
          <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </section>
  );
}
