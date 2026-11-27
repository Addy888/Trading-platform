'use client';

import Link from 'next/link';
import Image from 'next/image';

export function AssetsFundedFooter() {
  return (
    <footer className="relative bg-black border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Brand Column */}
          <div className="col-span-1 md:col-span-2">
            <Link href="/" className="inline-block mb-6">
              <Image
                src="/images/assets-funded-logo.jpeg"
                alt="ASSETS FUNDED"
                width={184}
                height={122}
                className="h-10 w-auto object-contain"
                priority
              />
            </Link>
            <p className="text-gray-400 max-w-md mb-6">
              Empowering traders worldwide with access to funded trading opportunities. Trade bigger, think smarter, get funded.
            </p>
            <div className="flex items-center gap-4">
              {/* Social Icons Placeholder */}
              <a href="#" className="w-10 h-10 bg-white/5 hover:bg-[#00A3FF]/20 border border-white/10 hover:border-[#00A3FF]/50 rounded-lg flex items-center justify-center transition-all">
                <span className="text-gray-400 hover:text-[#00A3FF] text-sm">𝕏</span>
              </a>
              <a href="#" className="w-10 h-10 bg-white/5 hover:bg-[#00A3FF]/20 border border-white/10 hover:border-[#00A3FF]/50 rounded-lg flex items-center justify-center transition-all">
                <span className="text-gray-400 hover:text-[#00A3FF] text-sm">in</span>
              </a>
              <a href="#" className="w-10 h-10 bg-white/5 hover:bg-[#00A3FF]/20 border border-white/10 hover:border-[#00A3FF]/50 rounded-lg flex items-center justify-center transition-all">
                <span className="text-gray-400 hover:text-[#00A3FF] text-sm">📱</span>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Platform</h3>
            <ul className="space-y-3">
              <li>
                <Link href="#challenges" className="text-gray-400 hover:text-[#00A3FF] transition-colors">
                  Challenges
                </Link>
              </li>
              <li>
                <Link href="#how-it-works" className="text-gray-400 hover:text-[#00A3FF] transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="#rules" className="text-gray-400 hover:text-[#00A3FF] transition-colors">
                  Trading Rules
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="text-gray-400 hover:text-[#00A3FF] transition-colors">
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-white font-semibold mb-4">Support</h3>
            <ul className="space-y-3">
              <li>
                <Link href="#faq" className="text-gray-400 hover:text-[#00A3FF] transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-gray-400 hover:text-[#00A3FF] transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-gray-400 hover:text-[#00A3FF] transition-colors">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-gray-400 hover:text-[#00A3FF] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/risk-disclosure" className="text-gray-400 hover:text-[#00A3FF] transition-colors">
                  Risk Disclosure
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-gray-500 text-sm">
            © {new Date().getFullYear()} ASSETS FUNDED. All rights reserved.
          </p>
          <p className="text-gray-500 text-sm">
            Trading involves risk. Past performance does not guarantee future results.
          </p>
        </div>
      </div>
    </footer>
  );
}
