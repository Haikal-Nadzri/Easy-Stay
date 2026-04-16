"use client";

import Image from "next/image";
import Reveal from "@/components/reveal";
import { useInView } from "react-intersection-observer";
import { SectionDivider } from "@/components/sectionSeparator";
import { generateImages } from "@/lib/home/homeHelper";
import { useEffect, useState } from "react";
import {
  Heart,
  Armchair,
  Home,
  TreePine,
  Waves,
  Clock,
  Award,
  MapPin,
  Phone,
  Mail,
  Calendar,
  Star,
  Users,
  Sparkles,
  Compass,
  Coffee,
  Wifi,
  Car,
  Moon,
} from "lucide-react";

type ReviewsPayload = {
  overallRating: number;
  totalRatings: number;
  googleMapsUrl: string;
  reviews: any[];
};

const introImages = generateImages("intro", "intro", 24)

export default function AboutPage() {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.3,
  });

  const [reviewData, setReviewData] = useState<ReviewsPayload | null>(null);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const res = await fetch("/api/reviews", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setReviewData(data);
        }
      } catch (error) {
        console.error("Failed to fetch reviews:", error);
      }
    };
    fetchReviews();
  }, []);

  const overallRating = reviewData?.overallRating || 0;
  const totalRatings = reviewData?.totalRatings || 0;

  const [introIndex, setIntroIndex] = useState(0);
  const [isIntroPaused, setIsIntroPaused] = useState(false);

  useEffect(() => {
    if (isIntroPaused) return;

    const interval = setInterval(() => {
      setIntroIndex((prev) => (prev + 1) % introImages.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [isIntroPaused, introImages.length]);

  useEffect(() => {
    if (!isIntroPaused) return;

    const timeout = setTimeout(() => {
      setIsIntroPaused(false);
    }, 6000);

    return () => clearTimeout(timeout);
  }, [isIntroPaused]);

  return (
    <div className="bg-[#fefaf5] text-gray-900">

      {/* HERO SECTION - Simple Elegance */}
      <section className="relative min-h-screen flex items-center">
        <Image
          src="/images/about/about-hero.jpg"
          alt="Ilham Penarek Homestay - Serene coastal retreat"
          fill
          sizes="100vw"
          priority
          className="object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-[#fefaf5]" />

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center py-20">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur px-4 py-2 rounded-full border border-white/30 mb-8">
            <Heart size={14} className="text-[#e6c981]" />
            <span className="text-white text-xs tracking-widest uppercase font-dmSans">
              Our Story
            </span>
          </div>

          <h1 className="text-5xl md:text-6xl text-white tracking-wider mb-6 font-canela leading-[1.2]">
            A Quiet Refuge
            <span className="block text-[#e6c981] mt-2">by the Coast</span>
          </h1>

          <p className="text-white/85 max-w-2xl mx-auto leading-relaxed font-dmSans text-lg drop-shadow-[0_2px_12px_rgba(0,0,0,0.4)]">
            Ilham Penarek Homestay offers a calm, refined retreat in Penarek, Terengganu, where modern elegance meets natural serenity.
          </p>
        </div>
      </section>

      {/* INTRODUCTION - Warm Welcome */}
      <section className="max-w-6xl mx-auto px-6 py-24">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          
          <Reveal direction="left">
            <div
              className="relative aspect-[5/6] overflow-hidden"
              onMouseEnter={() => setIsIntroPaused(true)}
              onMouseLeave={() => setIsIntroPaused(false)}
            >
              {/* Slider Track */}
              <div
                className="flex h-full transition-transform duration-700 ease-in-out"
                style={{
                  transform: `translateX(-${introIndex * 100}%)`,
                }}
              >
                {introImages.map((img) => (
                  <div key={img} className="min-w-full h-full relative">
                    <Image
                      src={img}
                      alt="Ilham Penarek Homestay"
                      fill
                      className="object-cover"
                      sizes="100vw"
                    />
                  </div>
                ))}
              </div>

              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#fefaf5]/20 via-transparent to-transparent" />

              {/* Left Arrow */}
              <button
                onClick={() => {
                  setIsIntroPaused(true);
                  setIntroIndex(
                    (introIndex - 1 + introImages.length) % introImages.length
                  );
                }}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-10 
                          bg-black/70 text-white w-10 h-10 flex items-center justify-center
                          hover:bg-black/80 hover:scale-110 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
              >
                ‹
              </button>

              {/* Right Arrow */}
              <button
                onClick={() => {
                  setIsIntroPaused(true);
                  setIntroIndex((introIndex + 1) % introImages.length);
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-10 
                          bg-black/70 text-white w-10 h-10 flex items-center justify-center
                          hover:bg-black/80 hover:scale-110 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
              >
                ›
              </button>

              {/* Indicators */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex gap-2">
                {introImages.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setIsIntroPaused(true);
                      setIntroIndex(index);
                    }}
                    className={`h-2.5 w-2.5 rounded-full transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-125
                      ${
                        index === introIndex
                          ? "bg-white scale-125"
                          : "bg-white/40 hover:bg-white/70"
                      }`}
                  />
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal direction="right">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <Home size={18} className="text-[#c09b5a]" />
                <span className="text-xs uppercase tracking-widest text-[#c09b5a] font-dmSans">
                  Welcome
                </span>
              </div>

              <h2 className="text-4xl md:text-5xl tracking-wide mb-6 font-canela leading-[1.2]">
                A Place to<br />
                <span className="text-[#c09b5a]">Truly Unwind</span>
              </h2>

              <div className="space-y-4 text-gray-600 leading-relaxed font-dmSans">
                <p>
                  Ilham Penarek Homestay offers a calm and comfortable stay in the heart of Penarek, 
                  Terengganu. Surrounded by natural greenery and located just minutes from the coastline, 
                  the homestay provides a peaceful environment suitable for families, small groups, 
                  and guests seeking a relaxing retreat.
                </p>
                <p>
                  Designed with simplicity and comfort in mind, Ilham Penarek Homestay combines modern 
                  living spaces with the quiet charm of its natural surroundings, allowing guests to unwind 
                  while staying connected to nearby local attractions.
                </p>
              </div>

              <div className="mt-8 flex items-center gap-4">
                <div className="h-px flex-1 bg-gradient-to-r from-[#c09b5a]/30 to-transparent" />
                <span className="text-[#c09b5a] text-sm italic font-dmSans">Come as a guest, leave as family</span>
                <div className="h-px flex-1 bg-gradient-to-l from-[#c09b5a]/30 to-transparent" />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* PHILOSOPHY SECTION - Luxury Simplicity */}
      <section className="relative bg-[#1e2a2e] text-white py-24">
                <div className="absolute inset-0 opacity-10">
                  <Image
                    src="/images/ripple-bg.png"
                    alt=""
                    fill
                    sizes="100vw"
                    className="object-cover"
                  />
                </div>

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          <Reveal direction="up">
            <Sparkles size={28} className="mx-auto text-[#e6c981] mb-6" />
          </Reveal>

          <Reveal direction="up" delay={0.1}>
            <h2 className="text-3xl md:text-5xl font-canela mb-8 leading-[1.3]">
              Simplicity is the<br />
              <span className="text-[#e6c981]">Ultimate Luxury</span>
            </h2>
          </Reveal>

          <Reveal direction="up" delay={0.2}>
            <p className="text-white/70 max-w-2xl mx-auto text-lg leading-relaxed font-dmSans">
              We believe true hospitality lies in the details — thoughtful spaces, 
              genuine warmth, and the freedom to create your own rhythm.
            </p>
          </Reveal>

          <Reveal direction="up" delay={0.3}>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-16 min-h-[240px]">
              {[
                { icon: Armchair, label: "Simple Comforts", desc: "Thoughtfully designed spaces" },
                { icon: TreePine, label: "Natural Setting", desc: "Surrounded by greenery" },
                { icon: Waves, label: "Coastal Proximity", desc: "Minutes from the sea" },
                { icon: Moon, label: "Peaceful Nights", desc: "Quiet & serene" },
              ].map((item, i) => (
                <div key={item.label} className="text-center">
                  <item.icon size={28} className="mx-auto text-[#e6c981] mb-3" />
                  <p className="font-medium text-sm tracking-wide font-dmSans">{item.label}</p>
                  <p className="text-white/50 text-xs mt-1 font-dmSans">{item.desc}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="max-w-6xl mx-auto px-6 py-24 min-h-screen">
        <div className="text-center mb-16">
          <Reveal direction="up">
            <Award size={24} className="mx-auto text-[#c09b5a] mb-4" />
            <h2 className="text-3xl md:text-4xl font-canela tracking-wide mb-3">
              The Ilham Experience
            </h2>
            <p className="text-gray-500 max-w-xl mx-auto font-dmSans">
              Thoughtfully curated for those who appreciate the finer, quieter things.
            </p>
          </Reveal>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: Users,
              title: "Family-Friendly",
              desc: "Spacious accommodations designed for families and small groups to connect and relax.",
            },
            {
              icon: Compass,
              title: "Local Immersion",
              desc: "Explore nearby cultural sites, traditional markets, and coastal attractions with ease.",
            },
            {
              icon: Clock,
              title: "Timeless Pace",
              desc: "No rush, no schedules — just the freedom to enjoy your stay at your own rhythm.",
            },
          ].map((item, i) => (
            <Reveal key={item.title} direction="up" delay={i * 0.1}>
              <div className="text-center p-8 rounded-2xl bg-white border border-gray-200 shadow-md hover:shadow-lg hover:border-[#e6c981]/50 
                              transition-all duration-500 h-full flex flex-col">
                <div className="w-14 h-14 rounded-full bg-[#e6c981]/20 flex items-center justify-center mx-auto mb-5 shrink-0">
                  <item.icon size={24} className="text-[#c09b5a]" />
                </div>
                <h3 className="text-xl font-canela mb-3 text-gray-800">{item.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed font-dmSans flex-1">{item.desc}</p>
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

      {/* AMENITIES */}
      <section className="bg-white py-28 min-h-[600px]">
        <div className="max-w-6xl mx-auto px-6">
          <Reveal direction="up">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-canela mb-3">Modern Comforts</h2>
              <p className="text-gray-500 font-dmSans">Simple luxuries for a seamless stay</p>
            </div>
          </Reveal>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: Wifi, label: "High-Speed WiFi" },
              { icon: Car, label: "Free Parking" },
              { icon: Waves, label: "Serene Pool" },
              { icon: Users, label: "Family Rooms" },
            ].map((item, i) => (
              <Reveal key={item.label} direction="up" delay={i * 0.05}>
                <div className="flex flex-col items-center text-center p-5 rounded-xl bg-[#fefaf5] border 
                                border-[#e6c981]/30 shadow-md hover:shadow-lg hover:border-[#e6c981] transition-all 
                                duration-500 group">
                  <div className="w-12 h-12 rounded-full bg-[#e6c981]/10 flex items-center justify-center mb-3 group-hover:bg-[#e6c981]/20 transition-all duration-500">
                    <item.icon size={22} className="text-[#c09b5a] group-hover:scale-110 transition-transform duration-500" />
                  </div>
                  <span className="text-sm font-dmSans text-gray-800 font-medium">{item.label}</span>
                </div>
              </Reveal>
            ))}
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

      {/* LOCATION WITH GOOGLE MAPS */}
      <section className="max-w-6xl mx-auto px-6 py-28 min-h-screen">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <Reveal direction="left">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <MapPin size={18} className="text-[#c09b5a]" />
                <span className="text-xs uppercase tracking-widest text-[#c09b5a] font-dmSans">
                  Our Location
                </span>
              </div>

              <h2 className="text-3xl md:text-4xl font-canela mb-4">
                Find Us in<br />
                <span className="text-[#c09b5a]">Penarek, Terengganu</span>
              </h2>

              <p className="text-gray-500 leading-relaxed mb-6 font-dmSans">
                Nestled in a quiet corner of Penarek, our homestay offers easy access to local 
                attractions while providing a peaceful sanctuary away from the bustle.
              </p>

              <div className="space-y-3 mb-8">
                <div className="flex items-start gap-3">
                  <MapPin size={16} className="text-[#c09b5a] mt-1 shrink-0" />
                  <p className="text-gray-600 text-sm font-dmSans">
                    Lot 69, Jalan Penarik, Kampung Bukit Caluk, <br />
                    21010 Permaisuri, Terengganu, Malaysia
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Phone size={16} className="text-[#c09b5a] shrink-0" />
                  <a href="tel:+60138406882" className="text-gray-600 text-sm hover:text-[#c09b5a] transition font-dmSans">
                    +60 13-840 6882
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <Mail size={16} className="text-[#c09b5a] shrink-0" />
                  <a href="mailto:ilhampenarek@gmail.com" className="text-gray-600 text-sm hover:text-[#c09b5a] transition font-dmSans">
                    ilhampenarek@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Star size={14} className="text-[#e6c981] fill-[#e6c981]" />
                  <span className="text-sm font-dmSans text-gray-600">
                    {overallRating > 0 ? overallRating.toFixed(1) : "—"} · {totalRatings > 0 ? `${totalRatings}+ Reviews` : "Reviews"}
                  </span>
                </div>
                <div className="w-px h-4 bg-gray-300" />
                <div className="flex items-center gap-2">
                  <Calendar size={14} className="text-[#c09b5a]" />
                  <span className="text-sm font-dmSans text-gray-600">Book Direct for Best Rate</span>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal direction="right">
            <div className="rounded-2xl overflow-hidden shadow-xl border border-gray-100 h-[400px] w-full">
              <iframe
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src="https://www.google.com/maps/embed/v1/place?q=ilham%20penarek&key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8"
                title="Ilham Penarek Homestay Location"
              />
            </div>
          </Reveal>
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

      {/* CTA - Simple & Elegant */}
      <section className="py-28 text-center min-h-[600px] bg-white">
        <div className="max-w-4xl mx-auto px-6 ">
        <Reveal direction="up">
          <Heart size={28} className="mx-auto text-[#c09b5a] mb-4" />
          <h3 className="text-3xl font-canela mb-4">Ready to Unwind?</h3>
          <p className="text-gray-500 mb-8 max-w-md mx-auto font-dmSans">
            Reach out to check availability or reserve your peaceful retreat.
          </p>
          <a
            href="/contact"
            className="inline-flex items-center gap-2 px-8 py-3 bg-primary text-black rounded-full hover:bg-white hover:border 
                       hover:border-black/20 
                       transition-all 
                       duration-500 font-dmSans text-sm tracking-wide group"
          >
            Contact Us
            <Mail size={16} className="group-hover:translate-x-1 transition-all duration-500" />
          </a>
        </Reveal>
        </div>
      </section>

    </div>
  );
}