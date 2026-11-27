'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X, ArrowRight } from 'lucide-react';

export function PremiumNavbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-xl border-b border-blue-100 shadow-lg'
          : 'bg-white'
      }`}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center group">
            <div className="flex items-center gap-3">
              {/* Logo Icon */}
              <div className="relative w-10 h-10 bg-gradient-to-br from-[#1769E8] to-[#1554B8] rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">A</span>
              </div>
              {/* Logo Text */}
              <div className="flex flex-col leading-tight">
                <span className="text-sm font-bold text-[#102B50]">ASSETS</span>
                <span className="text-xs font-semibold text-[#1769E8]">FUNDED</span>
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-8">
            <Link
              href="#challenges"
              className="text-[#64748B] hover:text-[#102B50] transition-colors text-sm font-medium"
            >
              Challenges
            </Link>
            <Link
              href="#how-it-works"
              className="text-[#64748B] hover:text-[#102B50] transition-colors text-sm font-medium"
            >
              How It Works
            </Link>
            <Link
              href="#rules"
              className="text-[#64748B] hover:text-[#102B50] transition-colors text-sm font-medium"
            >
              Trading Rules
            </Link>
            <Link
              href="#about"
              className="text-[#64748B] hover:text-[#102B50] transition-colors text-sm font-medium"
            >
              About Us
            </Link>
            <Link
              href="#faq"
              className="text-[#64748B] hover:text-[#102B50] transition-colors text-sm font-medium"
            >
              FAQ
            </Link>
          </div>

          {/* CTA Buttons */}
          <div className="hidden lg:flex items-center space-x-4">
            <Link
              href="/login"
              className="px-5 py-2 text-[#1769E8] text-sm font-semibold hover:text-[#1554B8] transition-colors"
            >
              Login
            </Link>
            <Link
              href="#challenges"
              className="px-6 py-2.5 bg-gradient-to-r from-[#1769E8] to-[#1554B8] text-white rounded-lg text-sm font-semibold hover:shadow-lg hover:shadow-blue-300/40 transition-all hover:scale-105 active:scale-95 flex items-center gap-2"
            >
              Get Funded
              <ArrowRight size={16} />
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-[#102B50] hover:bg-blue-50 rounded-lg transition-colors"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-4 space-y-2 border-t border-blue-100">
            <Link
              href="#challenges"
              className="block px-4 py-3 text-[#64748B] hover:text-[#102B50] hover:bg-blue-50 rounded-lg transition-colors font-medium"
              onClick={() => setMobileMenuOpen(false)}
            >
              Challenges
            </Link>
            <Link
              href="#how-it-works"
              className="block px-4 py-3 text-[#64748B] hover:text-[#102B50] hover:bg-blue-50 rounded-lg transition-colors font-medium"
              onClick={() => setMobileMenuOpen(false)}
            >
              How It Works
            </Link>
            <Link
              href="#rules"
              className="block px-4 py-3 text-[#64748B] hover:text-[#102B50] hover:bg-blue-50 rounded-lg transition-colors font-medium"
              onClick={() => setMobileMenuOpen(false)}
            >
              Trading Rules
            </Link>
            <Link
              href="#about"
              className="block px-4 py-3 text-[#64748B] hover:text-[#102B50] hover:bg-blue-50 rounded-lg transition-colors font-medium"
              onClick={() => setMobileMenuOpen(false)}
            >
              About Us
            </Link>
            <Link
              href="#faq"
              className="block px-4 py-3 text-[#64748B] hover:text-[#102B50] hover:bg-blue-50 rounded-lg transition-colors font-medium"
              onClick={() => setMobileMenuOpen(false)}
            >
              FAQ
            </Link>
            <div className="pt-4 space-y-2 border-t border-blue-100">
              <Link
                href="/login"
                className="block px-4 py-2 text-center text-[#1769E8] font-semibold hover:bg-blue-50 rounded-lg transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                Login
              </Link>
              <Link
                href="#challenges"
                className="block px-4 py-3 text-center bg-gradient-to-r from-[#1769E8] to-[#1554B8] text-white rounded-lg font-semibold hover:shadow-lg transition-all"
                onClick={() => setMobileMenuOpen(false)}
              >
                Get Funded
              </Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
