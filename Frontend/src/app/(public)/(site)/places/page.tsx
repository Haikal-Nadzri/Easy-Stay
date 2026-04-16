"use client";

import Image from "next/image";
import Reveal from "@/components/reveal";
import { SectionDivider } from "@/components/sectionSeparator";
import { MapPin, Compass, Star, Clock, Waves, Landmark, TreePine, Utensils, Sun, Navigation, Sparkles } from "lucide-react";

const places = [
  {
    title: "Pulau Redang",
    description: "One of Malaysia's most protected marine parks, Pulau Redang is renowned for its exceptionally clear waters, thriving coral ecosystems, and powder-white beaches.",
    image: "/images/places/pulau-redang.jpg",
    category: "Island",
    duration: "2-3 days",
    bestTime: "March - October",
    distance: "45min boat ride",
    howToGetThere: "Via Ilham Penarek Homestay Private Jetty (Exclusive to Guest Only)",
    highlight: "Crystal-clear water & marine biodiversity",
  },
  {
    title: "Masjid Kristal",
    description: "A striking modern mosque constructed from steel, glass, and crystal, reflecting beautifully along the Terengganu River. A blend of contemporary Islamic architecture.",
    image: "/images/places/masjid-kristal.jpg",
    category: "Landmark",
    duration: "1-2 hours",
    bestTime: "Sunset",
    distance: "1h 15min drive",
    howToGetThere: "Accessible via Kuala Terengganu city centre",
    highlight: "Iconic glass mosque with sunset reflections",
  },
  {
    title: "Pasar Payang",
    description: "A vibrant cultural marketplace offering batik textiles, songket, fresh produce, and local delicacies. An authentic glimpse into Terengganu's daily life.",
    image: "/images/places/pasar-payang.jpg",
    category: "Market",
    duration: "1-2 hours",
    bestTime: "Morning",
    distance: "1h 15min drive",
    howToGetThere: "Located in Kuala Terengganu city centre",
    highlight: "Best place for batik & local food",
  },
  {
    title: "Pulau Perhentian",
    description: "A pair of idyllic islands known for turquoise waters, soft sand, and accessible coral reefs. Snorkelling possible directly from shore.",
    image: "/images/places/pulau-perhentian.jpg",
    category: "Island",
    duration: "2-3 days",
    bestTime: "March - October",
    distance: "1h drive + 30min boat",
    howToGetThere: "Drive to Kuala Besut Jetty, then speedboat",
    highlight: "Easy snorkelling from the beach",
  },
  {
    title: "Bukit Keluang",
    description: "A scenic coastal hill offering panoramic views of the South China Sea. The accessible trail makes it ideal for sunrise hikes and light exploration.",
    image: "/images/places/bukit-keluang.jpg",
    category: "Nature",
    duration: "2-3 hours",
    bestTime: "Sunrise / Sunset",
    distance: "40min drive",
    howToGetThere: "Drive to Besut, park near Bukit Keluang beach",
    highlight: "Best coastal sunrise viewpoint",
  },
  {
    title: "Tasik Kenyir",
    description: "Southeast Asia's largest man-made lake, surrounded by ancient rainforest and dotted with hundreds of islands. Ideal for houseboat stays and fishing.",
    image: "/images/places/tasik-kenyir.jpg",
    category: "Lake",
    duration: "1-2 days",
    bestTime: "Year-round",
    distance: "1.5-2h drive",
    howToGetThere: "Drive to Pengkalan Gawi Jetty, continue by boat",
    highlight: "Remote rainforest & lake experience",
  },
  {
    title: "Kampung Cina",
    description: "A historic district filled with pre-war shophouses, traditional businesses, and cultural heritage reflecting centuries of trade and multicultural influence.",
    image: "/images/places/kampung-cina.jpg",
    category: "Heritage",
    duration: "1-2 hours",
    bestTime: "Late afternoon",
    distance: "1h 15min drive",
    howToGetThere: "Located in Kuala Terengganu, easily walkable",
    highlight: "Charming heritage streets & cafés",
  },
  {
    title: "Sekayu Waterfall",
    description: "A multi-tiered waterfall set within a forest reserve, offering cool natural pools and shaded picnic areas. Higher tiers provide secluded experiences.",
    image: "/images/places/sekayu-waterfall.jpg",
    category: "Nature",
    duration: "3-4 hours",
    bestTime: "Morning",
    distance: "1h 30min drive",
    howToGetThere: "Drive inland towards Hulu Terengganu",
    highlight: "Refreshing rainforest waterfall",
  },
  {
    title: "Pantai Batu Burok",
    description: "A popular beachfront close to the city, known for its long sandy stretch and relaxed coastal atmosphere. Ideal for walks, local snacks, and sunset views.",
    image: "/images/places/pantai-batu-burok.jpg",
    category: "Beach",
    duration: "1-2 hours",
    bestTime: "Sunset",
    distance: "1h 20min drive",
    howToGetThere: "Drive to Kuala Terengganu beachfront area",
    highlight: "City beach with vibrant local vibe",
  },
  {
    title: "Istana Maziah",
    description: "A historic royal palace showcasing traditional Malay craftsmanship with subtle European influence. A symbol of Terengganu's royal heritage.",
    image: "/images/places/istana-maziah.jpg",
    category: "Heritage",
    duration: "1 hour",
    bestTime: "Morning",
    distance: "1h 15min drive",
    howToGetThere: "Located near Kampung Cina in Kuala Terengganu",
    highlight: "Royal heritage landmark",
  },
  {
    title: "Masjid Tengku Tengah Zaharah",
    description: "Known as the floating mosque, this elegant structure sits above Kuala Ibai Lagoon. Its reflection creates a serene and picturesque setting.",
    image: "/images/places/masjid-terapung.jpg",
    category: "Landmark",
    duration: "1 hour",
    bestTime: "Sunset",
    distance: "1h 20min drive",
    howToGetThere: "Drive along coastal road south of Kuala Terengganu",
    highlight: "Floating mosque with sunset views",
  },
  {
    title: "Rantau Abang",
    description: "A coastal area historically known for leatherback turtle nesting. Conservation efforts protect this rare species while educating visitors.",
    image: "/images/places/rantau-abang.jpg",
    category: "Beach",
    duration: "2-3 hours",
    bestTime: "May - September",
    distance: "1h 45min drive",
    howToGetThere: "Drive along coastal highway towards Dungun",
    highlight: "Seasonal turtle nesting site",
  },
];

const categoryIcons = {
  Island: Waves,
  Landmark: Landmark,
  Market: Utensils,
  Nature: TreePine,
  Lake: Waves,
  Heritage: Compass,
  Beach: Sun,
};

const InfoBadge = ({ icon: Icon, label }: { icon: any; label: string }) => (
  <div className="flex items-center gap-1.5 flex-shrink-0">
    <Icon size={14} className="text-[#c09b5a]" />
    <span className="text-xs text-gray-500 font-dmSans">{label}</span>
  </div>
);

export default function PlacesPage() {
  return (
    <div className="bg-[#fefaf5] text-gray-900">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center">
        <Image
          src="/images/places/places-hero.jpg"
          alt="Discover Terengganu"
          fill
          sizes="100vw"
          priority
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-[#fefaf5]" />
        
        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center py-20">

        <div className="flex justify-center mb-8">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur px-4 py-2 rounded-full border border-white/30">
                <Compass size={14} className="text-[#e6c981]" />
                <span className="text-white text-xs tracking-widest uppercase font-dmSans">
                Discover Terengganu
                </span>
            </div>
        </div>
          
          <h1 className="text-5xl md:text-6xl text-white tracking-wider mb-6 font-canela leading-[1.2]">
            Top 12 Places to<br />
            <span className="text-[#e6c981]">Visit in Terengganu</span>
          </h1>
          
          <p className="text-white/85 max-w-2xl mx-auto leading-relaxed font-dmSans text-lg drop-shadow-[0_2px_12px_rgba(0,0,0,0.4)]">
            From pristine islands to cultural landmarks, discover the best of Terengganu — 
            all within reach of Ilham Penarek Homestay.
          </p>
        </div>
      </section>


    {/* Introduction */}
    <section className="max-w-5xl mx-auto px-6 pt-24 mb-[-30px]">
        <Reveal direction="up">
            <div className="text-center max-w-3xl mx-auto">

            {/* Top Divider */}
            <div className="flex justify-center mb-6">
                <div className="w-10 h-[1px] bg-[#c09b5a]" />
            </div>

            {/* Heading (important anchor) */}
            <h2 className="text-2xl md:text-3xl font-canela text-gray-900 mb-4">
                Discover the Essence of Terengganu
            </h2>

            {/* Paragraph */}
            <p className="text-gray-600 leading-relaxed font-dmSans text-base md:text-lg">
                Terengganu is a land of natural wonders and rich heritage. From pristine
                islands to quiet rainforests and centuries-old streets, each destination
                offers a distinct rhythm — all within easy reach of your stay.
            </p>

            </div>
        </Reveal>
    </section>

      {/* Places Grid */}
      <section className="max-w-6xl mx-auto px-6 py-24">
        <div className="grid md:grid-cols-2 gap-8">
          {places.map((place, index) => {
            const CategoryIcon = categoryIcons[place.category as keyof typeof categoryIcons] || MapPin;
            
            return (
              <Reveal key={place.title} direction={index % 2 === 0 ? "left" : "right"} delay={index * 0.05}>
                <article className="group h-full flex flex-col bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-500">
                  {/* Image Container */}
                  <div className="relative aspect-[4/3] overflow-hidden flex-shrink-0">
                    <Image
                      src={place.image}
                      alt={place.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    
                    {/* Number Badge */}
                    <div className="absolute top-4 left-4 bg-black/70 backdrop-blur rounded-full w-8 h-8 flex items-center justify-center">
                      <span className="text-[#e6c981] text-sm font-bold font-dmSans">{String(index + 1).padStart(2, '0')}</span>
                    </div>

                    {/* Category Badge */}
                    <div className="absolute top-4 right-4 bg-black/70 backdrop-blur rounded-full px-3 py-1.5 flex items-center gap-2">
                      <CategoryIcon size={12} className="text-[#e6c981]" />
                      <span className="text-white text-xs tracking-wider font-dmSans uppercase">{place.category}</span>
                    </div>
                    
                  </div>

                  {/* Content */}
                  <div className="flex flex-col flex-grow p-6">
                    {/* Title with Number */}
                    <div className="flex items-baseline gap-2 mb-3">
                      <span className="text-[#c09b5a] font-bold text-2xl font-dmSans">#{index + 1}</span>
                      <h2 className="text-2xl font-canela text-gray-900 group-hover:text-[#c09b5a] transition-colors duration-500 line-clamp-1">
                        {place.title}
                      </h2>
                    </div>
                    
                    {/* Description */}
                    <p className="text-gray-600 leading-relaxed font-dmSans text-sm line-clamp-3 mb-4">
                      {place.description}
                    </p>

                    {/* Meta Info */}
                    <div className="flex flex-wrap gap-x-4 gap-y-2 pt-4 pb-2 border-t border-gray-200 mt-auto">
                      <InfoBadge icon={Clock} label={place.duration} />
                      <InfoBadge icon={Star} label={`Best: ${place.bestTime}`} />
                      <InfoBadge icon={MapPin} label={place.distance} />
                      <InfoBadge icon={Navigation} label={place.howToGetThere} />
                    </div>

                    {/* Highlight */}
                    {place.highlight && (
                      <div className="mt-3 pt-4 flex items-center gap-2 border-t border-gray-200">
                        <Sparkles size={14} className="text-[#c09b5a] flex-shrink-0" />
                        <span className="text-xs text-[#c09b5a] font-dmSans tracking-wide uppercase truncate">
                          {place.highlight}
                        </span>
                      </div>
                    )}
                  </div>
                </article>
              </Reveal>
            );
          })}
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

      {/* Travel Tips */}
      <section className="bg-white py-24 text-center min-h-screen">
        <div className="max-w-4xl mx-auto px-6">
        <Reveal direction="up">
          <Sun size={28} className="mx-auto text-[#c09b5a] mb-4" />
          <h2 className="text-3xl font-canela mb-6">Travel Tips</h2>
          <div className="grid md:grid-cols-3 gap-6 mt-8">
            {[
              "🐢 Turtle season runs May–September at Rantau Abang",
              "🏝️ Island hopping best between March–October",
              "🎒 Visit Pasar Payang early morning for fresh finds",
              "📸 Best sunset photos at Masjid Kristal around 6:30 PM",
              "💰 Bring cash for island boat transfers and local markets",
              "👕 Wear modest clothing when visiting mosques",
              "🚗 Rent a car for flexibility to explore all destinations",
              "🌙 Book accommodations early during peak season (July-August)",
              "🍴 Try Keropok Lekor at Pasar Payang - a local favorite!"
            ].map((tip, i) => (
              <div key={i} className="p-6 bg-[#fefaf5] rounded-xl border border-[#e6c981]/30
                                      shadow-md hover:shadow-lg hover:border-[#e6c981] 
                                      transition-all duration-500">
                <p className="text-gray-700 font-dmSans text-sm">{tip}</p>
              </div>
            ))}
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

      {/* CTA */}
<section className="max-w-5xl mx-auto px-6 py-24 text-center min-h-screen">
  <Reveal direction="up">
    <div className="flex justify-center mb-6">
      <div className="w-10 h-[1px] bg-[#c09b5a]" />
    </div>

    <h3 className="text-3xl font-canela mb-6">
      A Thoughtfully Planned Stay
    </h3>

    <p className="text-gray-600 font-dmSans max-w-2xl mx-auto leading-relaxed mb-12">
      To truly experience Terengganu, we recommend balancing island escapes, cultural
      discoveries, and moments of quiet relaxation. Here is a simple way to structure your stay.
    </p>

    <div className="grid md:grid-cols-3 gap-8 text-left">
      {[
        {
          day: "Day 1",
          title: "Coastal Arrival",
          desc: "Settle in, explore nearby beaches, and enjoy a peaceful sunset along the coast.",
        },
        {
          day: "Day 2",
          title: "Island Experience",
          desc: "Take a boat to Pulau Redang or Perhentian for snorkelling and crystal-clear waters.",
        },
        {
          day: "Day 3",
          title: "Culture & Heritage",
          desc: "Visit Pasar Payang, Kampung Cina, and end the day at Masjid Kristal.",
        },
      ].map((item, i) => (
        <div
          key={i}
          className="p-6 bg-white rounded-xl border border-[#e6c981]/30 shadow-md 
                     hover:shadow-lg hover:border-[#e6c981] transition-all duration-500"
        >
          <p className="text-[#c09b5a] text-xs tracking-widest mb-2 font-dmSans uppercase">
            {item.day}
          </p>
          <h4 className="text-lg font-canela mb-3">{item.title}</h4>
          <p className="text-sm text-gray-600 font-dmSans leading-relaxed">
            {item.desc}
          </p>
        </div>
      ))}
    </div>

    <p className="text-xs text-gray-400 mt-12 font-dmSans tracking-wide">
      Each journey can be tailored depending on your pace and interests.
    </p>
  </Reveal>
</section>
    </div>
  );
}