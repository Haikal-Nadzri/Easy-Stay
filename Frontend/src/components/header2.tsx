"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import UserMenu from "@/components/user-menu";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 80);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
        className="fixed top-0 left-0 w-full z-50 
                   backdrop-blur-md shadow-lg bg-[#1e3b2f]/90"
        >
        <nav className="max-w-7xl mx-auto px-6 h-20 flex items-center">
            
            <div className="flex-1">
            <Link href="/" className="inline-flex items-center -translate-x-16">
                <Image
                src="/images/ilham-penarek-logo-light.svg"
                alt="Ilham Penarek Homestay"
                width={300}
                height={80}
                priority
                className="
                    h-20
                    w-20
                    object-contain
                    origin-left
                    scale-x-[1.4]
                    scale-y-[1.4]
                "
                />
            </Link>
            </div>

            {/* Center: Navigation */}
            <ul className="hidden md:flex space-x-10 text-md uppercase font-semibold tracking-wider text-white">
            {["Home", "Homestays", "Packages", "Activities", "About", "Contact"].map((item) => (
                <li key={item}>
                <Link
                    href={item === "Home" ? "/" : `/${item.toLowerCase()}`}
                    className="
                        relative font-dmSans transition-colors hover:text-primary
                        after:absolute after:left-0 after:-bottom-1
                        after:h-[1px] after:w-full after:bg-primary
                        after:origin-left after:scale-x-0
                        after:transition-transform after:duration-500
                        hover:after:scale-x-100
                        "
                >
                    {item}
                </Link>
                </li>
            ))}
            </ul>

            <UserMenu />
        </nav>
      </header>
  );
}
