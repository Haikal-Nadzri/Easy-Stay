"use client";

import { useState } from "react";
import Image from "next/image";
import Reveal from "@/components/reveal";
import {
  ChevronDown,
  ChevronUp,
  Home,
  Waves,
  Clock,
  Users,
  Car,
  Wifi,
  Coffee,
  MapPin,
  Phone,
  Mail,
  Calendar,
  Star,
  HelpCircle,
  MessageCircle,
} from "lucide-react";

interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

const faqs: FAQItem[] = [
  // General
  {
    question: "What time is check-in and check-out?",
    answer: "Check-in time is from 3:00 PM onwards, and check-out is by 12:00 PM. Early check-in or late check-out may be arranged upon request, subject to availability.",
    category: "General",
  },
  {
    question: "Is there parking available?",
    answer: "Yes, complimentary parking is available on-site for all guests. The parking area is secure and well-lit.",
    category: "General",
  },
  {
    question: "Does the homestay have WiFi?",
    answer: "Yes, high-speed WiFi is available throughout the property free of charge. Perfect for those who need to stay connected or stream entertainment.",
    category: "General",
  },
  {
    question: "Is the homestay family-friendly?",
    answer: "Absolutely! Ilham Penarek Homestay is designed with families in mind. We welcome children of all ages and offer family-sized accommodations. Extra beds can be arranged upon request.",
    category: "General",
  },

  // Accommodation
  {
    question: "What types of rooms do you offer?",
    answer: "We offer Standard Cabins (max 3 pax), Premium Houses (max 4 pax), and Executive Houses (max 6 pax). Each unit is thoughtfully designed with modern comforts while maintaining a cozy, homely atmosphere.",
    category: "Accommodation",
  },
  {
    question: "Are there kitchen facilities?",
    answer: "Yes, our Premium and Executive units come with basic kitchen facilities including a mini-fridge, electric kettle, and dining area. Standard cabins include an electric kettle and basic amenities.",
    category: "Accommodation",
  },
  {
    question: "Is air conditioning provided?",
    answer: "All units are fully air-conditioned to ensure your comfort during your stay, especially during the warmer months.",
    category: "Accommodation",
  },

  // Activities & Tours
  {
    question: "Do you offer island tours?",
    answer: "Yes! We're excited to announce our upcoming Redang Island Day Trip packages. These include visits to 7 stunning checkpoints including Little Maldives, Nemo Point, Turtle Point, and more. Stay tuned for the launch announcement!",
    category: "Activities",
  },
  {
    question: "Can I arrange snorkelling trips?",
    answer: "Absolutely. Our island packages include snorkelling equipment and guided tours. We also offer private boat charters for those who prefer a more exclusive experience.",
    category: "Activities",
  },
  {
    question: "Are there nearby attractions?",
    answer: "Ilham Penarek Homestay is strategically located near many attractions including Pantai Batu Burok (15 min), Pasar Payang (20 min), Masjid Kristal (25 min), and various islands like Pulau Redang and Pulau Perhentian accessible by boat.",
    category: "Activities",
  },

  // Food & Dining
  {
    question: "Is breakfast included?",
    answer: "Breakfast is included with all our packages. We serve traditional Malaysian breakfast options including nasi lemak, roti canai, and local kuih. Special dietary requests can be accommodated with prior notice.",
    category: "Food",
  },
  {
    question: "Are there restaurants nearby?",
    answer: "Yes, there are several local eateries and restaurants within a short drive. Our staff is happy to recommend their favorite spots for authentic Terengganu cuisine.",
    category: "Food",
  },
  {
    question: "Can I cook my own meals?",
    answer: "Yes, kitchen facilities are available in our Premium and Executive units. Basic cooking utensils and equipment are provided. Grocery stores are located nearby for your convenience.",
    category: "Food",
  },

  // Policies
  {
    question: "What is your cancellation policy?",
    answer: "Free cancellation up to 7 days before arrival. Cancellations within 7 days of arrival may incur a charge. Please contact us directly for special circumstances.",
    category: "Policies",
  },
  {
    question: "Is smoking allowed?",
    answer: "Smoking is not permitted inside the units. Designated smoking areas are available outdoors.",
    category: "Policies",
  },
  {
    question: "Are pets allowed?",
    answer: "Unfortunately, pets are not allowed at the homestay to ensure the comfort and safety of all our guests.",
    category: "Policies",
  },

  // Transportation
  {
    question: "Do you offer airport transfers?",
    answer: "Yes, airport transfers can be arranged upon request for an additional fee. Please let us know your flight details at least 24 hours in advance.",
    category: "Transportation",
  },
  {
    question: "How do I get to the homestay?",
    answer: "Ilham Penarek Homestay is located in Penarek, Terengganu. By car, it's approximately 20 minutes from Kuala Terengganu city center. We can provide detailed directions upon booking confirmation.",
    category: "Transportation",
  },
];

const categories = ["All", "General", "Accommodation", "Activities", "Food", "Policies", "Transportation"];

const categoryIcons = {
  General: HelpCircle,
  Accommodation: Home,
  Activities: Waves,
  Food: Coffee,
  Policies: Clock,
  Transportation: Car,
};

export default function FAQPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const filteredFaqs = activeCategory === "All"
    ? faqs
    : faqs.filter(faq => faq.category === activeCategory);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="bg-[#fefaf5] text-gray-900">

      {/* HERO SECTION */}
      <section className="relative min-h-[70vh] flex items-center bg-gradient-to-br from-[#1e2a2e] to-[#2a3a3f]">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-[url('/images/pattern-bg.png')] bg-repeat" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center py-20">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur px-4 py-2 rounded-full border border-white/30 mb-8">
            <HelpCircle size={14} className="text-[#e6c981]" />
            <span className="text-white text-xs tracking-widest uppercase font-dmSans">
              Got Questions?
            </span>
          </div>

          <h1 className="text-5xl md:text-7xl text-white tracking-wider mb-6 font-canela leading-[1.2]">
            Frequently Asked
            <span className="block text-[#e6c981] mt-2">Questions</span>
          </h1>

          <p className="text-white/85 max-w-2xl mx-auto leading-relaxed font-dmSans text-lg drop-shadow-[0_2px_12px_rgba(0,0,0,0.4)]">
            Everything you need to know about your stay at Ilham Penarek Homestay.
            Can't find what you're looking for? Reach out to us directly.
          </p>
        </div>
      </section>

      {/* CATEGORY FILTER */}
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-8">
        <Reveal direction="up">
          <div className="flex flex-wrap justify-center gap-3">
            {categories.map((category) => {
              const Icon = categoryIcons[category as keyof typeof categoryIcons] || HelpCircle;
              const isActive = activeCategory === category;
              
              return (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`
                    flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-dmSans
                    transition-all duration-500
                    ${isActive 
                      ? "bg-[#1e2a2e] text-white shadow-md" 
                      : "bg-white text-gray-600 hover:bg-[#e6c981]/10 hover:text-[#c09b5a] border border-gray-200"
                    }
                  `}
                >
                  <Icon size={14} />
                  <span>{category}</span>
                </button>
              );
            })}
          </div>
        </Reveal>
      </section>

      {/* FAQ ACCORDION */}
      <section className="max-w-3xl mx-auto px-6 py-12 pb-24">
        <div className="space-y-4">
          {filteredFaqs.map((faq, index) => (
            <Reveal key={index} direction="up" delay={index * 0.03}>
              <div 
                className={`
                  bg-white rounded-2xl border transition-all duration-500 overflow-hidden
                  ${openIndex === index 
                    ? "border-[#e6c981] shadow-lg" 
                    : "border-gray-100 hover:border-[#e6c981]/50 hover:shadow-md"
                  }
                `}
              >
                {/* Question Button */}
                <button
                  onClick={() => toggleFAQ(index)}
                  className="w-full text-left p-6 flex items-center justify-between gap-4 group"
                >
                  <div className="flex items-start gap-4">
                    <div className={`
                      w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5
                      transition-all duration-500
                      ${openIndex === index 
                        ? "bg-[#e6c981] text-[#1e2a2e]" 
                        : "bg-[#e6c981]/10 text-[#c09b5a] group-hover:bg-[#e6c981]/20"
                      }
                    `}>
                      <HelpCircle size={16} />
                    </div>
                    <h3 className={`
                      font-canela text-lg md:text-xl transition-colors duration-500
                      ${openIndex === index ? "text-[#c09b5a]" : "text-gray-800"}
                    `}>
                      {faq.question}
                    </h3>
                  </div>
                  <div className="shrink-0">
                    {openIndex === index ? (
                      <ChevronUp size={20} className="text-[#c09b5a]" />
                    ) : (
                      <ChevronDown size={20} className="text-gray-400 group-hover:text-[#c09b5a] transition-colors" />
                    )}
                  </div>
                </button>

                {/* Answer Panel */}
                <div 
                  className={`
                    overflow-hidden transition-all duration-500 ease-in-out
                    ${openIndex === index ? "max-h-96" : "max-h-0"}
                  `}
                >
                  <div className="px-6 pb-6 pt-0">
                    <div className="pl-12">
                      <div className="w-12 h-px bg-gradient-to-r from-[#e6c981] to-transparent mb-4" />
                      <p className="text-gray-600 font-dmSans leading-relaxed">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        {/* No Results */}
        {filteredFaqs.length === 0 && (
          <div className="text-center py-16">
            <HelpCircle size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 font-dmSans">No questions found in this category.</p>
          </div>
        )}
      </section>

      {/* STILL HAVE QUESTIONS */}
      <section className="relative bg-[#1e2a2e] py-20">
        <div className="absolute inset-0 opacity-10">
          <Image
            src="/images/pattern-bg.png"
            alt=""
            fill
            sizes="100vw"
            className="object-cover"
          />
        </div>

        <div className="relative z-10 max-w-3xl mx-auto px-6 text-center">
          <Reveal direction="up">
            <MessageCircle size={32} className="mx-auto text-[#e6c981] mb-6" />
            <h2 className="text-3xl md:text-4xl font-canela text-white mb-4">
              Still Have Questions?
            </h2>
            <p className="text-white/60 mb-8 font-dmSans max-w-md mx-auto">
              We're here to help. Reach out to us and we'll get back to you within 24 hours.
            </p>

            <div className="flex flex-wrap justify-center gap-4">
              <a
                href="tel:+60138406882"
                className="inline-flex items-center gap-2 px-6 py-3 bg-white/10 backdrop-blur text-white rounded-full hover:bg-[#e6c981] hover:text-[#1e2a2e] transition-all duration-500 font-dmSans text-sm group"
              >
                <Phone size={16} className="group-hover:scale-110 transition" />
                Call Us
              </a>
              <a
                href="mailto:ilhampenarek@gmail.com"
                className="inline-flex items-center gap-2 px-6 py-3 bg-white/10 backdrop-blur text-white rounded-full hover:bg-[#e6c981] hover:text-[#1e2a2e] transition-all duration-500 font-dmSans text-sm group"
              >
                <Mail size={16} className="group-hover:scale-110 transition" />
                Email Us
              </a>
              <a
                href="/contact"
                className="inline-flex items-center gap-2 px-6 py-3 bg-white/10 backdrop-blur text-white rounded-full hover:bg-[#e6c981] hover:text-[#1e2a2e] transition-all duration-500 font-dmSans text-sm group"
              >
                <MessageCircle size={16} className="group-hover:scale-110 transition" />
                Contact Form
              </a>
            </div>

            <div className="mt-12 pt-8 border-t border-white/10">
              <div className="flex items-center justify-center gap-6 text-sm text-white/40 font-dmSans">
                <div className="flex items-center gap-2">
                  <Clock size={12} />
                  <span>Response within 24h</span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

    </div>
  );
}