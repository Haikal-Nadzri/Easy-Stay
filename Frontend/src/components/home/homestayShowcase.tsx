"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import type { EmblaCarouselType } from "embla-carousel";
import Autoplay from "embla-carousel-autoplay";

// ─── Types ────────────────────────────────────────────────────────────────────

type PropertyImage = {
  id: number;
  image_url: string;
  order: number;
};

type Category = {
  id: number;
  name: string;
  slug: string;
};

type Property = {
  id: number;
  name: string;
  slug: string;
  sqft: number;
  max_guests: number;
  images: PropertyImage[];
  category: Category;
};

// ─── Embla selected-snap hook ─────────────────────────────────────────────────

function useEmblaSelected(emblaApi: EmblaCarouselType | undefined) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [snapCount, setSnapCount] = useState(0);

  const onSelect = useCallback((api: EmblaCarouselType) => {
    setSelectedIndex(api.selectedScrollSnap());
  }, []);

  useEffect(() => {
    if (!emblaApi) return;

    setSnapCount(emblaApi.scrollSnapList().length);
    onSelect(emblaApi);

    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", (api) => {
      setSnapCount(api.scrollSnapList().length);
      onSelect(api);
    });
  }, [emblaApi, onSelect]);

  return { selectedIndex, snapCount };
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function HomestayShowcase() {
  const [homestays, setHomestays] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch properties from API
  useEffect(() => {
    const fetchProperties = async () => {
      try {
        setLoading(true);
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/properties/`
        );

        if (!res.ok) throw new Error("Failed to fetch properties");

        const data = await res.json();
        const results: Property[] = Array.isArray(data)
          ? data
          : data.results ?? [];

        setHomestays(results);
      } catch (err) {
        console.error("HomestayShowcase fetch error:", err);
        setError("Could not load homestays.");
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, []);

  // Stable autoplay plugin instance
  const autoplayRef = useRef(
    Autoplay({
      delay: 4000,
      stopOnInteraction: false,
      stopOnMouseEnter: true,
    })
  );

  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: true,
      align: "center",
      slidesToScroll: 1,
      skipSnaps: false,
    },
    [autoplayRef.current]
  );

  // Start autoplay once Embla is ready and data is loaded
  useEffect(() => {
    if (!emblaApi || loading) return;
    autoplayRef.current.play();
  }, [emblaApi, loading]);

  const { selectedIndex, snapCount } = useEmblaSelected(emblaApi);

  const goPrev = useCallback(() => {
    if (!emblaApi) return;
    emblaApi.scrollPrev();
    autoplayRef.current.reset();
  }, [emblaApi]);

  const goNext = useCallback(() => {
    if (!emblaApi) return;
    emblaApi.scrollNext();
    autoplayRef.current.reset();
  }, [emblaApi]);

  const goTo = useCallback(
    (i: number) => {
      if (!emblaApi) return;
      emblaApi.scrollTo(i);
      autoplayRef.current.reset();
    },
    [emblaApi]
  );

  const total = homestays.length;
  const getSignedDistance = (index: number, active: number) => {
    let d = index - active;
    if (d > total / 2) d -= total;
    if (d < -total / 2) d += total;
    return d;
  };

  // ─── Loading state ─────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex items-center justify-center h-[540px]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-[#e6c981]/30 border-t-[#e6c981] rounded-full animate-spin" />
          <p className="text-sm text-gray-400 font-dmSans tracking-wide">
            Loading homestays...
          </p>
        </div>
      </div>
    );
  }

  // ─── Error / empty state ───────────────────────────────────────────────────
  if (error || homestays.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400 font-dmSans text-sm">
        {error ?? "No homestays available."}
      </div>
    );
  }

  // ─── Carousel ─────────────────────────────────────────────────────────────
  return (
    <div className="relative">
      {/* Embla viewport */}
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex">
          {homestays.map((h, i) => {
            const isActive = i === selectedIndex;
            const d = getSignedDistance(i, selectedIndex);
            const image =
              h.images?.find((img) => img.order === 0)?.image_url ??
              h.images?.[0]?.image_url ??
              "/images/placeholder.jpg";

            return (
              <div
                key={h.id}
                className="shrink-0 basis-[85%] sm:basis-[58%] lg:basis-1/3 px-3"
              >
                <div
                  className={`
                    transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]
                    cursor-pointer mb-5 hover:scale-100 hover:grayscale-0 hover:translate-x-0
                    ${
                      isActive
                        ? "scale-100 translate-x-0"
                        : d < 0
                          ? "scale-[0.75] grayscale translate-x-16"
                          : "scale-[0.75] grayscale -translate-x-16"
                    }
                  `}
                >
                  <div
                    className={`
                      overflow-hidden bg-white border-hidden
                      transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]
                      ${
                        isActive
                          ? "shadow-[0_25px_50px_-20px_rgba(0,0,0,0.35)]"
                          : "shadow-sm"
                      }
                    `}
                  >
                    <div className="relative h-[500px] w-[600px] overflow-hidden group">
                      <div
                        className="h-full w-full bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-110"
                        style={{ backgroundImage: `url('${image}')` }}
                      />

                      <div
                        className={`
                          absolute inset-0 flex flex-col justify-end p-5
                          bg-gradient-to-t from-black/70 via-black/30 to-transparent
                          ${
                            isActive
                              ? "group-hover:opacity-100 transition-opacity duration-500"
                              : "opacity-0"
                          }
                        `}
                      >
                        <h3 className="font-canela text-3xl font-medium text-white">
                          {h.name}
                        </h3>

                        <div className="mt-3 flex items-center justify-between gap-3">
                          <div className="flex flex-wrap gap-2 font-dmSans">
                            <span className="text-sm px-3 py-1 rounded-full bg-white/15 text-white">
                              {h.sqft} sq ft
                            </span>
                            <span className="text-sm px-3 py-1 rounded-full bg-white/15 text-white">
                              Up to {h.max_guests} guests
                            </span>
                          </div>

                          <button
                            type="button"
                            className="
                              whitespace-nowrap font-dmSans
                              px-5 py-2 border border-[#e6c981] text-[#e6c981] text-sm
                              uppercase tracking-wider hover:bg-primary hover:text-black
                              transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]
                            "
                          >
                            Book Now
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Prev arrow */}
      <button
        type="button"
        onClick={goPrev}
        aria-label="Previous homestay"
        className="hidden md:flex absolute -left-14 top-[45%] -translate-y-1/2
                   w-11 h-11 items-center justify-center rounded-full
                   bg-black/60 text-white shadow-md
                   hover:scale-110 hover:bg-black/80 transition-all duration-600
                   ease-[cubic-bezier(0.16,1,0.3,1)]"
      >
        <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path
            fillRule="evenodd"
            d="M12.78 15.53a.75.75 0 0 1-1.06 0l-5-5a.75.75 0 0 1 0-1.06l5-5a.75.75 0 1 1 1.06 1.06L8.31 10l4.47 4.47a.75.75 0 0 1 0 1.06z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {/* Next arrow */}
      <button
        type="button"
        onClick={goNext}
        aria-label="Next homestay"
        className="hidden md:flex absolute -right-14 top-[45%] -translate-y-1/2
                   w-11 h-11 items-center justify-center rounded-full
                   bg-black/60 text-white shadow-md
                   hover:scale-110 hover:bg-black/80 transition-all duration-600
                   ease-[cubic-bezier(0.16,1,0.3,1)]"
      >
        <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path
            fillRule="evenodd"
            d="M7.22 4.47a.75.75 0 0 1 1.06 0l5 5a.75.75 0 0 1 0 1.06l-5 5a.75.75 0 1 1-1.06-1.06L11.69 10 7.22 5.53a.75.75 0 0 1 0-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {/* Dots */}
      <div className="mt-4 flex items-center justify-center gap-2">
        {Array.from({ length: snapCount }).map((_, i) => {
          const isActive = i === selectedIndex;
          return (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Go to homestay ${i + 1}`}
              className={`h-2.5 rounded-full transition-all duration-700
                ease-[cubic-bezier(0.16,1,0.3,1)]
                ${
                  isActive
                    ? "w-7 bg-[#1C1C1C]"
                    : "w-2.5 bg-[#1C1C1C]/30 hover:bg-[#1C1C1C]/55"
                }`}
            />
          );
        })}
      </div>
    </div>
  );
}