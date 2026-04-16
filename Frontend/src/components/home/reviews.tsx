"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useAutoplay } from "@/hooks/useAutoplay";

type Review = {
  author_name?: string;
  profile_photo_url?: string;
  rating?: number;
  relative_time_description?: string;
  text?: string;
  author_url?: string;
};

type ReviewsPayload = {
  overallRating: number;
  totalRatings: number;
  googleMapsUrl: string;
  reviews: Review[];
};

function displayName(name?: string) {
  const n = (name || "").trim();
  return n ? n : "Google user";
}

function getInitials(name: string) {
  const clean = (name || "").trim();
  if (!clean) return "GU";
  const parts = clean.split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "G";
  const second = parts[1]?.[0] ?? parts[0]?.[1] ?? "U";
  return (first + second).toUpperCase();
}

function clampRating(r?: number) {
  const num = typeof r === "number" ? r : 0;
  return Math.max(0, Math.min(5, Math.round(num)));
}

function Stars({ rating }: { rating: number }) {
  const full = clampRating(rating);
  return (
    <div className="flex items-center gap-1" aria-label={`${rating} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i} className={i < full ? "text-[#d6b76b]" : "text-white/20"}>
          ★
        </span>
      ))}
    </div>
  );
}

function Avatar({ name, photoUrl }: { name: string; photoUrl?: string }) {
  const [imgOk, setImgOk] = useState(true);
  const initials = useMemo(() => getInitials(name), [name]);

  return (
    <div className="relative h-12 w-12 sm:h-14 sm:w-14">
      <div className="absolute inset-0 rounded-full bg-black/10 flex items-center justify-center text-sm font-bold text-black/60">
        {initials}
      </div>

      {photoUrl && imgOk ? (
        <img
          src={photoUrl}
          alt={name}
          className="absolute inset-0 h-12 w-12 sm:h-14 sm:w-14 rounded-full object-cover"
          onError={() => setImgOk(false)}
        />
      ) : null}
    </div>
  );
}

export default function ReviewsSection() {
  const [data, setData] = useState<ReviewsPayload | null>(null);
  const [loading, setLoading] = useState(true);

  const [activeIndex, setActiveIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState<number | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  const [expanded, setExpanded] = useState<Record<number, boolean>>({});

  // reset autoplay after user clicks
  const [userActionKey, setUserActionKey] = useState(0);

  // pause autoplay when user hovers the slider
  const sliderRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/reviews", { cache: "no-store" });
        if (!res.ok) throw new Error("Failed to load reviews");
        const json = (await res.json()) as ReviewsPayload;

        if (mounted) {
          setData(json);
          setActiveIndex(0);
          setExpanded({});
        }
      } catch {
        if (mounted) setData(null);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, []);

  const reviews = useMemo(
    () => (Array.isArray(data?.reviews) ? data!.reviews : []),
    [data]
  );
  const total = reviews.length;

  const go = (dir: "prev" | "next") => {
    if (isAnimating || total <= 1) return;

    // reset expanded text and autoplay timer
    setExpanded({});
    setUserActionKey((k) => k + 1);

    const nextIndex =
      dir === "prev" ? (activeIndex - 1 + total) % total : (activeIndex + 1) % total;

    setPrevIndex(activeIndex);
    setIsAnimating(true);

    window.setTimeout(() => {
      setActiveIndex(nextIndex);
      setPrevIndex(null);
      setIsAnimating(false);
    }, 520);
  };

  // Autoplay
  useAutoplay({
    enabled: !loading && total > 1 && !isAnimating,
    delayMs: 4000,
    onTick: () => go("next"),
    pauseOnHover: true,
    hoverRef: sliderRef,
    pauseWhenHidden: true,
    deps: [activeIndex, total, userActionKey],
  });

  const overallRating = typeof data?.overallRating === "number" ? data.overallRating : 0;
  const totalRatings = typeof data?.totalRatings === "number" ? data.totalRatings : 0;

  const current = total ? reviews[activeIndex] : null;

  return (
    <div className="mx-auto my-4 w-full max-w-2xl rounded-3xl bg-white p-6 text-center shadow-2xl sm:p-16 border border-black/5">
      <h2 className="font-canela text-4xl font-medium mb-6 text-black">
        What our guests are saying?
      </h2>

      <div className="mt-4 flex flex-col items-center gap-2">
        <div className="flex items-center gap-4">
          <div className="text-4xl font-semibold tracking-tight text-slate-900">
            {overallRating > 0 ? overallRating.toFixed(1) : "—"}
          </div>

          <div className="flex flex-col items-start">
            <div className="flex items-center gap-1" aria-label="Overall rating stars">
              {Array.from({ length: 5 }).map((_, i) => (
                <span
                  key={i}
                  className={i < Math.round(overallRating) ? "text-[#EFBF04]" : "text-black/15"}
                >
                  ★
                </span>
              ))}
            </div>

            <p className="text-sm text-slate-500">
              {totalRatings > 0 ? `${totalRatings} total ratings` : " "}
            </p>
          </div>

          <img
            src="/images/google-g.png"
            alt="Google"
            className="h-9 w-9 object-contain"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        </div>

        {data?.googleMapsUrl ? (
          <a
            href={data.googleMapsUrl}
            target="_blank"
            rel="noreferrer"
            className="
              mt-3 inline-flex items-center justify-center gap-2
              rounded-full bg-black px-5 py-2 text-xs font-semibold uppercase 
              tracking-wider text-white
              transition-all duration-500
              hover:bg-white hover:text-black hover:shadow-sm
              border border-black/10
            "
          >
            <span className="inline-flex h-6 w-6 items-center justify-center 
                             rounded-full overflow-hidden border 
                             border-white/15 bg-white">
              <img
                src="/images/google-g.png"
                alt="Google"
                className="h-5 w-5 object-cover rounded-full"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </span>
            <p className="font-dmSans">View on Google Maps</p>
          </a>
        ) : null}
      </div>

      <div
        className="
          mt-8 grid grid-cols-1 gap-2
          sm:grid-cols-[60px_auto_60px] sm:gap-6
          [grid-template-areas:'slider_slider'_'nav-left_nav-right']
          sm:[grid-template-areas:'nav-left_slider_nav-right']
        "
      >
        <button
          type="button"
          onClick={() => go("prev")}
          aria-label="Previous review"
          className="
            [grid-area:nav-left]
            mx-auto h-10 w-10 shrink-0 rounded-full text-2xl text-gray-600
            transition-all duration-500 relative isolate bg-black/80
            before:absolute before:inset-px before:rounded-full before:bg-white
            before:-z-10 before:transition-all before:duration-300
            hover:text-white hover:bg-black/80 hover:before:inset-full
            sm:mt-8
            disabled:opacity-40 disabled:cursor-not-allowed
          "
          disabled={loading || total <= 1}
        >
          ‹
        </button>

        {/* ref: autoplay pauses on hover */}
        <div className="[grid-area:slider]" ref={sliderRef}>
          <div className="grid [grid-template-areas:'stack'] overflow-hidden">
            {loading ? (
              <div className="[grid-area:stack] opacity-100">
                <blockquote className="relative isolate rounded-md bg-black p-6 text-left text-sm text-white">
                  <div className="h-3 w-3/4 rounded bg-white/20" />
                  <div className="mt-3 h-3 w-full rounded bg-white/20" />
                  <div className="mt-2 h-3 w-5/6 rounded bg-white/20" />
                </blockquote>

                <div className="mt-6 flex flex-col items-center gap-2">
                  <div className="h-16 w-16 rounded-full bg-black/10" />
                  <div className="h-3 w-28 rounded bg-black/10" />
                </div>
              </div>
            ) : !current ? (
              <div className="font-dmSans [grid-area:stack] text-sm text-slate-500">
                No 4 to 5 star reviews available right now.
              </div>
            ) : (
              reviews.map((r, idx) => {
                const isActive = idx === activeIndex;
                const isLeaving = prevIndex === idx && isAnimating;
                const isVisible = isActive || isLeaving;

                const name = displayName(r.author_name);
                const rating = clampRating(r.rating);
                const text = (r.text || "").trim();
                const time = (r.relative_time_description || "").trim();

                const isExpanded = !!expanded[idx];
                const showSeeMore = text.length > 200;

                return (
                  <div
                    key={`${name}-${idx}`}
                    className={`
                      [grid-area:stack]
                      ${isVisible ? "opacity-100" : "opacity-0 pointer-events-none"}
                      transition-opacity duration-500
                    `}
                  >
                    <blockquote
                      className={`
                        bg-black text-white rounded-md p-4 sm:p-5 text-sm transition-all duration-500 scale-0 
                        relative isolate text-left
                        before:absolute before:bg-black before:w-4 before:h-4 before:rotate-45 font-dmSans
                        before:-bottom-2 before:left-1/2 before:-translate-x-1/2 before:-z-10
                        before:-translate-y-full before:transition before:duration-500
                        ${
                          isActive && !isAnimating
                            ? "scale-100 before:translate-y-0"
                            : isLeaving
                              ? "scale-0 before:-translate-y-full"
                              : "scale-0 before:-translate-y-full"
                        }
                      `}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-white/15 bg-white">
                            <img
                              src="/images/google-g.png"
                              alt="Google"
                              className="h-4 w-4 object-contain rounded-full"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          </span>
                          <span className="font-dmSans text-xs text-white/70">Google Review</span>
                        </div>

                        <Stars rating={rating} />
                      </div>

                      <p className={`mt-3 leading-relaxed ${isExpanded ? "" : "line-clamp-4"}`}>
                        {text ? `“${text}”` : "“—”"}
                      </p>

                      {showSeeMore ? (
                        <button
                          type="button"
                          onClick={() =>
                            setExpanded((prev) => ({ ...prev, [idx]: !prev[idx] }))
                          }
                          className="font-dmSans mt-3 text-xs font-semibold uppercase tracking-wider text-white/70 hover:text-white transition"
                        >
                          {isExpanded ? "See less" : "See more"}
                        </button>
                      ) : null}

                      {time ? <p className="mt-4 text-xs text-white/50">{time}</p> : null}
                    </blockquote>

                    <div
                      className={`
                        transition-all duration-500
                        flex flex-col items-center gap-1
                        mt-7 sm:mt-8
                        ${
                          isActive && !isAnimating
                            ? "translate-y-0 opacity-100"
                            : isLeaving
                              ? "translate-y-6 sm:translate-y-8 opacity-0"
                              : "translate-y-6 sm:translate-y-8 opacity-0"
                        }
                      `}
                    >
                      <Avatar name={name} photoUrl={r.profile_photo_url} />

                      <div>
                        {r.author_url ? (
                          <a
                            href={r.author_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-sm font-bold text-slate-900 hover:underline"
                          >
                            {name}
                          </a>
                        ) : (
                          <p className="text-sm font-bold text-slate-900 mb-3">{name}</p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => go("next")}
          aria-label="Next review"
          className="
            [grid-area:nav-right]
            mx-auto h-10 w-10 shrink-0 rounded-full text-2xl text-gray-600
            transition-all duration-500 relative isolate bg-black/80
            before:absolute before:inset-px before:rounded-full before:bg-white
            before:-z-10 before:transition-all before:duration-300
            hover:text-white hover:bg-black/80 hover:before:inset-full
            sm:mt-8
            disabled:opacity-40 disabled:cursor-not-allowed
          "
          disabled={loading || total <= 1}
        >
          ›
        </button>
      </div>

      <p className="mt-10 text-xs text-slate-400" translate="no">
        Google Maps
      </p>
    </div>
  );
}
