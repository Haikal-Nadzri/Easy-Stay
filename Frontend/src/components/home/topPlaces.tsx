"use client";

import React, { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import Link from "next/link";

type Place = {
  title: string;
  description: string;
  image: string;
};

const places = [
  {
    title: "Pulau Redang",
    description:
      "A world-class tropical island with crystal-clear waters, vibrant coral reefs, and pristine beaches. Redang is a favourite for snorkelling, diving, and slow seaside days under the sun.", 
    image: "/images/places/pulau-redang.jpg",
  },
  {
    title: "Masjid Kristal",
    description:
      "An architectural gem built with steel, glass, and crystal. Set against the water in Kuala Terengganu, its reflective surfaces glow beautifully at sunset.", 
    image: "/images/places/masjid-kristal.jpg",
  },
  {
    title: "Pasar Payang",
    description:
      "One of Terengganu’s most iconic markets. Wander stalls of local produce, batik, handcrafted goods, and traditional snacks in the heart of the city.", 
    image: "/images/places/pasar-payang.jpg",
  },
  {
    title: "Pulau Perhentian",
    description:
      "A pair of laid-back islands known for powdery sand, azure shallows, and coral gardens. Perfect for snorkelling directly off the beach.", 
    image: "/images/places/pulau-perhentian.jpg",
  },
  {
    title: "Bukit Keluang",
    description:
      "A scenic coastal hill offering rewarding views over the shoreline at sunrise and sunset. A gentle trek for swimmers and explorers alike.", 
    image: "/images/places/bukit-keluang.jpg",
  },
  {
    title: "Tasik Kenyir",
    description:
      "Malaysia’s largest man-made lake, surrounded by lush rainforest. It is ideal for fishing, boat trips, waterfalls, and wilderness retreats.", 
    image: "/images/places/tasik-kenyir.jpg",
  },
  {
    title: "Kampung Cina",
    description:
      "Heritage-rich streets where cultures meet. Explore historic buildings, traditional shops, and charming lanes in the heart of Kuala Terengganu.", 
    image: "/images/places/kampung-cina.jpg",
  },
  {
    title: "Sekayu Waterfall",
    description:
      "A serene multi-tiered waterfall in the forest that makes for a refreshing day trip. Picnic spots and nature walks surround the cool cascades.", 
    image: "/images/places/sekayu-waterfall.jpg",
  },
  {
    title: "Pantai Batu Burok",
    description:
      "A long sandy beach close to town with soft waves and shady palms. Perfect for an early morning walk or a relaxed beachside sunset.", 
    image: "/images/places/pantai-batu-burok.jpg",
  },
  {
    title: "Istana Maziah",
    description:
      "A royal palace with elegant traditional Malay architecture and expansive gardens. A peaceful cultural landmark in the city.", 
    image: "/images/places/istana-maziah.jpg",
  },
  {
    title: "Masjid Tengku Tengah Zaharah",
    description:
      "Malaysia’s first real floating mosque, perched on the waters of the Kuala Ibai Lagoon. Its graceful white domes and tranquil setting are unforgettable.", 
    image: "/images/places/masjid-terapung.jpg",
  },
  {
    title: "Rantau Abang",
    description:
      "Famous for leatherback turtle nesting. From May to September, visitors may spot these giants returning to the beach to lay eggs.", 
    image: "/images/places/rantau-abang.jpg",
  },
];

export default function TopPlaces() {
  const autoplay = React.useRef(
    Autoplay({
      delay: 3000,
      stopOnInteraction: false,
      stopOnMouseEnter: true,
    })
  );

  const [emblaRef, emblaApi] = useEmblaCarousel(
    { align: "start", loop: true, skipSnaps: false },
    [autoplay.current]
  );

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
    setCanPrev(emblaApi.canScrollPrev());
    setCanNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    setScrollSnaps(emblaApi.scrollSnapList());
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
  }, [emblaApi, onSelect]);

  useEffect(() => {
    if (!emblaApi) return;

    const onPointerDown = () => autoplay.current?.stop();
    const onPointerUp = () => autoplay.current?.play();

    emblaApi.on("pointerDown", onPointerDown);
    emblaApi.on("pointerUp", onPointerUp);

    return () => {
      emblaApi.off("pointerDown", onPointerDown);
      emblaApi.off("pointerUp", onPointerUp);
    };
  }, [emblaApi]);

  const scrollPrev = useCallback(() => {
    autoplay.current?.reset();
    emblaApi?.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    autoplay.current?.reset();
    emblaApi?.scrollNext();
  }, [emblaApi]);

  const scrollTo = useCallback((i: number) => {
    autoplay.current?.reset();
    emblaApi?.scrollTo(i);
  }, [emblaApi]);

  return (
      <div>

        {/* Carousel */}
        <div className="mt-12 relative">
            {/* Viewport */}
            <div ref={emblaRef} className="overflow-hidden -ml-6">
            {/* Container */}
              <div className="flex">
                {places.map((place, idx) => (
                  <div
                    key={idx}
                    className="flex-[0_0_85%] md:flex-[0_0_33.3333%] pl-6"
                  >
                    {/* Card */}
                    <div className="relative h-[470px] rounded-2xl overflow-hidden group">
                      <img
                        src={place.image}
                        alt={place.title}
                        className="absolute inset-0 h-full w-full object-cover 
                                   transition-transform duration-700 ease-out 
                                   group-hover:scale-105"
                        loading="lazy"
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />

                      <div className="absolute bottom-6 left-6 right-6 text-white">
                        <h3 className="font-canela text-xl font-medium mb-2">
                          {place.title}
                        </h3>

                        <p className="font-dmSans text-sm text-white/80 leading-relaxed line-clamp-3">
                          {place.description}
                        </p>

                        {/* Learn more */}
                        <Link
                          href="/places" target="_blank" rel="noopener noreferrer"
                          className="
                            inline-flex items-center gap-1 mt-4
                            font-dmSans text-md font-medium
                            text-white/90
                            hover:text-white
                            transition-colors
                          "
                        >
                          Learn more
                          <span className="animate-arrowFloat text-2xl leading-none">
                            ›
                          </span>
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          {/* Arrows */}
          <button
            type="button"
            onClick={scrollPrev}
            disabled={!canPrev}
            aria-label="Previous"
            className="
              absolute left-2 top-1/2 -translate-y-1/2
              h-11 w-11 rounded-full
              bg-white/80 backdrop-blur border border-neutral-200
              text-neutral-900 hover:scale-110
              hover:bg-white transition duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]
              disabled:opacity-40 disabled:cursor-not-allowed
              hidden md:inline-flex items-center justify-center          
            "
          >
            ‹
          </button>

          <button
            type="button"
            onClick={scrollNext}
            disabled={!canNext}
            aria-label="Next"
            className="
              absolute right-2 top-1/2 -translate-y-1/2
              h-11 w-11 rounded-full
              bg-white/80 backdrop-blur border border-neutral-200
              text-neutral-900 hover:scale-110
              hover:bg-white transition duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]
              disabled:opacity-40 disabled:cursor-not-allowed
              hidden md:inline-flex items-center justify-center
            "
          >
            ›
          </button>

          {/* Dots */}
          <div className="mt-6 flex items-center justify-center gap-2">
            {scrollSnaps.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => scrollTo(i)}
                className={[
                  "h-2.5 rounded-full transition-all duration-300",
                  i === selectedIndex ? "w-8 bg-neutral-900" : "w-2.5 bg-neutral-300 hover:bg-neutral-400",
                ].join(" ")}
              />
            ))}
          </div>
        </div>
      
      </div>
  );
}
