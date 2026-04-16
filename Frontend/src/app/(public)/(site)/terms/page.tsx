"use client";

import Reveal from "@/components/reveal";
import Link from "next/link";
import {
  FileText,
  CheckCircle,
  Clock,
  Calendar,
  CreditCard,
  Home,
  Users,
  AlertCircle,
  Shield,
  XCircle,
  RefreshCw,
  MessageCircle,
  Mail,
  Phone,
  MapPin,
  ChevronRight,
  Scale,
  Ban,
  DollarSign,
  ClipboardList,
  ShieldCheck,
} from "lucide-react";

export default function TermsPage() {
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
            <FileText size={14} className="text-[#e6c981]" />
            <span className="text-white text-xs tracking-widest uppercase font-dmSans">
              Legal Information
            </span>
          </div>

          <h1 className="text-5xl md:text-6xl text-white tracking-wider mb-6 font-canela leading-[1.2]">
            Terms &
            <span className="text-[#e6c981]"> Conditions</span>
          </h1>

          <p className="text-white/85 max-w-2xl mx-auto leading-relaxed font-dmSans text-lg">
            Please read these terms carefully before booking your stay at Ilham Penarek Homestay.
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
                <Scale size={20} className="text-[#c09b5a]" />
              </div>
              <div>
                <h2 className="text-2xl font-canela mb-3">Acceptance of Terms</h2>
                <p className="text-gray-600 font-dmSans leading-relaxed">
                  By accessing or using the Ilham Penarek Homestay website, making a reservation, or staying at our property, 
                  you agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, 
                  please do not use our services or make a reservation.
                </p>
                <p className="text-gray-600 font-dmSans leading-relaxed mt-4">
                  These terms apply to all guests, visitors, and users of our services. We reserve the right to update 
                  or modify these terms at any time without prior notice. Continued use of our services constitutes 
                  acceptance of any changes.
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* BOOKINGS & RESERVATIONS */}
      <section className="max-w-4xl mx-auto px-6 py-12">
        <Reveal direction="up">
          <div className="border-l-4 border-[#c09b5a] pl-6 mb-8">
            <h2 className="text-3xl font-canela mb-2">Bookings & Reservations</h2>
            <p className="text-gray-500 font-dmSans">How to secure your stay</p>
          </div>
        </Reveal>

        <div className="space-y-6">
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-start gap-3">
              <CheckCircle size={18} className="text-[#c09b5a] mt-0.5 shrink-0" />
              <div>
                <h3 className="font-canela text-lg mb-2">Confirmation</h3>
                <p className="text-gray-600 font-dmSans text-sm leading-relaxed">
                  All reservations are confirmed upon receipt of a deposit or full payment, depending on the booking 
                  policy at the time of reservation. A confirmation email will be sent with your booking details. 
                  Please review this information carefully and contact us immediately if any corrections are needed.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-start gap-3">
              <Users size={18} className="text-[#c09b5a] mt-0.5 shrink-0" />
              <div>
                <h3 className="font-canela text-lg mb-2">Occupancy Limits</h3>
                <p className="text-gray-600 font-dmSans text-sm leading-relaxed">
                  Each unit has a maximum occupancy as specified in the package details. Exceeding the maximum occupancy 
                  is not permitted for safety and comfort reasons. Additional guests beyond the specified limit may be 
                  subject to extra charges or denial of access.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-start gap-3">
              <CreditCard size={18} className="text-[#c09b5a] mt-0.5 shrink-0" />
              <div>
                <h3 className="font-canela text-lg mb-2">Payment Terms</h3>
                <p className="text-gray-600 font-dmSans text-sm leading-relaxed">
                  A deposit or full payment may be required to secure your reservation. Accepted payment methods include 
                  bank transfer, credit card, and online payment platforms. All payments are processed securely and 
                  receipts will be provided upon confirmation.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CANCELLATION POLICY */}
      <section className="max-w-4xl mx-auto px-6 py-12">
        <Reveal direction="up">
          <div className="border-l-4 border-[#c09b5a] pl-6 mb-8">
            <h2 className="text-3xl font-canela mb-2">Cancellation Policy</h2>
            <p className="text-gray-500 font-dmSans">Understanding our cancellation terms</p>
          </div>
        </Reveal>

        <div className="grid md:grid-cols-2 gap-6">
          
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-center gap-2 mb-4">
              <Clock size={18} className="text-[#c09b5a]" />
              <h3 className="font-canela text-lg">Standard Cancellation</h3>
            </div>

              <ul className="space-y-3 text-gray-600 font-dmSans text-sm">

                {/* Full refund */}
                <li className="flex items-start gap-2">
                  <CheckCircle size={14} className="text-green-500 mt-0.5 shrink-0" />
                  <span>
                    Full refund within 24 hours of booking <br />(only if check-in is more than 14 days away)
                  </span>
                </li>

                {/* 50% refund */}
                <li className="flex items-start gap-2">
                  <AlertCircle size={14} className="text-amber-500 mt-0.5 shrink-0" />
                  <span>
                    50% refund if cancelled 14 days or more before check-in (after 24-hour window)
                  </span>
                </li>

                {/* No refund */}
                <li className="flex items-start gap-2">
                  <XCircle size={14} className="text-red-500 mt-0.5 shrink-0" />
                  <span>
                    No refund within 14 days of check-in or for same-day cancellations
                  </span>
                </li>

                {/* Security deposit */}
                <li className="flex items-start gap-2">
                  <ShieldCheck size={14} className="text-blue-500 mt-0.5 shrink-0" />
                  <span>
                    Security deposit is always fully refundable
                  </span>
                </li>

                {/* No show */}
                <li className="flex items-start gap-2">
                  <Ban size={14} className="text-gray-400 mt-0.5 shrink-0" />
                  <span>
                    No-shows: Full booking amount charged
                  </span>
                </li>

              </ul>

          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-center gap-2 mb-4">
              <RefreshCw size={18} className="text-[#c09b5a]" />
              <h3 className="font-canela text-lg">Modifications</h3>
            </div>
            <ul className="space-y-3 text-gray-600 font-dmSans text-sm">
              <li className="flex items-start gap-2">
                <CheckCircle size={14} className="text-green-500 mt-0.5 shrink-0" />
                <span>Date changes permitted up to 14 days before arrival</span>
              </li>
              <li className="flex items-start gap-2">
                <AlertCircle size={14} className="text-amber-500 mt-0.5 shrink-0" />
                <span>Subject to availability and rate changes</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle size={14} className="text-green-500 mt-0.5 shrink-0" />
                <span>One complimentary modification per booking</span>
              </li>
              <li className="flex items-start gap-2">
                <AlertCircle size={14} className="text-amber-500 mt-0.5 shrink-0" />
                <span>Additional modifications may incur administrative fees</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Cancellation Policy Note *
        <div className="mt-6 p-4 bg-amber-50/50 rounded-lg border border-amber-100">
          <div className="flex items-start gap-3">
            <AlertCircle size={18} className="text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-700 font-dmSans">
              Cancellation policies may vary for peak seasons, holidays, or special packages. Please refer to your 
              booking confirmation for specific terms applicable to your reservation.
            </p>
          </div>
        </div>
        */}

      </section>

      {/* CHECK-IN & CHECK-OUT */}
      <section className="max-w-4xl mx-auto px-6 py-12">
        <Reveal direction="up">
          <div className="border-l-4 border-[#c09b5a] pl-6 mb-8">
            <h2 className="text-3xl font-canela mb-2">Check-in & Check-out</h2>
            <p className="text-gray-500 font-dmSans">Important timing and procedures</p>
          </div>
        </Reveal>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-center gap-2 mb-4">
              <Clock size={18} className="text-[#c09b5a]" />
              <h3 className="font-canela text-lg">Check-in</h3>
            </div>
            <ul className="space-y-2 text-gray-600 font-dmSans text-sm">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#c09b5a] mt-1.5" />
                <span>Time: 2:00 PM onwards</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#c09b5a] mt-1.5" />
                <span>Valid identification required for all guests</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#c09b5a] mt-1.5" />
                <span>Late check-in (after 8:00 PM) must be arranged in advance</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#c09b5a] mt-1.5" />
                <span>Security deposit may be required upon arrival</span>
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-center gap-2 mb-4">
              <Clock size={18} className="text-[#c09b5a]" />
              <h3 className="font-canela text-lg">Check-out</h3>
            </div>
            <ul className="space-y-2 text-gray-600 font-dmSans text-sm">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#c09b5a] mt-1.5" />
                <span>Time: 12:00 PM</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#c09b5a] mt-1.5" />
                <span>Late check-out subject to availability</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#c09b5a] mt-1.5" />
                <span>Late check-out fees: RM 50 per hour (up to 3 hours)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#c09b5a] mt-1.5" />
                <span>Check-out after 3:00 PM charged as full night</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* PROPERTY RULES */}
      <section className="max-w-4xl mx-auto px-6 py-12">
        <Reveal direction="up">
          <div className="border-l-4 border-[#c09b5a] pl-6 mb-8">
            <h2 className="text-3xl font-canela mb-2">Property Rules</h2>
            <p className="text-gray-500 font-dmSans">Ensuring a comfortable stay for everyone</p>
          </div>
        </Reveal>

        <div className="bg-white rounded-xl p-8 border border-gray-200">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Ban size={16} className="text-[#c09b5a] mt-0.5" />
                <span className="text-gray-600 font-dmSans text-sm">No smoking inside the units</span>
              </div>
              <div className="flex items-start gap-3">
                <Ban size={16} className="text-[#c09b5a] mt-0.5" />
                <span className="text-gray-600 font-dmSans text-sm">Pets are not permitted</span>
              </div>
              <div className="flex items-start gap-3">
                <Ban size={16} className="text-[#c09b5a] mt-0.5" />
                <span className="text-gray-600 font-dmSans text-sm">Quiet hours: 10:00 PM to 7:00 AM</span>
              </div>
              <div className="flex items-start gap-3">
                <Ban size={16} className="text-[#c09b5a] mt-0.5" />
                <span className="text-gray-600 font-dmSans text-sm">No outside visitors after 9:00 PM</span>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Ban size={16} className="text-[#c09b5a] mt-0.5" />
                <span className="text-gray-600 font-dmSans text-sm">No cooking in Standard units</span>
              </div>
              <div className="flex items-start gap-3">
                <Ban size={16} className="text-[#c09b5a] mt-0.5" />
                <span className="text-gray-600 font-dmSans text-sm">Respect parking spaces allocated</span>
              </div>
              <div className="flex items-start gap-3">
                <Ban size={16} className="text-[#c09b5a] mt-0.5" />
                <span className="text-gray-600 font-dmSans text-sm">Proper disposal of rubbish required</span>
              </div>
              <div className="flex items-start gap-3">
                <Ban size={16} className="text-[#c09b5a] mt-0.5" />
                <span className="text-gray-600 font-dmSans text-sm">No illegal activities on premises</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-500 font-dmSans">
              Ilham Penarek Homestay reserves the right to refuse service or remove any guest or visitor who violates 
              these rules without refund. Additional cleaning fees may apply for damages or excessive cleaning required.
            </p>
          </div>
        </div>
      </section>

      {/* DAMAGES & LIABILITY */}
      <section className="max-w-4xl mx-auto px-6 py-12">
        <Reveal direction="up">
          <div className="border-l-4 border-[#c09b5a] pl-6 mb-8">
            <h2 className="text-3xl font-canela mb-2">Damages & Liability</h2>
            <p className="text-gray-500 font-dmSans">Your responsibility during stay</p>
          </div>
        </Reveal>

        <div className="bg-white rounded-xl p-8 border border-gray-200">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <AlertCircle size={18} className="text-[#c09b5a] mt-0.5 shrink-0" />
              <p className="text-gray-600 font-dmSans text-sm leading-relaxed">
                Guests are responsible for any damage, loss, or theft that occurs during their stay. The cost of repair 
                or replacement will be charged to the guest. A security deposit may be required upon check-in and will 
                be refunded within 7-14 business days after check-out, subject to inspection.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <Shield size={18} className="text-[#c09b5a] mt-0.5 shrink-0" />
              <p className="text-gray-600 font-dmSans text-sm leading-relaxed">
                Ilham Penarek Homestay is not liable for any personal injury, loss, or damage to personal property 
                during your stay, except where required by law. Guests are advised to secure travel insurance for 
                their protection.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <ClipboardList size={18} className="text-[#c09b5a] mt-0.5 shrink-0" />
              <p className="text-gray-600 font-dmSans text-sm leading-relaxed">
                A pre-arrival inventory may be provided. Any discrepancies or pre-existing damage must be reported 
                within 2 hours of check-in to avoid liability.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FORCE MAJEURE */}
      <section className="max-w-4xl mx-auto px-6 py-12">
        <Reveal direction="up">
          <div className="border-l-4 border-[#c09b5a] pl-6 mb-8">
            <h2 className="text-3xl font-canela mb-2">Force Majeure</h2>
            <p className="text-gray-500 font-dmSans">Unforeseeable circumstances</p>
          </div>
        </Reveal>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <p className="text-gray-600 font-dmSans text-sm leading-relaxed">
            Ilham Penarek Homestay shall not be liable for any failure to perform its obligations due to circumstances 
            beyond reasonable control, including but not limited to natural disasters, extreme weather conditions, 
            government restrictions, strikes, or other unforeseen events. In such cases, we will work with guests to 
            reschedule or provide refunds as applicable.
          </p>
        </div>
      </section>

      {/* PRIVACY & DATA */}
      <section className="max-w-4xl mx-auto px-6 py-12">
        <Reveal direction="up">
          <div className="border-l-4 border-[#c09b5a] pl-6 mb-8">
            <h2 className="text-3xl font-canela mb-2">Privacy & Data Protection</h2>
            <p className="text-gray-500 font-dmSans">How we handle your information</p>
          </div>
        </Reveal>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <p className="text-gray-600 font-dmSans text-sm leading-relaxed">
            By using our services, you consent to the collection and use of your personal information as described 
            in our <Link href="/privacy" className="text-[#c09b5a] hover:underline">Privacy Policy</Link>. 
            We are committed to protecting your privacy and handling your information responsibly.
          </p>
          <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
            <Mail size={14} />
            <span>For privacy-related inquiries, contact us at ilhampenarek@gmail.com</span>
          </div>
        </div>
      </section>

      {/* GOVERNING LAW */}
      <section className="max-w-4xl mx-auto px-6 py-12">
        <Reveal direction="up">
          <div className="border-l-4 border-[#c09b5a] pl-6 mb-8">
            <h2 className="text-3xl font-canela mb-2">Governing Law</h2>
            <p className="text-gray-500 font-dmSans">Legal jurisdiction</p>
          </div>
        </Reveal>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <p className="text-gray-600 font-dmSans text-sm leading-relaxed">
            These Terms and Conditions shall be governed by and construed in accordance with the laws of Malaysia. 
            Any disputes arising from these terms or your stay shall be subject to the exclusive jurisdiction of the 
            courts of Kuala Terengganu, Terengganu, Malaysia.
          </p>
        </div>
      </section>

    </div>
  );
}