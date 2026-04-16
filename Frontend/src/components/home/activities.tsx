"use client";

import { useState } from "react";

const activities = [
  {
    title: "Kayaking",
    desc: "Explore calm coastal waters at your own pace, ideal for early mornings and peaceful sunset paddles.",
    image: "/images/activities/kayak.jpg",
  },
  {
    title: "Private Boat Ride",
    desc: "Short scenic boat rides from our private jetty, offering a quiet perspective of the surrounding coastline.",
    image: "/images/activities/boat-ride.jpg",
  },
  {
    title: "Leisure Fishing",
    desc: "A relaxed fishing experience designed for beginners and casual enjoyment by the water.",
    image: "/images/activities/fishing.jpg",
  },
];


export default function Activities() {
  const [email, setEmail] = useState("");

  return (
     
      <div>
        {/* Activity cards */}
        <div className="grid gap-6 md:grid-cols-3 mb-16">
          {activities.map((item, i) => (
            <div
              key={item.title}
              className="
                overflow-hidden rounded-2xl group
                bg-white/80 backdrop-blur-md
                border border-neutral-200 shadow-sm            
              "
            >
              {/* Image */}
              <div className="relative h-60 overflow-hidden">
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover group-hover:scale-105 
                             transition-transform duration-700 ease-out"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              </div>

              {/* Content */}
              <div className="p-8">
                <h3 className="font-canela text-xl font-medium text-neutral-900 mb-3">
                  {item.title}
                </h3>
                <p className="font-dmSans text-neutral-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Email capture */}
        <div className="mx-auto max-w-xl text-center">
          <p className="text-neutral-600 mb-4">
            Be the first to know when these activities are ready.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              // hook to API / email service later
              setEmail("");
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              className="
                flex-1 rounded-full border border-neutral-300
                px-5 py-3 text-sm font-dmSans
                focus:outline-none focus:ring-2 focus:ring-neutral-900/20
              "
            />

            <button
              type="submit"
              className="
                inline-flex items-center justify-center gap-2
                rounded-full bg-primary px-6 py-3 backdrop-blur-md
                font-dmSans text-sm font-light text-black
                hover:bg-white hover:text-black hover:shadow-sm
                transition-all duration-500 border hover:border-black/20
              "
            >
              Notify Me
              <span className="inline-flex items-center text-base 
                               leading-none animate-arrowFloat">
                ›
              </span>
            </button>
          </form>
        </div>
      </div>
  );
}
