// components/Footer.tsx
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

import { 
         InstagramIcon, FacebookIcon, TikTokIcon, 
         EmailIcon, PhoneIcon, LocationIcon,
         InstagramTrueIcon, FacebookTrueIcon, TikTokTrueIcon
       } from "@/components/icons";

export default function Footer() {
  return (
    <footer className="relative bg-[#0b0f10] text-white">
      {/* Subtle vignette */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(1000px_500px_at_50%_0%,rgba(255,255,255,0.06),transparent_60%)]" />

      <div className="relative mx-auto max-w-6xl px-6 py-16">
        {/* Top grid */}
        <div className="grid gap-12 md:grid-cols-3">
          
          {/* Brand */}
          <div className="justify-self-start -translate-y-8">
            <Link href="/" className="inline-flex">
              <Image
                src="/images/ilham-penarek-logo-light.svg"
                alt="Ilham Penarek Homestay"
                width={420}
                height={120}
                priority
                className="h-40 w-40 object-contain origin-left scale-x-[1.4] scale-y-[1.4]"
              />
            </Link>

            <p className="ml-2 max-w-sm text-sm leading-relaxed text-white/70">
              A private coastal retreat in Terengganu.
            </p>
          </div>

          {/* Contact */}
          <div className="translate-x-1/3">
            <h4 className="font-canela text-3xl tracking-wider">Contact Us</h4>

            <ul className="mt-6 space-y-4 text-sm font-dmSans text-white/70">
              <li className="group flex items-start gap-3">
                <span className="flex h-5 w-5 items-center justify-center">
                  <EmailIcon className="h-4 w-4 text-white/70 group-hover:text-white" />
                </span>
                <a
                  href="mailto:ilhampenarek@gmail.com"
                  className="transition group-hover:text-white"
                >
                  ilhampenarek@gmail.com
                </a>
              </li>

              <li className="group flex items-start gap-3">
                <span className="flex h-5 w-5 items-center justify-center">
                  <PhoneIcon className="h-4 w-4 text-white/70 group-hover:text-white" />
                </span>
                <a
                  href="tel:+60138406882"
                  className="transition group-hover:text-white"
                >
                  +60 13 840 6882
                </a>
              </li>

              <li className="group flex items-start gap-3">
                <span className="flex h-5 w-5 items-center justify-center pt-[2px]">
                  <LocationIcon className="h-4 w-4 text-white/70 group-hover:text-white" />
                </span>
                <a
                  href="https://maps.app.goo.gl/ywuqFx3WL9kYP2mZ8"
                  target="_blank"
                  rel="noreferrer"
                  className="transition group-hover:text-white"
                >
                  Lot 69, Jalan Penarik, Kampung Bukit Chalok, 22100, Permaisuri, Terengganu
                </a>
              </li>
            </ul>
          </div>

          {/* Social */}
          <div className="justify-self-end">
            <h4 className="font-canela text-3xl tracking-wider">Get Social</h4>

            <div className="mt-6 flex items-center gap-4">
              <a
                href="https://www.instagram.com/ilhampenarek/"
                target="_blank"
                rel="noreferrer"
                className="group relative h-[30px] w-[30px]"
                aria-label="Instagram"
              >
                <InstagramIcon className="absolute inset-0 h-[30px] w-[30px] text-white/70 transition-opacity duration-300 group-hover:opacity-0" />
                <InstagramTrueIcon className="absolute inset-0 h-[30px] w-[30px] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              </a>

              <a
                href="https://www.facebook.com/p/Ilham-Penarek-61573684206428/"
                target="_blank"
                rel="noreferrer"
                className="group relative h-[30px] w-[30px]"
                aria-label="Facebook"
              >
                <FacebookIcon className="absolute inset-0 h-[30px] w-[30px] text-white/70 transition-opacity duration-300 group-hover:opacity-0" />
                <FacebookTrueIcon className="absolute inset-0 h-[30px] w-[30px] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              </a>

              <a
                href="https://www.tiktok.com/@ilhampenarek"
                target="_blank"
                rel="noreferrer"
                className="group relative h-[30px] w-[30px]"
                aria-label="TikTok"
              >
                <TikTokIcon className="absolute inset-0 h-[30px] w-[30px] text-white/70 transition-opacity duration-300 group-hover:opacity-0" />
                <TikTokTrueIcon className="absolute inset-0 h-[30px] w-[30px] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              </a>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="mt-14 h-px w-full bg-white/40" />

        {/* Bottom row */}
        <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <nav className="flex flex-wrap gap-x-8 gap-y-3 text-sm text-white/70">
            <Link className="transition hover:text-white" href="/privacy">
              Privacy Policy
            </Link>
            <Link className="transition hover:text-white" href="/terms">
              Terms of Use
            </Link>
            <Link className="transition hover:text-white" href="/rules">
              Guest Policy and House Rules
            </Link>
            <Link className="transition hover:text-white" href="/FAQ">
              Frequently Asked Questions
            </Link>
          </nav>

          <p className="text-sm text-white/60">
            © {new Date().getFullYear()} Ilham Penarek Homestay
          </p>
        </div>
      </div>
    </footer>
  );
}








