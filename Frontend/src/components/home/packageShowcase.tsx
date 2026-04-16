import Image from "next/image";
import { useState } from "react";
import {
  Coffee,
  Shield,
  MapPin,
  Camera,
  Fish,
  Anchor,
  ChevronRight,
  Users,
  Home,
  Clock
} from "lucide-react";

/**
 * This type should match your backend response later
 */
type PackageItem = {
  id: string;
  title: string;
  subtitle: string;
  imageSrc: string;
  maxPax: number;
  duration: string;
  unitType: string;
};

/**
 * TEMP STATIC DATA (replace with API later)
 */
const PACKAGES: PackageItem[] = [
  {
    id: "standard",
    title: "Standard",
    subtitle: "Cabin Stay",
    imageSrc: "/images/packages/pk-1.jpg",
    maxPax: 3,
    duration: "3 Days 2 Nights",
    unitType: "1 Unit Cabin",
  },
  {
    id: "premium",
    title: "Premium",
    subtitle: "1 Room House",
    imageSrc: "/images/packages/pk-2.jpg",
    maxPax: 4,
    duration: "3 Days 2 Nights",
    unitType: "1 Room House",
  },
  {
    id: "executive",
    title: "Executive",
    subtitle: "2 Room House",
    imageSrc: "/images/packages/pk-3.jpg",
    maxPax: 6,
    duration: "3 Days 2 Nights",
    unitType: "2 Room House",
  },
];

/**
 * Shared inclusions (should come from backend later)
 */
const PACKAGE_INCLUDES = [
  "Lunch Pack",
  "Snorkelling Equipment",
  "7 Stunning Checkpoints",
  "Tour Guide & Photographer",
  "Food for Fish & Turtle Feeding",
  "Free Lifejacket & Snorkelling",
];

function GlassCard({ item }: { item: PackageItem }) {
  const [ctaHover, setCtaHover] = useState(false);

  return (
<article className="group relative transition-all duration-500 will-change-transform">

  <div className="overflow-hidden rounded-2xl bg-white shadow-xl 
                  transition-all duration-500 group-hover:shadow-2xl group-hover:-translate-y-1 
                  border border-[#e6c981]/20 hover:border-[#e6c981]">
  
    {/* IMAGE CONTAINER */}
    <div className="relative aspect-[4/3] w-full overflow-hidden">
      <Image
        src={item.imageSrc}
        alt={item.title}
        fill
        className={`
          object-cover
          transition-all duration-1000 ease-out
          group-hover:scale-110
          ${ctaHover ? "scale-110 brightness-105" : "brightness-90"}
        `}
        sizes="(max-width: 1024px) 100vw, 33vw"
      />

      {/* GRADIENT OVERLAY - More dramatic */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
      
      {/* Additional accent gradient */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

      {/* BADGES - More premium */}
      <div className="absolute top-4 left-4 flex gap-2">
        <div className="bg-black/50 backdrop-blur-md text-white text-[10px] tracking-[0.2em] uppercase 
                        px-3 py-1.5 rounded-full font-dmSans border border-white/20 shadow-lg
                        hover:bg-primary hover:text-black hover:border-primary transition-all duration-300">
          Upcoming
        </div>
      </div>

      <div className="absolute top-4 right-4">
        <div className="bg-tertiary text-black text-xs font-dmSans px-4 py-1.5 rounded-full shadow-lg 
                        tracking-wide font-medium">
          3D2N
        </div>
      </div>

      {/* TITLE SECTION - With animated divider */}
      <div className="absolute bottom-0 left-0 right-0 p-6">
        <div className="transform transition-all duration-500 group-hover:translate-y-[-4px]">
          <p className="text-xs text-tertiary font-dmSans tracking-wider uppercase mb-1">
            {item.subtitle}
          </p>
          <h3 className="font-canela mt-1 text-3xl md:text-4xl font-light tracking-wide text-white leading-tight">
            {item.title}
          </h3>
          {/* Animated divider - same as your original design */}
          <div className="mt-4 w-12 h-[2px] bg-secondary/60 transition-all duration-500 group-hover:w-24 group-hover:bg-secondary" />
        </div>
      </div>
    </div>

    {/* CONTENT - More refined */}
    <div className="p-6 bg-white">
      {/* Max Pax with icon */}
      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-200">
        <Users size={14} className="text-secondary" />
        <span className="font-dmSans text-sm text-gray-500">
          Maximum <span className="font-semibold text-gray-700">{item.maxPax}</span> Pax
        </span>
      </div>

      {/* Details with icons */}
      <div className="space-y-3">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 w-6 h-6 rounded-full bg-tertiary/20 flex items-center justify-center shrink-0 group-hover:bg-tertiary/30 transition-all duration-500">
            <Home size={12} className="text-secondary" />
          </div>
          <span className="font-dmSans text-sm text-gray-600 group-hover:text-gray-900 transition-colors duration-500">
            {item.unitType}
          </span>
        </div>
        
        <div className="flex items-start gap-3 ">
          <div className="mt-0.5 w-6 h-6 rounded-full bg-tertiary/20 flex items-center justify-center shrink-0 group-hover:bg-tertiary/30 transition-all duration-500">
            <Clock size={12} className="text-secondary" />
          </div>
          <span className="font-dmSans text-sm text-gray-600 group-hover:text-gray-900 transition-colors duration-500">
            {item.duration}
          </span>
        </div>
      </div>

      {/* CTA BUTTON - Keeping your original button design */}
      <div className="mt-6 flex items-center justify-between">
        <button
          type="button"
          onMouseEnter={() => setCtaHover(true)}
          onMouseLeave={() => setCtaHover(false)}
          className="flex w-full items-center justify-center rounded-lg px-4 py-2 text-sm font-dmSans 
                     text-white shadow-md 
                     bg-[linear-gradient(90deg,#c09b5a,#e6c981,#c09b5a)]
                     bg-[length:200%_100%] transition-all duration-700 ease-in-out
                     shadow-md hover:shadow-lg
                     bg-right hover:bg-left"
        >
          Learn More
          <ChevronRight size={15} className="mt-[1px] group-hover:translate-x-1 transition-all duration-500" />
        </button>
      </div>

      {/* Decorative corner accent */}
      <div className="absolute bottom-4 right-4 w-8 h-8 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
        <div className="w-full h-full border-r-2 border-b-2 border-primary/30 rounded-br-xl" />
      </div>
    </div>
  </div>
</article>
  );
}

export default function PackageShowcase() {
  return (
    <section className="mt-10">
      
      {/* GRID */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {PACKAGES.map((item) => (
          <GlassCard key={item.id} item={item} />
        ))}
      </div>

      {/* SHARED INCLUSIONS */}
      <div className="mt-16 group bg-[#fefaf5] rounded-2xl px-8 py-10 border border-secondary/10 hover:border-secondary
                      shadow-sm transition-all duration-500 ease-out hover:shadow-xl">
        
        {/* TITLE */}
        <div className="text-center mb-8">
          <h3 className="font-canela text-2xl text-black tracking-wide">
            Package Includes
          </h3>

          {/* animated divider */}
          <div className="mt-3 w-12 h-[1px] bg-secondary/60 mx-auto transition-all duration-500 group-hover:w-20 group-hover:bg-secondary" />
        </div>

        {/* LIST WITH ICONS */}
        <div className="max-w-2xl mx-auto">
          <ul className="grid md:grid-cols-2 gap-x-12 gap-y-4 text-[15px] leading-relaxed font-dmSans text-black/70">
            {PACKAGE_INCLUDES.map((item, index) => {
              const icons = [
                <Coffee key="coffee" size={16} className="text-secondary" />,
                <Shield key="shield" size={16} className="text-secondary" />,
                <MapPin key="map" size={16} className="text-secondary" />,
                <Camera key="camera" size={16} className="text-secondary" />,
                <Fish key="fish" size={16} className="text-secondary" />,
                <Anchor key="anchor" size={16} className="text-secondary" />,
              ];
              
              return (
                <li 
                  key={item} 
                  className="flex items-center gap-3 transition-all duration-300"
                >
                  <span className="shrink-0 transition-all duration-300">
                    {icons[index % icons.length]}
                  </span>
                  <span className="transition-colors duration-300 group-hover:text-black">
                    {item}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

      </div>

    </section>
  );
}