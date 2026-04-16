"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

type CarouselImage = {
  id: string;
  src: string;
  alt: string;
};

const IMAGES: CarouselImage[] = [
  { id: "1", src: "/images/homestays/hs-1.jpg", alt: "Image 1" },
  { id: "2", src: "/images/homestays/hs-2.jpg", alt: "Image 2" },
  { id: "3", src: "/images/homestays/hs-3.jpg", alt: "Image 3" },
  { id: "4", src: "/images/homestays/hs-4.jpg", alt: "Image 4" },
  { id: "5", src: "/images/homestays/hs-5.jpg", alt: "Image 5" },
  { id: "6", src: "/images/homestays/hs-6.jpg", alt: "Image 6" },
];

function mod(n: number, m: number) {
  return ((n % m) + m) % m;
}

export default function HighlightLoopCarousel() {
  const total = IMAGES.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const visible = useMemo(() => {
    return [mod(active - 1, total), active, mod(active + 1, total)];
  }, [active, total]);

  const next = () => setActive((i) => mod(i + 1, total));
  const prev = () => setActive((i) => mod(i - 1, total));

  useEffect(() => {
    if (paused) return;

    intervalRef.current = setInterval(next, 6000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [paused]); // keep same behaviour as your version

  return (
    <section className="py-24">
      <div className="mx-auto max-w-5xl px-4">
        <div
          className="relative min-h-[17rem] sm:min-h-[18rem]"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {/* Images */}
          <div className="flex items-center justify-center gap-6">
            {visible.map((idx, slot) => {
              const isCenter = slot === 1;
              const image = IMAGES[idx];

              return (
                // SLOT (fixed size) → prevents container shifting
                <div
                  key={`${slot}-${image.id}`}
                  className="w-[14rem] sm:w-[22rem] flex justify-center shrink-0"
                >
                  {/* CARD (animated) */}
                  <div
                    className={[
                      "relative overflow-hidden rounded-2xl",
                      "h-48 sm:h-64 w-full",
                      "transition-transform transition-opacity duration-700 ease-in-out",
                      isCenter
                        ? "scale-100 opacity-100 shadow-2xl"
                        : "scale-90 opacity-60",
                    ].join(" ")}
                  >
                    <img
                      src={image.src}
                      alt={image.alt}
                      className="h-full w-full object-cover transition-transform duration-700 ease-in-out scale-105"
                      draggable={false}
                    />
                    {!isCenter && <div className="absolute inset-0 bg-black/30" />}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Left arrow */}
          <button
            type="button"
            onClick={prev}
            className="absolute left-0 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-3 shadow-md hover:bg-white transition"
            aria-label="Previous"
          >
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M12.78 15.53a.75.75 0 0 1-1.06 0l-5-5a.75.75 0 0 1 0-1.06l5-5a.75.75 0 1 1 1.06 1.06L8.31 10l4.47 4.47a.75.75 0 0 1 0 1.06z"
                clipRule="evenodd"
              />
            </svg>
          </button>

          {/* Right arrow */}
          <button
            type="button"
            onClick={next}
            className="absolute right-0 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-3 shadow-md hover:bg-white transition"
            aria-label="Next"
          >
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M7.22 4.47a.75.75 0 0 1 1.06 0l5 5a.75.75 0 0 1 0 1.06l-5 5a.75.75 0 1 1-1.06-1.06L11.69 10 7.22 5.53a.75.75 0 0 1 0-1.06z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>

        {/* Dots */}
        <div className="mt-6 flex justify-center gap-2">
          {IMAGES.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActive(i)}
              className={[
                "h-2.5 rounded-full transition-all duration-300",
                i === active
                  ? "w-8 bg-white"
                  : "w-2.5 bg-white/40 hover:bg-white/70",
              ].join(" ")}
              aria-label={`Go to image ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
