"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { generateImages } from "@/lib/home/homeHelper"
import RevealBlock from "@/components/revealBlock";
import TikTokEmbed from "@/components/home/tiktokEmbed"
import HomestayShowcase from "@/components/home/homestayShowcase";
import PackageShowcase from "@/components/home/packageShowcase";
import Activities from "@/components/home/activities";
import TopPlaces from "@/components/home/topPlaces";
import Reviews from "@/components/home/reviews";
import { useAuth } from "@/modules/auth/authProvider";
import { useNotification } from "@/modules/ui/notificationProvider"
import { SectionDivider } from '@/components/sectionSeparator';

const heroImages = generateImages("hero", "hero", 5)
const introImages = generateImages("intro", "intro", 22)

export default function Home() {

  const { profile, hasPermission, loading: authLoading } = useAuth()
  const router = useRouter()

  const [current, setCurrent] = useState(0);
  const [open, setOpen] = useState(false);

  const [mounted, setMounted] = useState(false)

  const [pageLoading, setPageLoading] = useState(true)

  const today = new Date().toISOString().split('T')[0]
  const { notify } = useNotification()

  const [checkIn, setCheckIn] = useState("")
  const [checkOut, setCheckOut] = useState("")
  const [guests, setGuests] = useState(2)

  const [isIntroPaused, setIsIntroPaused] = useState(false);
  const [introIndex, setIntroIndex] = useState(0);

  const maxGuests = 6

  const handleCheckInChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newCheckIn = e.target.value
    setCheckIn(newCheckIn)
    
    // If check-out is before new check-in, clear it
    if (checkOut && new Date(checkOut) <= new Date(newCheckIn)) {
      setCheckOut("")
    }
  }

const handleSearch = (e: React.FormEvent) => {
  e.preventDefault()
  
  if (!checkIn || !checkOut) {
    notify("Please select check-in and check-out dates", "error")
    return
  }

  if (new Date(checkIn) >= new Date(checkOut)) {
    notify("Check-out date must be after check-in date", "error")
    return
  }

  // Build query params
  const params = new URLSearchParams()
  params.append("checkIn", checkIn)
  params.append("checkOut", checkOut)
  if (guests > 2) {
    params.append("guests", guests.toString())
  }

  // Close modal and navigate
  setOpen(false)
  router.push(`/homestays?${params.toString()}`)
}

    // Authentication 
  useEffect(() => {
    if (authLoading) return

    if (profile && hasPermission("user.manage")) {
      router.replace("/")
    } else {
      setPageLoading(false)
    }
  }, [profile, hasPermission, authLoading, router])

  //Hero Section Usage
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % heroImages.length);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setMounted(true)
  }, [])

  // Introduction Section Usage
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
    <main className="bg-primary text-white">
      {/* ================= HERO SECTION ================= */}
      <section className="relative h-screen overflow-hidden">

        {/* Background slideshow */}
        {heroImages.map((img, index) => (
          <div
            key={img}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === current ? "opacity-100" : "opacity-0"
            }`}
          >
            <div
              className={`h-full w-full bg-cover bg-center transform-gpu
                          transition-transform duration-[5000ms] ease-linear 
                          ${
                            index === current && mounted ? "scale-110" : "scale-100"
                          }`
                        }
              style={{ backgroundImage: `url('${img}')` }}
            />
          </div>
        ))}

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/60 to-black/80 z-10"></div>

        {/* Hero content */}
        <div className="relative z-20 flex h-full flex-col items-center justify-center text-center text-white px-6">
          <p className="font-dmSans tracking-[0.3em] text-sm mb-6 text-primary uppercase">
            terengganu
          </p>

          <h1 className="font-canela text-4xl md:text-6xl font-light leading-tight mb-6">
            Where Nature <br /> Meets Tranquility
          </h1>

          <p className="font-dmSans max-w-xl text-base md:text-lg text-white mb-10">
            Discover our thoughtfully curated homestays at Ilham Penarek Homestay. 
            Each unit is designed for comfort and ease, set within a calm coastal environment 
            and close to local attractions worth exploring.
          </p>

          <button
            onClick={() => setOpen(true)}
            className="font-dmSans px-10 py-4 border border-primary text-primary 
                       uppercase tracking-widest text-sm hover:bg-primary 
                       hover:text-black transition-all duration-700 
                       ease-[cubic-bezier(0.16,1,0.3,1)]"
          >
            Explore Availability
          </button>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20">
          <div className="flex flex-col items-center text-primary">
            <span className="font-dmSans text-xs tracking-widest mb-2 uppercase">scroll</span>
            <div className="w-px h-10 bg-primary animate-scroll" />
          </div>
        </div>
      </section>


{/* ================= INTRODUCTION SECTION ================= */}
<section className="bg-[#1e2d26] py-28"> 
  <div className="max-w-7xl mx-auto px-6">
    {/* Top: 2 columns */}
    <div className="grid md:grid-cols-2 gap-16 items-center">
      {/* Left: Image Slider */}
      <RevealBlock>
        <div
          className="relative overflow-hidden h-[420px]"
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
              <div
                key={img}
                className="min-w-full h-full bg-cover bg-center"
                style={{ backgroundImage: `url('${img}')` }}
              />
            ))}
          </div>

          {/* Left Arrow */}
          <button
            onClick={() => {
              setIsIntroPaused(true);
              setIntroIndex(
                (introIndex - 1 + introImages.length) % introImages.length
              );
            }}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-10 bg-black/70 text-[#ffffff] w-10 h-10 flex items-center justify-center hover:bg-black/80 hover:scale-110 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
          >
            ‹
          </button>

          {/* Right Arrow */}
          <button
            onClick={() => {
              setIsIntroPaused(true);
              setIntroIndex((introIndex + 1) % introImages.length);
            }}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-10 bg-black/70 text-[#ffffff] w-10 h-10 flex items-center justify-center hover:bg-black/80 hover:scale-110 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
          >
            ›
          </button>

          {/* Bullet Indicators */}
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
                      ? "bg-[#ffffff] scale-125"
                      : "bg-[#ffffff]/40 hover:bg-[#ffffff]/70"
                  }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </RevealBlock>

      {/* Right: Content */}
      <RevealBlock>
        <div>
          <p className="font-dmSans tracking-[0.3em] text-sm mb-6 text-primary uppercase">
            Welcome
          </p>

          <h2 className="font-canela text-3xl md:text-4xl font-light leading-snug mb-8 text-white">
            Ilham Penarek Homestay
          </h2>

          <p className="font-dmSans leading-relaxed mb-6 text-white">
            Ilham Penarek Homestay offers a calm and comfortable stay in the heart of
            Penarek, Terengganu. Surrounded by natural greenery and located just
            minutes from the coastline, the homestay provides a peaceful environment
            suitable for families, small groups, and guests seeking a relaxing retreat.
          </p>

          <p className="font-dmSans leading-relaxed text-white">
            Designed with simplicity and comfort in mind, Ilham Penarek Homestay
            combines modern living spaces with the quiet charm of its natural
            surroundings, allowing guests to unwind while staying connected to nearby
            local attractions.
          </p>
        </div>
      </RevealBlock>
    </div>

      <RevealBlock>
        <div className="mt-16 grid gap-6 md:grid-cols-3">

            <TikTokEmbed
              videoId="7468654443454680341"
            />

            <TikTokEmbed
              videoId="7593299985236577556"
            />

            <TikTokEmbed
              videoId="7540115286654029077"
            />

        </div>
      </RevealBlock>

  </div>
</section>

{/* ================= HOMESTAY SECTION ================= */}
<section className="relative py-24">

      <div className="absolute inset-0">
        <div className="h-[60%] bg-[#315c4a]" />
        <div className="h-[40%] bg-[#fafaf7]" />
      </div>


      <div className="relative z-10 max-w-7xl mx-auto px-6">
      <RevealBlock>
        <div className="max-w-7xl text-center">
          <p className="font-dmSans tracking-[0.3em] text-sm mb-4 text-primary font-semibold uppercase">
            our homestays
          </p>

          <h2 className="font-canela text-4xl font-light leading-snug text-white mb-5">
            Explore Ilham Penarek Homestay
          </h2>

          <p className="font-dmSans text-white text-lg leading-relaxed max-w-5xl mx-auto">
            Discover the available homestays at Ilham Penarek Homestay. Each unit
            is designed for comfort and practical stays, with a calm setting near
            the coastline and nearby local attractions.
          </p>
        </div>

        <div className="mt-20">
          <HomestayShowcase />
        </div>
      </RevealBlock>

      </div>
</section>

{/* ================= PACKAGE SECTION ================= */}
  <section
    className="relative py-24 bg-cover bg-center min-h-screen bg-fixed"
    style={{ backgroundImage: "url('/images/packages/pk-bg.jpg')" }}
  >
    {/* Overlay */}
    <div className="absolute inset-0 bg-[#000000]/35" />
    <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/10" />

    <RevealBlock>
      <div className="relative mx-auto w-full max-w-6xl px-6">
        {/* 
        <div className="flex flex-col gap-3 text-center mt-8">
          <p className="font-dmSans tracking-[0.3em] text-sm mb-4 text-primary font-semibold uppercase ">
            our packages
          </p>

          <h2 className="font-canela text-4xl font-light tracking-wide text-white">
            Your Coastal Escape
          </h2>

          <p className="font-dmSans text-lg leading-relaxed text-white max-w-5xl mx-auto mt-2">
            Pick a stay that fits your plan. Whether you come for a quiet reset, a family
            weekend, or a full group trip, each package is designed to keep things easy,
            comfortable, and smooth from check in to check out.
          </p>
        </div>
        */}

        <div className="flex flex-col gap-3 text-center mt-8">
          <p className="font-dmSans tracking-[0.3em] text-sm mb-4 text-primary font-semibold uppercase">
            upcoming packages
          </p>

          <h2 className="font-canela text-4xl font-light tracking-wide text-white">
            Curated Island Experiences
          </h2>

          <p className="font-dmSans text-lg leading-relaxed text-white max-w-5xl mx-auto mt-2">
            Discover thoughtfully crafted Redang day trip experiences designed for comfort,
            adventure, and unforgettable coastal moments. Each package is carefully planned
            to give you a seamless and enjoyable escape — launching soon.
          </p>
        </div>

        <PackageShowcase />
      </div>
    </RevealBlock>
  </section>

  {/* ================= ACTIVITY SECTION ================= */}
    <section className="bg-[#fefaf5] relative overflow-hidden py-24">
      <RevealBlock>
      <div className="mx-auto max-w-7xl px-6">

        <div className="mx-auto max-w-3xl text-center mb-14">

          <p className="font-dmSans tracking-[0.3em] text-sm mb-6 text-primary font-semibold uppercase">
            private coastal moments
          </p>

          <h2 className="font-canela text-4xl md:text-5xl font-light text-neutral-900 mb-6">
            Coming Soon
          </h2>

          <p className="font-dmSans text-lg leading-relaxed text-neutral-600">
            With the completion of our private jetty, a thoughtfully curated collection of coastal experiences 
            will soon be introduced. Each offering is designed to enhance your stay, serene, unhurried, and intimately 
            connected to the rhythm of the sea.
          </p>
        </div>

        <Activities/>

      </div>
      </RevealBlock>
    </section>

    {/* ================== SECTION DIVIDER ==================== */}
    <div className="relative h-0">
      <div className="absolute inset-0 flex items-center justify-center z-20">
        <div className="w-full max-w-9xl px-6">
          <SectionDivider />
        </div>
      </div>
    </div>


{/* ================= TOP PLACES SECTION ================= */}
    <section className="bg-white py-24">
      <RevealBlock>
      <div className="mx-auto max-w-7xl px-6">

        <div className="max-w-4xl text-center mx-auto mb-12">
          <p className="font-dmSans mb-6 text-sm tracking-[0.3em] text-primary font-semibold uppercase">
            visit terengganu
          </p>

          <h2 className="font-canela text-4xl md:text-5xl font-light text-neutral-900 leading-tight">
            Top Places <br /> to Visit in Terengganu
          </h2>

          <p className="font-dmSans mt-6 text-neutral-600 text-lg leading-relaxed">
            Stay with us and uncover the best of Terengganu at your own pace.
            From untouched islands to quiet coastal roads, every journey invites
            you to explore deeper and linger a little longer.
          </p>
        </div>

        <TopPlaces />

      </div>
      </RevealBlock>
    </section>

{/* ================== SECTION DIVIDER ==================== */}
    <div className="relative h-0">
      <div className="absolute inset-0 flex items-center justify-center z-20">
        <div className="w-full max-w-9xl px-6">
          <SectionDivider />
        </div>
      </div>
    </div>

{/* ================= REVIEW SECTION ================= */}
    <section className="bg-[#fefaf5] relative px-4 py-28">
      <RevealBlock>
      <div className="mx-auto w-full max-w-4xl">
        <div className="text-center mb-14">
          <p className="font-dmSans tracking-[0.3em] text-sm mb-4 
                        text-primary font-semibold uppercase">
            Memorable Staycation
          </p>
          <h2 className="font-canela text-4xl font-light leading-snug mb-4 text-black">
            What makes our stays unforgettable
          </h2>
          <p className="font-dmSans mt-4 text-lg text-black max-w-5xl mx-auto leading-relaxed">
            Each stay is carefully crafted to offer privacy, comfort, and a sense of calm away from the ordinary.
            These are the moments that define the experience and remain with guests long after they leave.
          </p>
        </div>

        <Reviews />
        
      </div>
      </RevealBlock>
    </section>

    {/* ================= BOOKING MODAL ================= */}
    {open && (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center px-6 py-10"
        onClick={() => setOpen(false)}
        role="dialog"
        aria-modal="true"
      >
        {/* Backdrop */}
        <div className="absolute inset-0 bg-black/70" />
        <div className="absolute inset-0 
                        bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.10),transparent_45%)]" />

        {/* Modal */}
        <div
          className="relative w-full max-w-md overflow-hidden 
                    rounded-2xl border border-white/10 bg-[#fafaf7]
                    shadow-[0_30px_80px_rgba(0,0,0,0.45)] ring-1 ring-black/5 backdrop-blur-xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Subtle top highlight */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-20 
                          bg-gradient-to-b from-white/60 to-transparent" />

          {/* Close button */}
          <button
            onClick={() => setOpen(false)}
            className="absolute right-4 top-4 grid h-10 w-10 place-items-center 
                      rounded-full border border-black/20 
                      bg-black/80 text-lg text-white 
                      backdrop-blur transition-all duration-500 hover:bg-white  
                      hover:text-black focus:outline-none focus-visible:ring-2 
                      focus-visible:ring-black/30"
            aria-label="Close"
            type="button"
          >
            ×
          </button>

          <div className="p-8 sm:p-9">
            {/* Header */}
            <div className="mb-7">
              <p className="text-xs font-semibold font-dmSans 
                            tracking-[0.3em] brightness-[0.9] 
                            text-secondary uppercase ">booking</p>
              <h3 className="mt-2 font-canela text-3xl text-black/90">
                Check Availability
              </h3>
              <p className="mt-2 text-sm font-dmSans text-black/60">
                Select your dates and number of guests.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSearch} className="space-y-5">
              {/* Date Inputs Grid */}
              <div className="grid gap-4 sm:grid-cols-2">
                {/* Check In */}
                <div className="font-dmSans">
                  <label className="mb-2 block text-xs brightness-[0.9] font-semibold
                                    tracking-[0.22em] text-secondary uppercase">
                    check in
                  </label>
                  <input
                    type="date"
                    required
                    min={today}
                    value={checkIn}
                    onChange={handleCheckInChange}
                    className="w-full rounded-xl border border-black/10 cursor-pointer
                              bg-white/70 px-4 py-3 text-sm text-black/80 outline-none 
                              backdrop-blur transition focus:border-black/20 focus:ring-2 
                              focus:ring-black/10"
                  />
                </div>

                {/* Check Out */}
                <div className="font-dmSans">
                  <label className="mb-2 block text-xs brightness-[0.9] font-semibold
                                    tracking-[0.22em] text-secondary uppercase ">
                    check out
                  </label>
                  <input 
                    type="date"
                    required
                    min={checkIn || today}
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    disabled={!checkIn}
                    className="w-full rounded-xl border border-black/10 bg-white/70 cursor-pointer
                              px-4 py-3 text-sm text-black/80 outline-none backdrop-blur 
                              transition focus:border-black/20 focus:ring-2 focus:ring-black/10
                              disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  />
                </div>
              </div>

              <div className="font-dmSans">
                <label className="mb-2 block text-xs brightness-[0.9] font-semibold tracking-[0.22em] text-secondary uppercase">
                  Guests
                </label>

                <div className="flex items-center justify-between rounded-xl border border-black/10 bg-white/70 px-4 py-3 backdrop-blur">
                  
                  {/* Decrease Button */}
                  <button
                    type="button"
                    onClick={() => guests > 1 && setGuests(guests - 1)}
                    disabled={guests <= 1}
                    className="w-6 h-6 flex items-center justify-center rounded-full border bg-black
                              text-sm font-semibold transition text-white hover:bg-white hover:border-black/20 
                              hover:text-black transition-all duration-500 disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    −
                  </button>

                  {/* Guest Count */}
                  <span className="text-sm text-black/80 tabular-nums">
                    {guests} {guests === 1 ? "Guest" : "Guests"}
                  </span>

                  {/* Increase Button */}
                  <button
                    type="button"
                    onClick={() => guests < maxGuests && setGuests(guests + 1)}
                    disabled={guests >= maxGuests}
                    className="w-6 h-6 flex items-center justify-center rounded-full border bg-black
                              text-sm font-semibold transition text-white hover:bg-white hover:border-black/20
                              hover:text-black transition-all duration-500 disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    +
                  </button>

                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="group relative w-full overflow-hidden rounded-md
                           px-5 py-3.5 font-dmSans
                           text-md tracking-wide text-white
                           bg-[linear-gradient(90deg,#c09b5a,#e6c981,#c09b5a)] bg-[length:200%_100%] 
                           transition-all duration-700 ease-in-out
                           shadow-md hover:shadow-lg
                           bg-right hover:bg-left"
              >

                {/* Button content */}
                <span className="relative z-10 text-md inline-flex 
                                items-center justify-center gap-2">
                  Search
                  <span className="transition-transform -translate-y-0.5 -translate-x-1 text-md duration-300 group-hover:translate-x-0.5">
                    →
                  </span>
                </span>
              </button>

              <p className="text-center text-xs text-black/45 font-dmSans">
                By searching, you agree to our booking terms.
              </p>
            </form>
          </div>
        </div>
      </div>
    )}

    </main>
  );
}
