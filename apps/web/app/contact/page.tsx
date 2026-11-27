'use client';

import Link from 'next/link';
import { Mail, ArrowRight } from 'lucide-react';
import { useState } from 'react';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    // Create mailto link with form data
    const mailtoLink = `mailto:support@assetsfunded.com?subject=${encodeURIComponent(formData.subject)}&body=${encodeURIComponent(`Name: ${formData.name}\nEmail: ${formData.email}\n\n${formData.message}`)}`;
    
    window.location.href = mailtoLink;
    
    // Reset form
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <main className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-gradient-to-br from-white to-blue-50 border-b border-blue-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link href="/" className="inline-flex items-center text-[#1769E8] hover:text-[#0d47a1] mb-6 transition-colors">
            <ArrowRight size={18} className="mr-2 rotate-180" />
            Back to Home
          </Link>
          
          <h1 className="text-4xl sm:text-5xl font-bold text-[#102B50] mb-4">
            Contact Support
          </h1>
          <p className="text-lg text-[#64748B] max-w-2xl">
            Have questions? We're here to help. Get in touch with our support team.
          </p>
        </div>
      </header>

      {/* Main Content */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {/* Contact Card */}
          <div className="md:col-span-1">
            <div className="bg-gradient-to-br from-[#1769E8]/10 to-[#0d47a1]/10 border border-[#1769E8]/20 rounded-lg p-8">
              <div className="bg-[#1769E8] rounded-lg w-12 h-12 flex items-center justify-center mb-4">
                <Mail className="text-white" size={24} />
              </div>
              
              <h2 className="text-2xl font-bold text-[#102B50] mb-2">
                Email Support
              </h2>
              
              <p className="text-[#64748B] mb-6">
                Our support team is ready to assist you with any questions or concerns.
              </p>
              
              <a 
                href="mailto:support@assetsfunded.com"
                className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-[#1769E8] to-[#0d47a1] text-white rounded-lg font-semibold hover:shadow-lg hover:shadow-blue-300/40 transition-all hover:scale-105 active:scale-95"
              >
                Send Email
                <ArrowRight size={18} className="ml-2" />
              </a>
              
              <p className="text-sm text-[#64748B] mt-4">
                support@assetsfunded.com
              </p>
            </div>

            {/* Business Hours Info */}
            <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h3 className="font-semibold text-[#102B50] mb-3">
                Response Time
              </h3>
              <p className="text-sm text-[#64748B]">
                We typically respond to inquiries within 24-48 business hours. For urgent matters, please use the contact form below.
              </p>
            </div>
          </div>

          {/* Contact Form */}
          <div className="md:col-span-2">
            <div className="bg-white border border-blue-200 rounded-lg p-8">
              <h2 className="text-2xl font-bold text-[#102B50] mb-6">
                Send us a Message
              </h2>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Full Name */}
                <div>
                  <label htmlFor="name" className="block text-sm font-semibold text-[#102B50] mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1769E8] focus:border-transparent transition-all"
                    placeholder="Your full name"
                  />
                </div>

                {/* Email Address */}
                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-[#102B50] mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1769E8] focus:border-transparent transition-all"
                    placeholder="your.email@example.com"
                  />
                </div>

                {/* Subject */}
                <div>
                  <label htmlFor="subject" className="block text-sm font-semibold text-[#102B50] mb-2">
                    Subject
                  </label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1769E8] focus:border-transparent transition-all"
                    placeholder="What is this about?"
                  />
                </div>

                {/* Message */}
                <div>
                  <label htmlFor="message" className="block text-sm font-semibold text-[#102B50] mb-2">
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={6}
                    className="w-full px-4 py-3 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1769E8] focus:border-transparent transition-all resize-none"
                    placeholder="Please describe your inquiry in detail..."
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="w-full px-6 py-3 bg-gradient-to-r from-[#1769E8] to-[#0d47a1] text-white rounded-lg font-semibold hover:shadow-lg hover:shadow-blue-300/40 transition-all hover:scale-105 active:scale-95"
                >
                  Send Message
                </button>

                <p className="text-sm text-[#64748B] text-center">
                  Submitting this form will open your email client. Please ensure your email is configured.
                </p>
              </form>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="bg-gradient-to-br from-blue-50 to-white border border-blue-200 rounded-lg p-8">
          <h2 className="text-2xl font-bold text-[#102B50] mb-6">
            Frequently Asked Questions
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="font-semibold text-[#102B50] mb-2">
                What is ASSETS FUNDED?
              </h3>
              <p className="text-[#64748B]">
                ASSETS FUNDED provides proprietary trading challenges where traders can prove their skills and get access to funded trading accounts.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-[#102B50] mb-2">
                How do I get started?
              </h3>
              <p className="text-[#64748B]">
                Visit our homepage, select a challenge that suits your trading style, and complete the registration process to begin.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-[#102B50] mb-2">
                Is there a demo account?
              </h3>
              <p className="text-[#64748B]">
                Yes, our challenges use simulated trading environments. You can practice and demonstrate your trading strategy risk-free.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-[#102B50] mb-2">
                How can I contact support?
              </h3>
              <p className="text-[#64748B]">
                You can reach our support team via email at support@assetsfunded.com or use the contact form on this page.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
