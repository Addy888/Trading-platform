'use client';

import Link from 'next/link';
import { Mail, Phone, MapPin, ArrowRight } from 'lucide-react';

export function PremiumFooter() {
  return (
    <>
      {/* Final CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-blue-50 to-white">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <h2 className="text-4xl sm:text-5xl font-bold text-[#102B50]">Ready to Get Funded?</h2>
          <p className="text-xl text-[#64748B]">
            Join over 1,000 traders proving their edge on the ASSETS FUNDED platform.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="#challenges"
              className="px-8 py-4 bg-gradient-to-r from-[#1769E8] to-[#1554B8] text-white rounded-lg font-semibold hover:shadow-lg hover:shadow-blue-300/40 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2 group"
            >
              Start Challenge Now
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/login"
              className="px-8 py-4 border-2 border-[#1769E8] text-[#1769E8] rounded-lg font-semibold hover:bg-blue-50 transition-all"
            >
              Existing Traders Login
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#102B50] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
            {/* Brand */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-[#1769E8] to-[#1554B8] rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">A</span>
                </div>
                <div className="flex flex-col leading-tight">
                  <span className="text-sm font-bold">ASSETS</span>
                  <span className="text-xs font-semibold text-[#1769E8]">FUNDED</span>
                </div>
              </div>
              <p className="text-white/70 text-sm leading-relaxed">
                Premium proprietary trading platform for ambitious traders worldwide.
              </p>
            </div>

            {/* Platform */}
            <div className="space-y-4">
              <h3 className="font-bold text-lg">Platform</h3>
              <ul className="space-y-2">
                <li>
                  <Link href="#challenges" className="text-white/70 hover:text-white transition-colors">
                    Challenges
                  </Link>
                </li>
                <li>
                  <Link href="#how-it-works" className="text-white/70 hover:text-white transition-colors">
                    How It Works
                  </Link>
                </li>
                <li>
                  <Link href="#features" className="text-white/70 hover:text-white transition-colors">
                    Features
                  </Link>
                </li>
                <li>
                  <Link href="#faq" className="text-white/70 hover:text-white transition-colors">
                    FAQ
                  </Link>
                </li>
              </ul>
            </div>

            {/* Company */}
            <div className="space-y-4">
              <h3 className="font-bold text-lg">Company</h3>
              <ul className="space-y-2">
                <li>
                  <Link href="#about" className="text-white/70 hover:text-white transition-colors">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/" className="text-white/70 hover:text-white transition-colors">
                    Blog
                  </Link>
                </li>
                <li>
                  <Link href="/" className="text-white/70 hover:text-white transition-colors">
                    Careers
                  </Link>
                </li>
                <li>
                  <Link href="/" className="text-white/70 hover:text-white transition-colors">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact */}
            <div className="space-y-4">
              <h3 className="font-bold text-lg">Contact</h3>
              <ul className="space-y-3">
                <li className="flex items-center gap-3 text-white/70 hover:text-white transition-colors">
                  <Mail size={18} />
                  <a href="mailto:support@assetsfunded.com">support@assetsfunded.com</a>
                </li>
                <li className="flex items-center gap-3 text-white/70 hover:text-white transition-colors">
                  <Phone size={18} />
                  <a href="tel:+1-800-000-0000">+1 (800) 000-0000</a>
                </li>
                <li className="flex items-start gap-3 text-white/70">
                  <MapPin size={18} className="mt-0.5 flex-shrink-0" />
                  <span>123 Trading Street, New York, NY 10001</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-white/10 my-12" />

          {/* Bottom */}
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            {/* Legal */}
            <div className="flex flex-wrap gap-4 justify-center md:justify-start">
              <Link href="/" className="text-white/70 hover:text-white text-sm transition-colors">
                Terms & Conditions
              </Link>
              <span className="text-white/30">•</span>
              <Link href="/" className="text-white/70 hover:text-white text-sm transition-colors">
                Privacy Policy
              </Link>
              <span className="text-white/30">•</span>
              <Link href="/" className="text-white/70 hover:text-white text-sm transition-colors">
                Risk Disclosure
              </Link>
              <span className="text-white/30">•</span>
              <Link href="/" className="text-white/70 hover:text-white text-sm transition-colors">
                Cookie Policy
              </Link>
            </div>

            {/* Copyright */}
            <p className="text-white/60 text-sm">
              © 2024 ASSETS FUNDED. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
