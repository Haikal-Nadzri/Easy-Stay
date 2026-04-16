"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import UserMenu from "@/components/user-menu";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 80);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navItems = [
    "Home",
    "Homestays",
    "Packages",
    "Activities",
    "About",
    "Contact",
  ];

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${
        scrolled
          ? "backdrop-blur-md shadow-lg bg-[#1e3b2f]/50"
          : "bg-transparent"
      }`}
    >
      <nav className="max-w-7xl mx-auto px-6 h-20 flex items-center">
        
        {/* Logo */}
        <div className="flex-1">
          <Link href="/" className="inline-flex items-center -translate-x-16">
            <Image
              src="/images/ilham-penarek-logo-light.svg"
              alt="Ilham Penarek Homestay"
              width={300}
              height={80}
              priority
              className="h-20 w-20 object-contain origin-left scale-x-[1.4] scale-y-[1.4]"
            />
          </Link>
        </div>

        {/* Navigation */}
        <ul className="hidden md:flex space-x-10 text-md uppercase font-semibold tracking-wider text-white">
          {navItems.map((item) => {
            const href = item === "Home" ? "/" : `/${item.toLowerCase()}`;

            const isActive =
              href === "/"
                ? pathname === "/"
                : pathname.startsWith(href);

            return (
              <li key={item}>
                <Link
                  href={href}
                  className={`
                    relative font-dmSans transition-colors

                    ${
                      isActive
                        ? "text-primary font-semibold"
                        : "text-white hover:text-primary"
                    }

                    after:absolute after:left-0 after:-bottom-1
                    after:h-[1px] after:w-full after:bg-primary
                    after:origin-left after:transition-transform after:duration-300

                    ${
                      isActive
                        ? "after:scale-x-100"
                        : "after:scale-x-0 hover:after:scale-x-100"
                    }
                  `}
                >
                  {item}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* User Menu */}
        <UserMenu />
      </nav>
    </header>
  );
}