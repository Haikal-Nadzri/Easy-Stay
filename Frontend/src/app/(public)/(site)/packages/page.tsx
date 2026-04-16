"use client";

import Image from "next/image";
import Reveal from "@/components/reveal";
import { useState } from "react";
import { SectionDivider } from "@/components/sectionSeparator";
import {
  Waves,
  Ship,
  Fish,
  Camera,
  MapPin,
  Clock,
  Users,
  Home,
  Star,
  Compass,
  Anchor,
  Shield,
  Coffee,
  ChevronRight,
  Sparkles,
  Mail,
  Phone,
  MessageCircle,
  Music,
} from "lucide-react";

import { 
  InstagramIcon, FacebookIcon, TikTokIcon, 
} from "@/components/icons";

const packages = [
  {
    name: "Standard",
    accommodation: "1 Unit Cabin",
    duration: "3 Days 2 Nights",
    maxPax: 3,
    description: "Perfect for couples or small families seeking a cozy retreat. Enjoy a private cabin with essential comforts and a peaceful atmosphere.",
    icon: Home,
    color: "from-blue-50 to-cyan-50",
    image: "/images/packages/standard-cabin.jpg",
  },
  {
    name: "Premium",
    accommodation: "1 Room House",
    duration: "3 Days 2 Nights",
    maxPax: 4,
    description: "Ideal for small groups of friends or family. Spacious private room with enhanced amenities and personalized service.",
    icon: Star,
    color: "from-amber-50 to-orange-50",
    image: "/images/packages/premium-house.jpg",
  },
  {
    name: "Executive",
    accommodation: "2 Room House",
    duration: "3 Days 2 Nights",
    maxPax: 6,
    description: "Designed for larger groups seeking exclusive comfort. Full house unit with premium amenities and VIP treatment throughout your stay.",
    icon: Users,
    color: "from-emerald-50 to-teal-50",
    image: "/images/packages/executive-house.jpg",
  },
];

const checkpoints = [
  { 
    name: "Little Maldives", 
    description: "A shallow lagoon with crystal-clear turquoise waters and powdery white sand, perfect for relaxing swims and stunning photo moments", 
    image: "/images/packages/little-maldives.jpg",
    highlight: "Most photogenic spot"
  },
  { 
    name: "Nemo Point", 
    description: "A vibrant reef area where clownfish live among sea anemones, offering an easy and memorable close-up marine life experience", 
    image: "/images/packages/nemo-point.jpg",
    highlight: "Anemone fish sanctuary"
  },
  { 
    name: "Turtle Point", 
    description: "A known feeding ground where sea turtles are often seen gliding gracefully through the water or grazing on seagrass", 
    image: "/images/packages/turtle-point.jpg",
    highlight: "Turtle feeding experience"
  },
  { 
    name: "Teluk Dalam", 
    description: "A peaceful, sheltered bay with calm turquoise waters and good visibility, ideal for leisurely swims and relaxed snorkeling", 
    image: "/images/packages/teluk-dalam.jpg",
    highlight: "Perfect for swimming"
  },
  { 
    name: "Water Confident", 
    description: "A beginner-friendly area with shallow depth, gentle conditions, and minimal waves, perfect for first-time snorkellers to build confidence", 
    image: "/images/packages/water-confident.jpg",
    highlight: "Shallow & safe waters"
  },
  { 
    name: "Pasir Akar", 
    description: "A rich coral garden filled with colorful reef formations and diverse marine life, offering a more immersive snorkeling experience", 
    image: "/images/packages/pasir-akar.jpg",
    highlight: "Coral diversity hotspot"
  },
  { 
    name: "Coral Bertingkat", 
    description: "A unique multi-layered reef with varying depths and dense marine biodiversity, best suited for confident snorkellers seeking exploration", 
    image: "/images/packages/coral-bertingkat.jpg",
    highlight: "Advanced snorkelling site"
  },
];

const inclusions = [
  { icon: Coffee, label: "Lunch Pack" },
  { icon: Shield, label: "Snorkelling Equipment" },
  { icon: MapPin, label: "7 Stunning Checkpoints" },
  { icon: Camera, label: "Tour Guide & Photographer" },
  { icon: Fish, label: "Food for Fish & Turtle Feeding" },
  { icon: Anchor, label: "Free Lifejacket & Snorkelling" },
];

export default function PackagesPage() {
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    setIsSubmitted(true);
    setEmail("");
    setIsLoading(false);
    setTimeout(() => setIsSubmitted(false), 4000);
  };

  return (
    <div className="bg-[#fefaf5] text-gray-900">

      {/* HERO SECTION */}
      <section className="relative min-h-screen flex items-center">
        <Image
          src="/images/packages/island-hero.jpg"
          alt="Redang Day Trip Island"
          fill
          sizes="100vw"
          priority
          className="object-cover object-center"
        />

        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-[#fefaf5]" />

        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center py-20">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur px-4 py-2 rounded-full border border-white/30 mb-8">
            <Waves size={14} className="text-[#e6c981]" />
            <span className="text-white text-xs tracking-widest uppercase font-dmSans">
              Coming Soon — Q2 2026
            </span>
          </div>

          <h1 className="text-5xl md:text-6xl text-white tracking-wider mb-6 font-canela leading-[1.2]">
            REDANG
            <span className="block text-[#e6c981] text-3xl md:text-4xl mt-2">DAY TRIP ISLAND</span>
          </h1>

          <p className="text-white/85 max-w-2xl mx-auto leading-relaxed font-dmSans text-lg drop-shadow-[0_2px_12px_rgba(0,0,0,0.4)]">
            Experience the beauty of Terengganu's islands with our curated day trips. 
            Seven stunning checkpoints, expert guides, and unforgettable marine encounters.
          </p>
        </div>
      </section>

      {/* PACKAGES SECTION */}
      <section className="max-w-6xl mx-auto px-6 py-24">
        <div className="text-center mb-12">
          <Reveal direction="up">
            <Ship size={28} className="mx-auto text-[#c09b5a] mb-4" />
            <h2 className="text-4xl md:text-5xl font-canela mb-4">Package Type</h2>
            <p className="text-gray-500 font-dmSans text-sm">
              Package is subject to availability of the house unit
            </p>
          </Reveal>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {packages.map((pkg, index) => (
            <Reveal key={pkg.name} direction="up" delay={index * 0.1}>
              <div className={`relative bg-gradient-to-br ${pkg.color} rounded-xl overflow-hidden shadow-lg border border-[#e6c981]/30
                               hover:shadow-xl hover:border-[#e6c981] transition-all duration-500 group h-full flex flex-col`}>
                
                {/* Package Image */}
                <div className="relative h-48 overflow-hidden">
                  <Image
                    src={pkg.image}
                    alt={pkg.name}
                    fill
                    sizes="100vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  
                  {/* Coming Soon Badge */}
                  <div className="absolute top-4 right-4 bg-[#1e2a2e] text-white text-xs font-dmSans px-3 py-1 rounded-full shadow-md z-10">
                    Coming Soon
                  </div>
                </div>

                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-full bg-white/80 flex items-center justify-center shadow-sm">
                      <pkg.icon size={22} className="text-[#c09b5a]" />
                    </div>
                    <p className="text-xs text-gray-400 font-dmSans">{pkg.duration}</p>
                  </div>

                  <h3 className="text-2xl font-canela mb-2 group-hover:text-secondary transition-all duration-500">{pkg.name}</h3>
                  <p className="text-sm text-gray-500 mb-3 font-dmSans">{pkg.accommodation}</p>
                  
                  {/* Description */}
                  <p className="text-sm text-gray-600 font-dmSans leading-relaxed mb-4 flex-1">
                    {pkg.description}
                  </p>

                  <div className="flex items-center gap-2 text-sm text-gray-600 pt-3 border-t border-gray-200">
                    <Users size={14} className="text-[#c09b5a]" />
                    <span className="font-dmSans">Max {pkg.maxPax} Pax</span>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ================== SECTION DIVIDER ==================== */}
    <div className="relative h-0">
      <div className="absolute inset-0 flex items-center justify-center z-20">
        <div className="w-full max-w-9xl px-6">
          <SectionDivider />
        </div>
      </div>
    </div>

      {/* CHECKPOINTS SECTION WITH IMAGES */}
      <section className="bg-white py-24">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <Reveal direction="up">
              <Compass size={28} className="mx-auto text-[#c09b5a] mb-4" />
              <h2 className="text-4xl font-canela mb-4">Checkpoints</h2>
              <p className="text-gray-500 font-dmSans text-sm max-w-2xl mx-auto">
                Checkpoint turns may differ depending on the weather conditions
              </p>
            </Reveal>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {checkpoints.map((point, index) => (
              <Reveal key={point.name} direction="up" delay={index * 0.05}>
                <div className="group rounded-2xl overflow-hidden bg-white border border-[#e6c981]/30 hover:border-[#e6c981] hover:shadow-lg transition-all duration-500">
                  {/* Checkpoint Image */}
                  <div className="relative h-48 overflow-hidden">
                    <Image
                      src={point.image}
                      alt={point.name}
                      fill
                      sizes="
                        (max-width: 768px) 100vw,
                        (max-width: 1024px) 50vw,
                        33vw
                      "
                      className="object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-3">
                      <span className="text-white text-xs font-dmSans bg-black/50 backdrop-blur px-2 py-1 rounded-full">
                        {point.highlight}
                      </span>
                    </div>
                    <div className="absolute top-3 left-3 w-8 h-8 rounded-full bg-[#e6c981]/90 flex items-center justify-center shadow-lg">
                      <span className="text-[#1e2a2e] text-sm font-dmSans font-bold">{index + 1}</span>
                    </div>
                  </div>

                  <div className="p-4">
                    <h4 className="font-canela text-gray-800 text-lg mb-2">{point.name}</h4>
                    <p className="text-sm text-gray-500 font-dmSans leading-relaxed">{point.description}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-8 text-center">
            <p className="text-sm text-gray-400 font-dmSans flex items-center justify-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-[#c09b5a]" />
              Routes may vary based on weather conditions
            </p>
          </div>
        </div>
      </section>
      
      {/* ================== SECTION DIVIDER ==================== */}
    <div className="relative h-0">
      <div className="absolute inset-0 flex items-center justify-center z-20">
        <div className="w-full max-w-9xl px-6">
          <SectionDivider />
        </div>
      </div>
    </div>

      {/* PACKAGE INCLUDED */}
      <section className="max-w-6xl mx-auto px-6 py-28 min-h-screen">
        <div className="text-center mb-12">
          <Reveal direction="up">
            <Sparkles size={28} className="mx-auto text-[#c09b5a] mb-4" />
            <h2 className="text-4xl font-canela mb-4">Package Included</h2>
          </Reveal>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {inclusions.map((item, index) => (
            <Reveal key={item.label} direction="up" delay={index * 0.05}>
              <div className="flex items-center gap-4 p-5 rounded-xl bg-white border border-[#e6c981]/30 hover:border-[#e6c981] shadow-sm hover:shadow-md transition-all duration-500 group">
                <div className="w-12 h-12 rounded-full bg-[#e6c981]/10 flex items-center justify-center shrink-0 group-hover:bg-[#e6c981]/20 transition">
                  <item.icon size={20} className="text-[#c09b5a]" />
                </div>
                <div>
                  <h4 className="font-canela text-gray-800">{item.label}</h4>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

        {/* CONTACT SECTION with Email Notify */}
        <section className="relative bg-[#1e2a2e] py-24">
        <div className="absolute inset-0 opacity-10">
            <Image
            src="/images/pattern-bg.png"
            alt=""
            fill
            className="object-cover"
            />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
            <Reveal direction="up">
            <h2 className="text-4xl font-canela text-white mb-12">Stay Updated</h2>
            
            {/* Email Notify Section */}
            <div className="max-w-xl mx-auto mb-16">
                <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-[#e6c981]/30 hover:border-[#e6c981] transition-all duration-500">
                <Mail size={32} className="mx-auto text-[#e6c981] mb-4" />
                <h3 className="text-2xl font-canela text-white mb-2">Be the First to Know</h3>
                <p className="text-white/60 font-dmSans text-sm mb-6">
                    Packages launching soon. Leave your email and we'll notify you when bookings open.
                </p>
                
                <form onSubmit={handleSubmit} className="flex gap-3 flex-col sm:flex-row">
                    <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your email address"
                    className="flex-1 px-5 py-3 rounded-full bg-white/10 border border-white/20 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#e6c981] font-dmSans"
                    />
                    <button
                    type="submit"
                    disabled={isLoading}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-tertiary text-black backdrop-blur-md border border-tertiary
                               rounded-full font-dmSans text-sm hover:bg-white/5 hover:text-white hover:border-white transition-all duration-500 disabled:opacity-50"
                    >
                    {isLoading ? (
                        <div className="w-4 h-4 border-2 border-[#1e2a2e]/30 border-t-[#1e2a2e] rounded-full animate-spin" />
                    ) : (
                        <>
                        Notify Me
                        <ChevronRight size={14} className="animate-arrowFloat"/>
                        </>
                    )}
                    </button>
                </form>
                
                {isSubmitted && (
                    <p className="text-[#e6c981] text-sm mt-3 font-dmSans">
                    ✓ Thanks! We'll be in touch when packages launch.
                    </p>
                )}
                </div>
            </div>
            
            </Reveal>
        </div>
        </section>

    </div>
  );
}