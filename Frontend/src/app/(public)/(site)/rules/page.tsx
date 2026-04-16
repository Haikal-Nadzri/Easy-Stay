"use client";

import Reveal from "@/components/reveal";
import Link from "next/link";
import {
  Home,
  Clock,
  Moon,
  Ban,
  Volume2,
  Users,
  CookingPot,
  Trash2,
  Car,
  Wifi,
  Shield,
  AlertCircle,
  CheckCircle,
  Heart,
  Coffee,
  Music,
  Camera,
  Smile,
  MessageCircle,
  Mail,
  Phone,
  MapPin,
  ChevronRight,
  Leaf,
  Flame,
  Droplets,
  DoorOpen,
} from "lucide-react";

export default function HouseRulesPage() {
  const lastUpdated = "March 30, 2026";

  const rules = {
    checkInOut: {
      title: "Check-in & Check-out",
      icon: Clock,
      rules: [
        "Check-in: 3:00 PM onwards",
        "Check-out: 12:00 PM",
        "Early check-in subject to availability (notify in advance)",
        "Late check-out: RM 50 per hour (until 3:00 PM)",
        "Check-out after 3:00 PM charged as full night",
      ],
    },
    quietHours: {
      title: "Quiet Hours",
      icon: Moon,
      rules: [
        "Quiet hours: 10:00 PM to 7:00 AM",
        "Please respect neighbors and other guests",
        "Keep noise levels to a minimum during this time",
        "Outdoor activities and gatherings not permitted after 10:00 PM",
      ],
    },
    smoking: {
      title: "Smoking Policy",
      icon: Ban,
      rules: [
        "No smoking inside any unit",
        "Designated smoking area available outdoors",
        "Smoking inside will incur a RM 200 cleaning fee",
        "Please dispose of cigarette butts properly",
      ],
    },
    pets: {
      title: "Pets",
      icon: Heart,
      rules: [
        "No pets allowed on the property",
        "Service animals permitted with prior notice",
        "Please inform us at time of booking if service animal is required",
      ],
    },
    visitors: {
      title: "Visitors",
      icon: Users,
      rules: [
        "Registered guests only after 9:00 PM",
        "Day visitors must register with host",
        "No overnight visitors without prior approval",
        "Visitors are responsible for their behavior",
      ],
    },
    cooking: {
      title: "Kitchen & Cooking",
      icon: CookingPot,
      rules: [
        "Cooking permitted only in Premium and Executive units",
        "Standard units: kettle and basic amenities only",
        "Please clean kitchen after use",
        "Proper ventilation required while cooking",
        "No deep frying or excessive oil cooking",
      ],
    },
    cleanliness: {
      title: "Cleanliness",
      icon: Trash2,
      rules: [
        "Please remove shoes before entering units",
        "Dispose of rubbish in designated bins",
        "Excessive cleaning may incur additional fees",
        "Please wash dishes before check-out",
        "Report any spills or damages immediately",
      ],
    },
    parking: {
      title: "Parking",
      icon: Car,
      rules: [
        "Complimentary parking available on-site",
        "One vehicle per unit (additional vehicles subject to availability)",
        "Park only in designated spaces",
        "Not responsible for any damage or loss",
      ],
    },
    wifi: {
      title: "WiFi Usage",
      icon: Wifi,
      rules: [
        "Free high-speed WiFi available throughout property",
        "Please refrain from illegal downloads or streaming",
        "Network password provided upon check-in",
        "Report connectivity issues to host",
      ],
    },
    safety: {
      title: "Safety & Security",
      icon: Shield,
      rules: [
        "Lock doors and windows when leaving",
        "Do not leave valuables unattended",
        "Emergency exits are clearly marked",
        "Fire extinguishers available at designated locations",
        "Report suspicious activity immediately",
      ],
    },
  };

  const prohibitedItems = [
    "Illegal drugs or substances",
    "Weapons or firearms",
    "Fireworks or explosives",
    "Portable cooking equipment (grills, etc.)",
    "Large sound systems",
    "Commercial equipment",
  ];

  const additionalRules = [
    "Respect the property and its furnishings",
    "Please conserve water and electricity",
    "Separate recycling bins available",
    "Inform host of any maintenance issues promptly",
    "Be considerate of your neighbors",
    "Children must be supervised at all times",
    "No commercial photography without permission",
  ];

  return (
    <div className="bg-[#fefaf5] text-gray-900 pb-20">

      {/* HERO SECTION */}
      <section className="relative min-h-[70vh] flex items-center bg-gradient-to-br from-[#1e2a2e] to-[#2a3a3f]">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-[url('/images/pattern-bg.png')] bg-repeat" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center py-20">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur px-4 py-2 rounded-full border border-white/20 mb-8">
            <Home size={14} className="text-[#e6c981]" />
            <span className="text-white text-xs tracking-widest uppercase font-dmSans">
              For a Pleasant Stay
            </span>
          </div>

          <h1 className="text-5xl md:text-6xl text-white tracking-wider mb-6 font-canela leading-[1.2]">
            House
            <span className="text-[#e6c981]"> Rules</span>
          </h1>

          <p className="text-white/85 max-w-2xl mx-auto leading-relaxed font-dmSans text-lg">
            To ensure a comfortable and enjoyable stay for all guests, please familiarize yourself with our house rules.
          </p>

          <div className="mt-6 inline-flex items-center gap-2 text-white/60 text-sm font-dmSans">
            <Clock size={14} />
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
                <Smile size={20} className="text-[#c09b5a]" />
              </div>
              <div>
                <h2 className="text-2xl font-canela mb-3">Welcome to Ilham Penarek Homestay</h2>
                <p className="text-gray-600 font-dmSans leading-relaxed">
                  Our house rules are designed to create a peaceful, safe, and enjoyable environment for everyone. 
                  By staying with us, you agree to follow these rules. Thank you for your cooperation and understanding.
                </p>
                <p className="text-gray-600 font-dmSans leading-relaxed mt-4">
                  We want you to feel at home while respecting the comfort of other guests and our neighbors. 
                  If you have any questions or need assistance, please don't hesitate to reach out to your host.
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* RULES GRID */}
      <section className="max-w-4xl mx-auto px-6 py-12">
        <div className="grid md:grid-cols-2 gap-6">
          {Object.values(rules).map((rule, index) => {
            const Icon = rule.icon;
            return (
              <Reveal key={rule.title} direction="up" delay={index * 0.05}>
                <div className="bg-white rounded-xl p-6 border border-gray-200 hover:border-[#e6c981]/30 hover:shadow-md transition-all duration-500 h-full">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-[#e6c981]/10 flex items-center justify-center">
                      <Icon size={18} className="text-[#c09b5a]" />
                    </div>
                    <h3 className="font-canela text-xl">{rule.title}</h3>
                  </div>
                  <ul className="space-y-2">
                    {rule.rules.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm text-gray-600 font-dmSans">
                        <CheckCircle size={14} className="text-[#c09b5a] mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* PROHIBITED ITEMS */}
      <section className="max-w-4xl mx-auto px-6 py-12">
        <Reveal direction="up">
          <div className="border-l-4 border-[#c09b5a] pl-6 mb-8">
            <h2 className="text-3xl font-canela mb-2">Prohibited Items</h2>
            <p className="text-gray-500 font-dmSans">Please do not bring these items onto the property</p>
          </div>
        </Reveal>

        <div className="bg-white rounded-xl p-8 border border-gray-200">
          <div className="grid md:grid-cols-2 gap-4">
            {prohibitedItems.map((item) => (
              <div key={item} className="flex items-center gap-3 p-3 bg-[#fefaf5] rounded-lg">
                <Ban size={16} className="text-red-400 shrink-0" />
                <span className="text-sm text-gray-600 font-dmSans">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ADDITIONAL GUIDELINES */}
      <section className="max-w-4xl mx-auto px-6 py-12">
        <Reveal direction="up">
          <div className="border-l-4 border-[#c09b5a] pl-6 mb-8">
            <h2 className="text-3xl font-canela mb-2">Additional Guidelines</h2>
            <p className="text-gray-500 font-dmSans">Help us keep the homestay wonderful for everyone</p>
          </div>
        </Reveal>

        <div className="bg-white rounded-xl p-8 border border-gray-200">
          <div className="grid md:grid-cols-2 gap-4">
            {additionalRules.map((rule) => (
              <div key={rule} className="flex items-start gap-3">
                <Leaf size={16} className="text-[#c09b5a] mt-0.5 shrink-0" />
                <span className="text-sm text-gray-600 font-dmSans">{rule}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VIOLATION POLICY */}
      <section className="max-w-4xl mx-auto px-6 py-12">
        <Reveal direction="up">
          <div className="border-l-4 border-[#c09b5a] pl-6 mb-8">
            <h2 className="text-3xl font-canela mb-2">Violation Policy</h2>
            <p className="text-gray-500 font-dmSans">Consequences of breaking house rules</p>
          </div>
        </Reveal>

        <div className="bg-white rounded-xl p-8 border border-gray-200">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <AlertCircle size={18} className="text-amber-500 mt-0.5 shrink-0" />
              <div>
                <h3 className="font-canela text-lg mb-1">First Warning</h3>
                <p className="text-gray-600 font-dmSans text-sm">
                  Minor violations will result in a friendly reminder from your host.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <AlertCircle size={18} className="text-orange-500 mt-0.5 shrink-0" />
              <div>
                <h3 className="font-canela text-lg mb-1">Additional Fees</h3>
                <p className="text-gray-600 font-dmSans text-sm">
                  Violations such as smoking indoors, excessive noise, or unauthorized guests may incur additional fees.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <AlertCircle size={18} className="text-red-500 mt-0.5 shrink-0" />
              <div>
                <h3 className="font-canela text-lg mb-1">Immediate Eviction</h3>
                <p className="text-gray-600 font-dmSans text-sm">
                  Serious violations including illegal activities, damage to property, or repeated disruptions may result 
                  in immediate eviction without refund.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-amber-50/50 rounded-lg border border-amber-100">
            <div className="flex items-start gap-3">
              <Heart size={18} className="text-amber-600 shrink-0 mt-0.5" />
              <p className="text-xs text-amber-700 font-dmSans">
                Our goal is to ensure a comfortable stay for everyone. We kindly ask for your cooperation in following 
                these rules. If you have any concerns, please communicate with your host—we're here to help!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* EMERGENCY CONTACTS */}
      <section className="max-w-4xl mx-auto px-6 py-12">
        <Reveal direction="up">
          <div className="border-l-4 border-[#c09b5a] pl-6 mb-8">
            <h2 className="text-3xl font-canela mb-2">Emergency Contacts</h2>
            <p className="text-gray-500 font-dmSans">Who to contact in case of emergency</p>
          </div>
        </Reveal>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <h3 className="font-canela text-lg mb-3">Host Contact</h3>
            <div className="space-y-2 text-gray-600 font-dmSans text-sm">
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-[#c09b5a]" />
                <a href="tel:+60138406882" className="hover:text-[#c09b5a] transition">013 - 840 - 6882</a>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={14} className="text-[#c09b5a]" />
                <a href="mailto:ilhampenarek@gmail.com" className="hover:text-[#c09b5a] transition">ilhampenarek@gmail.com</a>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <h3 className="font-canela text-lg mb-3">Emergency Services</h3>
            <div className="space-y-2 text-gray-600 font-dmSans text-sm">
              <div className="flex items-center gap-2">
                <AlertCircle size={14} className="text-red-500" />
                <span>Police / Ambulance / Fire: 999</span>
              </div>
              <div className="flex items-center gap-2">
                <AlertCircle size={14} className="text-red-500" />
                <span>Nearest Hospital: 09-621 2121</span>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}