"use client";

import Link from "next/link";

export default function WhatsAppFloating() {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 ">
      {/* Text bubble */}
      <div
        className="hidden md:block rounded-md bg-white px-4 py-2 text-sm 
                   font-dmSans text-black shadow-lg border border-black/20"
      >
        Need Help?
        <br />
        <span className="font-semibold">Chat with us</span>
      </div>

      {/* WhatsApp button */}
      <Link
        href="https://wa.me/60138406882"
        target="_blank"
        aria-label="Chat on WhatsApp"
        className="flex h-14 w-14 items-center justify-center rounded-full
                   bg-[#25D366] text-white shadow-xl
                   transition-transform duration-300 hover:scale-105"
      >
        {/* WhatsApp icon (SVG) */}
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 2C6.48 2 2 6.27 2 11.55c0 2.02.66 3.89 1.8 5.43L2 22l5.2-1.64A10.28 10.28 0 0 0 12 21c5.52 0 10-4.27 10-9.45S17.52 2 12 2zm0 17.2c-1.6 0-3.16-.44-4.5-1.26l-.32-.2-3.08.97.99-2.92-.21-.3a7.57 7.57 0 0 1-1.23-4.04c0-4.16 3.6-7.55 8.35-7.55s8.35 3.39 8.35 7.55-3.6 7.55-8.35 7.55zm4.58-5.74c-.25-.12-1.47-.7-1.7-.78-.23-.08-.4-.12-.57.12-.17.25-.65.78-.8.94-.15.17-.3.19-.55.06-.25-.12-1.05-.38-2-.9-.74-.4-1.24-.9-1.38-1.15-.15-.25-.02-.38.11-.5.11-.11.25-.28.38-.42.12-.14.17-.23.25-.38.08-.15.04-.28-.02-.4-.06-.12-.57-1.33-.78-1.82-.21-.5-.42-.43-.57-.44h-.49c-.17 0-.44.06-.67.28-.23.23-.88.85-.88 2.07s.9 2.4 1.02 2.56c.12.17 1.77 2.67 4.29 3.74.6.25 1.07.4 1.43.51.6.19 1.15.16 1.58.1.48-.07 1.47-.58 1.68-1.13.21-.55.21-1.02.15-1.13-.06-.11-.23-.17-.48-.28z" />
        </svg>
      </Link>
    </div>
  );
}
