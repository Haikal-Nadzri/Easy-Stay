"use client";

import Image from "next/image";
import Reveal from "@/components/reveal";
import Link from "next/link";
import {
  Shield,
  Lock,
  Eye,
  FileText,
  Mail,
  Phone,
  MapPin,
  ChevronRight,
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  Server,
  Cookie,
  Users,
  Globe,
} from "lucide-react";

export default function PrivacyPolicyPage() {
  const lastUpdated = "March 30, 2026";

  return (
    <div className="bg-[#fefaf5] text-gray-900 pb-20">

      {/* HERO SECTION */}
      <section className="relative min-h-[70vh] flex items-center bg-gradient-to-br from-[#1e2a2e] to-[#2a3a3f]">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-[url('/images/pattern-bg.png')] bg-repeat" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center py-20">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur px-4 py-2 rounded-full border border-white/20 mb-8">
            <Shield size={14} className="text-[#e6c981]" />
            <span className="text-white text-xs tracking-widest uppercase font-dmSans">
              Your Privacy Matters
            </span>
          </div>

          <h1 className="text-5xl md:text-7xl text-white tracking-wider mb-6 font-canela">
            Privacy
            <span className="text-[#e6c981]"> Policy</span>
          </h1>

          <p className="text-white/85 max-w-2xl mx-auto leading-relaxed font-dmSans text-lg">
            How we collect, use, and protect your information at Ilham Penarek Homestay.
          </p>

          <div className="mt-6 inline-flex items-center gap-2 text-white/60 text-sm font-dmSans">
            <Calendar size={14} />
            <span>Last Updated: {lastUpdated}</span>
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="max-w-4xl mx-auto px-6 py-16">
        <Reveal direction="up">
          <div className="bg-white rounded-2xl p-8 md:p-10 shadow-sm border border-gray-200">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-[#e6c981]/10 flex items-center justify-center shrink-0">
                <Shield size={20} className="text-[#c09b5a]" />
              </div>
              <div>
                <h2 className="text-2xl font-canela mb-3">Our Commitment to Privacy</h2>
                <p className="text-gray-600 font-dmSans leading-relaxed">
                  At Ilham Penarek Homestay, we are committed to protecting your privacy and ensuring the security 
                  of your personal information. This Privacy Policy explains how we collect, use, disclose, and 
                  safeguard your information when you visit our website, make a reservation, or use our services.
                </p>
                <p className="text-gray-600 font-dmSans leading-relaxed mt-4">
                  By using our website and services, you consent to the data practices described in this policy. 
                  We value your trust and strive to be transparent about our data handling practices.
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* INFORMATION WE COLLECT */}
      <section className="max-w-4xl mx-auto px-6 py-8">
        <Reveal direction="up">
          <div className="border-l-4 border-[#c09b5a] pl-6 mb-8">
            <h2 className="text-3xl font-canela mb-2">Information We Collect</h2>
            <p className="text-gray-500 font-dmSans">We collect information to provide better services to our guests</p>
          </div>
        </Reveal>

        <div className="grid md:grid-cols-2 gap-6">
          <Reveal direction="up" delay={0.1}>
            <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-[#e6c981]/30 transition-all duration-500 h-full">
              <div className="w-10 h-10 rounded-full bg-[#e6c981]/10 flex items-center justify-center mb-4">
                <Users size={18} className="text-[#c09b5a]" />
              </div>
              <h3 className="font-canela text-xl mb-3">Personal Information</h3>
              <ul className="space-y-2 text-gray-600 font-dmSans text-sm">
                <li className="flex items-start gap-2">
                  <CheckCircle size={14} className="text-[#c09b5a] mt-0.5 shrink-0" />
                  <span>Name and contact details (email, phone number)</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle size={14} className="text-[#c09b5a] mt-0.5 shrink-0" />
                  <span>Identification information (passport/ID for registration)</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle size={14} className="text-[#c09b5a] mt-0.5 shrink-0" />
                  <span>Payment information for reservations</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle size={14} className="text-[#c09b5a] mt-0.5 shrink-0" />
                  <span>Special requests or preferences</span>
                </li>
              </ul>
            </div>
          </Reveal>

          <Reveal direction="up" delay={0.2}>
            <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-[#e6c981]/30 transition-all duration-500 h-full">
              <div className="w-10 h-10 rounded-full bg-[#e6c981]/10 flex items-center justify-center mb-4">
                <Server size={18} className="text-[#c09b5a]" />
              </div>
              <h3 className="font-canela text-xl mb-3">Automated Information</h3>
              <ul className="space-y-2 text-gray-600 font-dmSans text-sm">
                <li className="flex items-start gap-2">
                  <CheckCircle size={14} className="text-[#c09b5a] mt-0.5 shrink-0" />
                  <span>IP address and browser type</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle size={14} className="text-[#c09b5a] mt-0.5 shrink-0" />
                  <span>Pages visited and time spent on our website</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle size={14} className="text-[#c09b5a] mt-0.5 shrink-0" />
                  <span>Device information and operating system</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle size={14} className="text-[#c09b5a] mt-0.5 shrink-0" />
                  <span>Cookies and similar tracking technologies</span>
                </li>
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* HOW WE USE YOUR INFORMATION */}
      <section className="max-w-4xl mx-auto px-6 py-12">
        <Reveal direction="up">
          <div className="border-l-4 border-[#c09b5a] pl-6 mb-8">
            <h2 className="text-3xl font-canela mb-2">How We Use Your Information</h2>
            <p className="text-gray-500 font-dmSans">We use your information to enhance your experience with us</p>
          </div>
        </Reveal>

        <div className="bg-white rounded-xl p-8 border border-gray-200">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#e6c981]/10 flex items-center justify-center shrink-0">
                  <CheckCircle size={14} className="text-[#c09b5a]" />
                </div>
                <div>
                  <h4 className="font-canela mb-1">Reservations & Bookings</h4>
                  <p className="text-gray-500 text-sm font-dmSans">Process and confirm your stay reservations</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#e6c981]/10 flex items-center justify-center shrink-0">
                  <CheckCircle size={14} className="text-[#c09b5a]" />
                </div>
                <div>
                  <h4 className="font-canela mb-1">Communication</h4>
                  <p className="text-gray-500 text-sm font-dmSans">Send booking confirmations, updates, and respond to inquiries</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#e6c981]/10 flex items-center justify-center shrink-0">
                  <CheckCircle size={14} className="text-[#c09b5a]" />
                </div>
                <div>
                  <h4 className="font-canela mb-1">Personalization</h4>
                  <p className="text-gray-500 text-sm font-dmSans">Tailor your experience and accommodate special requests</p>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#e6c981]/10 flex items-center justify-center shrink-0">
                  <CheckCircle size={14} className="text-[#c09b5a]" />
                </div>
                <div>
                  <h4 className="font-canela mb-1">Improve Services</h4>
                  <p className="text-gray-500 text-sm font-dmSans">Analyze usage to enhance our website and offerings</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#e6c981]/10 flex items-center justify-center shrink-0">
                  <CheckCircle size={14} className="text-[#c09b5a]" />
                </div>
                <div>
                  <h4 className="font-canela mb-1">Legal Compliance</h4>
                  <p className="text-gray-500 text-sm font-dmSans">Fulfill legal obligations and protect against fraud</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#e6c981]/10 flex items-center justify-center shrink-0">
                  <CheckCircle size={14} className="text-[#c09b5a]" />
                </div>
                <div>
                  <h4 className="font-canela mb-1">Marketing (with consent)</h4>
                  <p className="text-gray-500 text-sm font-dmSans">Send promotional offers and updates you've opted into</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COOKIES & TRACKING */}
      <section className="max-w-4xl mx-auto px-6 py-12">
        <Reveal direction="up">
          <div className="border-l-4 border-[#c09b5a] pl-6 mb-8">
            <h2 className="text-3xl font-canela mb-2">Cookies & Tracking Technologies</h2>
            <p className="text-gray-500 font-dmSans">How we use cookies to enhance your browsing experience</p>
          </div>
        </Reveal>

        <div className="bg-white rounded-xl p-8 border border-gray-200">
          <div className="flex items-start gap-4 mb-6">
            <Cookie size={28} className="text-[#c09b5a] shrink-0" />
            <div>
              <p className="text-gray-600 font-dmSans leading-relaxed">
                We use cookies and similar tracking technologies to improve your experience on our website. 
                Cookies are small text files stored on your device that help us understand how you interact 
                with our site and enable certain functionality.
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4 mt-6">
            <div className="text-center p-3 bg-white rounded-lg border border-gray-200">
              <p className="font-dmSans text-xs text-gray-500">Essential Cookies</p>
              <p className="text-xs text-gray-400 mt-1">Required for website functionality</p>
            </div>
            <div className="text-center p-3 bg-white rounded-lg border border-gray-200">
              <p className="font-dmSans text-xs text-gray-500">Analytics Cookies</p>
              <p className="text-xs text-gray-400 mt-1">Help us improve performance</p>
            </div>
            <div className="text-center p-3 bg-white rounded-lg border border-gray-200">
              <p className="font-dmSans text-xs text-gray-500">Preference Cookies</p>
              <p className="text-xs text-gray-400 mt-1">Remember your settings</p>
            </div>
          </div>

          <p className="text-xs text-gray-400 font-dmSans mt-6 text-center">
            You can manage cookie preferences through your browser settings. Note that disabling cookies may affect website functionality.
          </p>
        </div>
      </section>

      {/* DATA SECURITY */}
      <section className="max-w-4xl mx-auto px-6 py-12">
        <Reveal direction="up">
          <div className="border-l-4 border-[#c09b5a] pl-6 mb-8">
            <h2 className="text-3xl font-canela mb-2">Data Security</h2>
            <p className="text-gray-500 font-dmSans">How we protect your information</p>
          </div>
        </Reveal>

        <div className="bg-white rounded-xl p-8 border border-gray-200">
          <div className="flex items-start gap-4 mb-6">
            <Lock size={28} className="text-[#c09b5a] shrink-0" />
            <div>
              <p className="text-gray-600 font-dmSans leading-relaxed">
                We implement appropriate technical and organizational measures to protect your personal information 
                against unauthorized access, alteration, disclosure, or destruction. These measures include:
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4 mt-4">
            <div className="flex items-center gap-3 p-3 bg-[#fefaf5] rounded-lg">
              <Shield size={16} className="text-[#c09b5a]" />
              <span className="text-sm text-gray-600 font-dmSans">Secure SSL encryption</span>
            </div>
            <div className="flex items-center gap-3 p-3 bg-[#fefaf5] rounded-lg">
              <Shield size={16} className="text-[#c09b5a]" />
              <span className="text-sm text-gray-600 font-dmSans">Regular security audits</span>
            </div>
            <div className="flex items-center gap-3 p-3 bg-[#fefaf5] rounded-lg">
              <Shield size={16} className="text-[#c09b5a]" />
              <span className="text-sm text-gray-600 font-dmSans">Access controls and authentication</span>
            </div>
            <div className="flex items-center gap-3 p-3 bg-[#fefaf5] rounded-lg">
              <Shield size={16} className="text-[#c09b5a]" />
              <span className="text-sm text-gray-600 font-dmSans">Secure data storage practices</span>
            </div>
          </div>

          <div className="mt-6 p-4 bg-amber-50/50 rounded-lg border border-amber-100">
            <div className="flex items-start gap-3">
              <AlertCircle size={18} className="text-amber-600 shrink-0 mt-0.5" />
              <p className="text-xs text-amber-700 font-dmSans">
                While we strive to protect your information, no method of transmission over the internet or 
                electronic storage is 100% secure. We cannot guarantee absolute security but continuously work 
                to improve our protective measures.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* YOUR RIGHTS */}
      <section className="max-w-4xl mx-auto px-6 py-12">
        <Reveal direction="up">
          <div className="border-l-4 border-[#c09b5a] pl-6 mb-8">
            <h2 className="text-3xl font-canela mb-2">Your Rights</h2>
            <p className="text-gray-500 font-dmSans">Control over your personal information</p>
          </div>
        </Reveal>

        <div className="bg-white rounded-xl p-8 border border-gray-200">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Eye size={16} className="text-[#c09b5a] mt-0.5" />
                <span className="text-gray-600 font-dmSans text-sm">Access your personal data</span>
              </div>
              <div className="flex items-start gap-3">
                <FileText size={16} className="text-[#c09b5a] mt-0.5" />
                <span className="text-gray-600 font-dmSans text-sm">Request corrections to your information</span>
              </div>
              <div className="flex items-start gap-3">
                <Trash2 size={16} className="text-[#c09b5a] mt-0.5" />
                <span className="text-gray-600 font-dmSans text-sm">Request deletion of your data</span>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Globe size={16} className="text-[#c09b5a] mt-0.5" />
                <span className="text-gray-600 font-dmSans text-sm">Object to data processing</span>
              </div>
              <div className="flex items-start gap-3">
                <Download size={16} className="text-[#c09b5a] mt-0.5" />
                <span className="text-gray-600 font-dmSans text-sm">Data portability</span>
              </div>
              <div className="flex items-start gap-3">
                <Mail size={16} className="text-[#c09b5a] mt-0.5" />
                <span className="text-gray-600 font-dmSans text-sm">Withdraw consent at any time</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-500 font-dmSans">
              To exercise any of these rights, please contact us at <a href="mailto:ilhampenarek@gmail.com" className="text-[#c09b5a] hover:underline">ilhampenarek@gmail.com</a>.
              We will respond to your request within 30 days.
            </p>
          </div>
        </div>
      </section>

      {/* THIRD-PARTY SERVICES */}
      <section className="max-w-4xl mx-auto px-6 py-12">
        <Reveal direction="up">
          <div className="border-l-4 border-[#c09b5a] pl-6 mb-8">
            <h2 className="text-3xl font-canela mb-2">Third-Party Services</h2>
            <p className="text-gray-500 font-dmSans">Services we use to enhance your experience</p>
          </div>
        </Reveal>

        <div className="bg-white rounded-xl p-8 border border-gray-200">
          <p className="text-gray-600 font-dmSans leading-relaxed mb-4">
            We may share your information with trusted third-party service providers who assist us in operating 
            our website, conducting our business, or serving our guests. These include:
          </p>
          <ul className="space-y-2 text-gray-600 font-dmSans text-sm mb-4">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#c09b5a] mt-1.5" />
              <span>Payment processors for secure transactions</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#c09b5a] mt-1.5" />
              <span>Booking management systems</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#c09b5a] mt-1.5" />
              <span>Analytics providers (Google Analytics)</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#c09b5a] mt-1.5" />
              <span>Communication tools for guest correspondence</span>
            </li>
          </ul>
          <p className="text-xs text-gray-400 font-dmSans">
            These third parties have access to your information only to perform specific tasks and are obligated 
            to protect your information.
          </p>
        </div>
      </section>

      {/* CHILDREN'S PRIVACY */}
      <section className="max-w-4xl mx-auto px-6 py-12">
        <Reveal direction="up">
          <div className="border-l-4 border-[#c09b5a] pl-6 mb-8">
            <h2 className="text-3xl font-canela mb-2">Children's Privacy</h2>
            <p className="text-gray-500 font-dmSans">Our commitment to protecting young guests</p>
          </div>
        </Reveal>

        <div className="bg-white rounded-xl p-8 border border-gray-200">
          <p className="text-gray-600 font-dmSans leading-relaxed">
            Our services are directed to individuals who are at least 18 years old. We do not knowingly collect 
            personal information from children under 13. If you believe we have inadvertently collected information 
            from a child under 13, please contact us immediately so we can take appropriate action.
          </p>
        </div>
      </section>

      {/* CHANGES TO THIS POLICY */}
      <section className="max-w-4xl mx-auto px-6 py-12">
        <Reveal direction="up">
          <div className="border-l-4 border-[#c09b5a] pl-6 mb-8">
            <h2 className="text-3xl font-canela mb-2">Changes to This Policy</h2>
            <p className="text-gray-500 font-dmSans">Updates to our privacy practices</p>
          </div>
        </Reveal>

        <div className="bg-white rounded-xl p-8 border border-gray-200">
          <p className="text-gray-600 font-dmSans leading-relaxed">
            We may update this Privacy Policy from time to time to reflect changes in our practices or for other 
            operational, legal, or regulatory reasons. We will notify you of any material changes by posting the 
            new policy on this page with an updated "Last Updated" date.
          </p>
          <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
            <Clock size={14} />
            <span>Last Updated: {lastUpdated}</span>
          </div>
        </div>
      </section>

    </div>
  );
}

// Missing imports - add these to your imports
const Trash2 = ({ size, className }: { size?: number; className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size || 24} height={size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M3 6h18" />
    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
  </svg>
);

const Download = ({ size, className }: { size?: number; className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size || 24} height={size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);