"use client";

import { useState } from "react";
import Image from "next/image";
import Reveal from "@/components/reveal";
import { TypeAnimation } from "react-type-animation";
import { useInView } from "react-intersection-observer";
import {
  Mail,
  ChevronRight,
  Clock,
  Waves,
  Ship,
  Fish,
  Sparkles,
  Compass,
} from "lucide-react";

const activities = [
  {
    title: "Kayaking",
    subtitle: "Paddle Through Tranquil Waters",
    desc: "Explore calm coastal waters at your own pace, ideal for early mornings and peaceful sunset paddles.",
    longDesc:
      "Glide across glassy waters as the morning mist rises or the golden hour paints the sky. Navigate through hidden coves, spot local wildlife, and discover the coastline from a new perspective.",
    image: "/images/activities/kayak.jpg",
    icon: Waves,
    duration: "1 - 3 hours",
    difficulty: "Easy",
    bestTime: "Sunrise & Sunset",
    highlights: [
      "Guided or self-guided",
      "Double kayaks available",
      "Waterproof bags provided",
    ],
  },
  {
    title: "Private Boat Ride",
    subtitle: "Your Private Window to the Coast",
    desc: "Short scenic boat rides from our private jetty, offering a quiet perspective of the coastline.",
    longDesc:
      "Step aboard our traditional wooden boat for an intimate journey along the coast. Enjoy uninterrupted views, hidden beaches, and the rhythm of local fishing life.",
    image: "/images/activities/boat-ride.jpg",
    icon: Ship,
    duration: "30 - 60 mins",
    difficulty: "Easy",
    bestTime: "Late afternoon",
    highlights: [
      "Private charter",
      "Local captain",
      "Refreshments included",
    ],
  },
  {
    title: "Leisure Fishing",
    subtitle: "Cast a Line, Find Stillness",
    desc: "A relaxed fishing experience designed for beginners and casual enjoyment.",
    longDesc:
      "No pressure, no competition, only you, the water, and the quiet anticipation of a refined catch. An experience designed for intimate family moments or serene solitude.",
    image: "/images/activities/fishing.jpg",
    icon: Fish,
    duration: "2 - 4 hours",
    difficulty: "Beginner",
    bestTime: "Early morning",
    highlights: [
      "All gear provided",
      "Local fishing spots",
      "Catch-and-release optional",
    ],
  },
];

export default function ActivitiesPage() {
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

  const { ref, inView } = useInView({
    triggerOnce: true,   
    threshold: 0.4,      
  });

  return (
    <div className="bg-[#fefaf5] text-gray-900">

      {/* HERO */}
      <section className="relative min-h-screen flex items-center">
        <Image
          src="/images/activities/activities-hero.jpg"
          alt="Coastal view"
          fill
          sizes="100vw"
          priority
          className="object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-[#fefaf5]" />

        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center py-20">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur px-4 py-2 rounded-full border border-white/30 mb-8">
            <Sparkles size={14} className="text-[#e6c981]" />
            <span className="text-white text-xs tracking-widest uppercase font-dmSans">
              Coming Soon
            </span>
          </div>

          <h1 className="text-5xl md:text-6xl text-white tracking-wider mb-6 font-canela">
            Stories from
            <span className="block text-[#e6c981]">the Water</span>
          </h1>

          <p className="text-white/80 max-w-xl mx-auto leading-relaxed font-dmSans text-lg drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)]">
            Three ways to experience the coastline, thoughtfully designed for stillness, presence, and quiet luxury.
          </p>
        </div>
      </section>

      {/* ACTIVITIES */}
      <section className="max-w-6xl mx-auto px-6 py-24 space-y-32">
        {activities.map((activity, index) => (
          <div key={activity.title}>

            {/* ✨ LUXURY SEPARATOR */}
            {index !== 0 && (
              <div className="flex justify-center my-24">
                <div className="flex items-center gap-4 w-full">

                  <div className="flex-1 h-[1px] bg-gradient-to-r from-transparent via-secondary to-primary/70" />
                  <div className="w-2 h-2 bg-secondary rounded-full" />
                  <div className="w-2.5 h-2.5 border border-secondary rotate-45" />
                  <div className="w-2 h-2 bg-secondary rounded-full" />
                  <div className="flex-1 h-[1px] bg-gradient-to-r from-transparent via-secondary to-primary/70" />

                </div>
              </div>
            )}

            <div className="grid lg:grid-cols-2 gap-16 items-center">

              {/* IMAGE */}
              <Reveal direction={index % 2 === 0 ? "left" : "right"}>
                <div className={index % 2 !== 0 ? "lg:order-2" : ""}>
                  <div className="relative aspect-[4/3] rounded-2xl overflow-hidden group">
                    <Image
                      src={activity.image}
                      alt={activity.title}
                      fill
                      sizes="
                        (max-width: 1024px) 100vw,
                        50vw
                      "
                      className="object-cover transition duration-700 group-hover:scale-105"
                    />
                  </div>

                  <div className="mt-4 text-sm text-gray-500 flex items-center gap-2 font-dmSans">
                    <Clock size={14} className="text-[#c09b5a]" />
                    <span className="font-semibold">Best time:</span> {activity.bestTime}
                  </div>
                </div>
              </Reveal>

              {/* CONTENT */}
              <Reveal direction="up" delay={0.1}>
                <div className={index % 2 !== 0 ? "lg:order-1" : ""}>

                  {/* ICON */}
                  <Reveal direction="up" delay={0.15}>
                    <div className="flex items-center gap-3 mb-4">
                      <activity.icon size={18} className="text-[#c09b5a]" />
                      <span className="text-xs uppercase tracking-widest text-[#c09b5a] font-dmSans">
                        Experience
                      </span>
                    </div>
                  </Reveal>

                  {/* TITLE */}
                  <Reveal direction="up" delay={0.2}>
                    <h2 className="text-4xl tracking-wider mb-2 font-canela">
                      {activity.title}
                    </h2>
                  </Reveal>

                  {/* SUBTITLE */}
                  <Reveal direction="up" delay={0.25}>
                    <p className="text-[#c09b5a] italic mb-6 font-dmSans">
                      {activity.subtitle}
                    </p>
                  </Reveal>

                  {/* DESCRIPTION */}
                  <Reveal direction="up" delay={0.3}>
                    <div className="space-y-4 mb-6 max-w-xl font-dmSans">
                      <p className="text-gray-700 leading-relaxed">
                        {activity.desc}
                      </p>
                      <p className="text-gray-500 text-sm leading-relaxed">
                        {activity.longDesc}
                      </p>
                    </div>
                  </Reveal>

                  {/* INFO */}
                  <Reveal direction="up" delay={0.35}>
                    <div className="flex gap-10 border-y border-gray-200 py-4 mb-6 text-sm font-dmSans">
                      <div>
                        <p className="text-gray-400 text-xs uppercase">Duration</p>
                        <p>{activity.duration}</p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-xs uppercase">Difficulty</p>
                        <p>{activity.difficulty}</p>
                      </div>
                    </div>
                  </Reveal>

                  {/* HIGHLIGHTS */}
                  <Reveal direction="up" delay={0.4}>
                    <ul className="grid sm:grid-cols-2 gap-2 mb-6 text-sm text-gray-600 font-dmSans">
                      {activity.highlights.map((h) => (
                        <li key={h} className="flex gap-2">
                          <span className="w-1.5 h-1.5 bg-[#c09b5a] rounded-full mt-[7px]" />
                          {h}
                        </li>
                      ))}
                    </ul>
                  </Reveal>

                  {/* BADGE */}
                  <Reveal direction="up" delay={0.45}>
                    <div className="inline-block text-xs text-[#c09b5a] bg-[#e6c981]/10 px-4 py-2 rounded-full font-dmSans">
                      Coming Soon — Q2 2026
                    </div>
                  </Reveal>

                </div>
              </Reveal>
            </div>
          </div>
        ))}
      </section>

      {/* PHILOSOPHY */}
      <section
        ref={ref}
        className="relative bg-[#1e2a2e] text-white min-h-screen flex items-center justify-center"
      >
                <div className="absolute inset-0 opacity-10">
                  <Image
                    src="/images/ripple-bg.png"
                    alt=""
                    fill
                    sizes="100vw"
                    className="object-cover"
                  />
                </div>

        <div className="text-center px-6 max-w-3xl mx-auto">

          <Reveal direction="up">
            <Compass size={32} className="mx-auto text-[#e6c981] mb-6" />
          </Reveal>

          <Reveal direction="up" delay={0.15}>
            <h2 className="text-3xl md:text-4xl leading-relaxed tracking-wide font-canela mb-6">

              {inView && (
                <TypeAnimation
                  sequence={[
                    "The sea does not reward those who are too anxious, too greedy, or too impatient.",
                  ]}
                  speed={40}
                  cursor={false}
                  wrapper="span"
                />
              )}

            </h2>
          </Reveal>

          <Reveal direction="up" delay={0.25}>
            <p className="text-white/60 text-sm mb-6 font-dmSans">
              — Anne Morrow Lindbergh
            </p>
          </Reveal>

          <Reveal direction="up" delay={0.35}>
            <p className="text-white/70 max-w-md mx-auto text-sm font-dmSans">
              Each experience invites a slower rhythm, where presence becomes the luxury.
            </p>
          </Reveal>

        </div>
      </section>

      {/* EMAIL */}
      <section className="max-w-xl mx-auto px-6 py-48 text-center min-h-screen">

        <Reveal direction="up">
          <Mail size={24} className="mx-auto text-[#c09b5a] mb-4" />
        </Reveal>

        <Reveal direction="up" delay={0.1}>
          <h3 className="text-2xl leading-relaxed tracking-wide mb-3 font-canela">
            Be the First to Know
          </h3>
        </Reveal>

        <Reveal direction="up" delay={0.15}>
          <p className="text-gray-500 mb-8 font-dmSans">
            Receive a quiet note when bookings open.
          </p>
        </Reveal>

        <Reveal direction="up" delay={0.2}>
          <form
            onSubmit={handleSubmit}
            className="flex gap-3 flex-col sm:flex-row font-dmSans"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email"
              className="flex-1 px-5 py-3 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-[#e6c981]"
            />

            <button className="inline-flex items-center justify-center gap-2
                               rounded-full bg-primary px-6 py-3 backdrop-blur-md
                               font-dmSans text-sm font-light text-black
                               hover:bg-white hover:shadow-sm
                               transition-all duration-500 border hover:border-black/20">
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Notify Me
                  <ChevronRight size={14} className="animate-arrowFloat"/>
                </>
              )}
            </button>

          </form>
        </Reveal>

        {isSubmitted && (
          <Reveal direction="up" delay={0.1}>
            <p className="text-[#c09b5a] text-sm mt-3 font-dmSans">
              ✓ You’re on the list.
            </p>
          </Reveal>
        )}

      </section>

    </div>
  );
}