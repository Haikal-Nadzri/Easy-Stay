"use client";

import { useState } from "react";
import Image from "next/image";
import Reveal from "@/components/reveal";
import { useNotification } from "@/modules/ui/notificationProvider"
import { 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  MessageCircle, 
  Send, 
  Sparkles
} from "lucide-react";
import { 
         InstagramIcon, FacebookIcon, TikTokIcon, 
       } from "@/components/icons";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: ""
  });

  const { notify } = useNotification()

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isSubmitting) return;

    setIsSubmitting(true);

    try {
        const res = await fetch("/api/contact", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
        });

        const data = await res.json();

        if (!res.ok) {
        throw new Error(data.error || "Failed to send message");
        }

        setIsSubmitted(true);


        setTimeout(() => {
        setIsSubmitted(false);
        setFormData({
            name: "",
            email: "",
            message: "",
        });
        }, 3000);

    } catch (error: any) {
        console.error("Contact form error:", error);

        notify(error.message || "Failed to send message", "error");

    } finally {
        setIsSubmitting(false);
    }
    };

  return (
    <div className="bg-[#fefaf5] text-gray-900">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center">
        <Image
          src="/images/contact/contact-hero.jpg"
          alt="Contact Us"
          fill
          sizes="100vw"
          priority
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-[#fefaf5]" />
        
        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center py-20">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur px-4 py-2 rounded-full border border-white/30 mb-8">
            <MessageCircle size={14} className="text-[#e6c981]" />
            <span className="text-white text-xs tracking-widest uppercase font-dmSans">Get in Touch</span>
          </div>
          
          <h1 className="text-5xl md:text-6xl text-white tracking-wider mb-6 font-canela leading-[1.2]">
            Contact<br />
            <span className="text-[#e6c981]">Ilham Penarek Homestay</span>
          </h1>
          
          <p className="text-white/85 max-w-2xl mx-auto leading-relaxed font-dmSans text-lg">
            We'd love to hear from you. Whether you have questions about our homestay, 
            need help planning your trip, or just want to say hello.
          </p>
        </div>
      </section>

      {/* Contact Info & Form Section */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Contact Information */}
          <div className="lg:col-span-1">
            <Reveal direction="left">
              <div className="bg-white rounded-2xl shadow-lg p-8 sticky top-24">
                <h2 className="text-2xl font-canela mb-6 text-gray-900">Get in Touch</h2>
                <p className="text-gray-600 font-dmSans text-sm mb-8">
                  We typically respond within 24 hours. For urgent inquiries, please call us directly.
                </p>
                
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <MapPin size={20} className="text-[#c09b5a] mt-0.5 flex-shrink-0" />
                    <div>
                      <h3 className="font-dmSans text-sm font-semibold text-gray-900 mb-1">Address</h3>
                      <p className="text-gray-600 font-dmSans text-sm">
                        Lot 69, Jalan Penarik, Kampung Bukit Caluk,
                        21010 Permaisuri, Terengganu, Malaysia
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <Phone size={20} className="text-[#c09b5a] mt-0.5 flex-shrink-0" />
                    <div>
                      <h3 className="font-dmSans text-sm font-semibold text-gray-900 mb-1">Phone</h3>
                      <p className="text-gray-600 font-dmSans text-sm">
                        +60 13-840 6882
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <Mail size={20} className="text-[#c09b5a] mt-0.5 flex-shrink-0" />
                    <div>
                      <h3 className="font-dmSans text-sm font-semibold text-gray-900 mb-1">Email</h3>
                      <p className="text-gray-600 font-dmSans text-sm">
                        ilhampenarek@gmail.com
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <Clock size={20} className="text-[#c09b5a] mt-0.5 flex-shrink-0" />
                    <div>
                      <h3 className="font-dmSans text-sm font-semibold text-gray-900 mb-1">Office Hours</h3>
                      <p className="text-gray-600 font-dmSans text-sm">
                        Monday - Saturday: 9:00 AM - 6:00 PM
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="mt-8 pt-8 border-t border-gray-100">
                  <h3 className="font-dmSans text-sm font-semibold text-gray-900 mb-4">Follow Us</h3>
                  <div className="flex gap-4">
                    <a href="https://www.facebook.com/p/Ilham-Penarek-61573684206428/" target="_blank" className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center hover:bg-[#c09b5a] hover:text-white transition-colors duration-300">
                      <FacebookIcon className="h-6 w-6" />
                    </a>
                    <a href="https://www.instagram.com/ilhampenarek/" target="_blank" className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center hover:bg-[#c09b5a] hover:text-white transition-colors duration-300">
                      <InstagramIcon className="h-6 w-6" />
                    </a>
                    <a href="https://www.tiktok.com/@ilhampenarek" target="_blank" className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center hover:bg-[#c09b5a] hover:text-white transition-colors duration-300">
                      <TikTokIcon className="h-6 w-6" />
                    </a>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
          
          {/* Contact Form */}
          <div className="lg:col-span-2">
            <Reveal direction="right">
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <h2 className="text-2xl font-canela mb-2 text-gray-900">Send Us a Message</h2>
                <p className="text-gray-600 font-dmSans text-sm mb-8">
                  Fill out the form below and we'll get back to you as soon as possible.
                </p>
                
                {isSubmitted ? (
                  <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center">
                    <Sparkles size={32} className="mx-auto text-green-600 mb-3" />
                    <h3 className="text-xl font-canela text-green-800 mb-2">Message Sent!</h3>
                    <p className="text-green-700 font-dmSans text-sm">
                      Thank you for reaching out. We'll respond to your inquiry shortly.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                      <label htmlFor="name" className="block text-sm font-dmSans font-semibold text-gray-700 mb-2">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-[#c09b5a] focus:ring-1 focus:ring-[#c09b5a] transition-colors font-dmSans text-sm"
                        placeholder="John Doe"
                      />
                    </div>
                    
                    <div>
                      <label htmlFor="email" className="block text-sm font-dmSans font-semibold text-gray-700 mb-2">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-[#c09b5a] focus:ring-1 focus:ring-[#c09b5a] transition-colors font-dmSans text-sm"
                        placeholder="john@example.com"
                      />
                    </div>
                    
                    <div>
                      <label htmlFor="message" className="block text-sm font-dmSans font-semibold text-gray-700 mb-2">
                        Message *
                      </label>
                      <textarea
                        id="message"
                        name="message"
                        required
                        rows={6}
                        value={formData.message}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-[#c09b5a] focus:ring-1 focus:ring-[#c09b5a] transition-colors font-dmSans text-sm resize-none"
                        placeholder="Tell us about your travel plans, questions, or special requests..."
                      />
                    </div>
                    
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-[#1e2a2e] text-white py-3 rounded-md
                                 bg-[linear-gradient(90deg,#c09b5a,#e6c981,#c09b5a)]
                                 bg-[length:200%_100%] transition-all duration-700 ease-in-out
                                 shadow-md hover:shadow-lg
                                 bg-right hover:bg-left 
                                 transition-all duration-500 font-dmSans text-sm tracking-wide flex items-center 
                                 justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? (
                        "Sending..."
                      ) : (
                        <>
                          Send Message
                          <Send size={16} className="group-hover:translate-x-1 transition-transform duration-500" />
                        </>
                      )}
                    </button>
                    
                    <p className="text-xs text-gray-400 font-dmSans text-center mt-4">
                      By submitting this form, you agree to our privacy policy.
                    </p>
                  </form>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}