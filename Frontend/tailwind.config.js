/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx}",
    "./src/components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      keyframes: {
        // existing
        zoom: {
          "0%": { transform: "scale(1)" },
          "100%": { transform: "scale(1.1)" },
        },
        scroll: {
          "0%": { opacity: 0, transform: "translateY(0)" },
          "50%": { opacity: 1 },
          "100%": { opacity: 0, transform: "translateY(12px)" },
        },
        fadeUp: {
          "0%": { opacity: 0, transform: "translateY(40px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        arrowFloat: {
          "0%, 100%": { transform: "translateX(0)" },
          "50%": { transform: "translateX(6px)" },
        },
        pulseHorizontal: {
          '0%, 100%': { transform: 'translateX(0)' },
          '50%': { transform: 'translateX(6px)' },
        },
      },
      animation: {
        // existing
        zoom: "zoom 4s ease-in-out forwards",
        scroll: "scroll 2s infinite",
        fadeUp: "fadeUp 1s ease-out forwards",
        arrowFloat: "arrowFloat 2.2s ease-in-out infinite",
        pulseHorizontal: 'pulseHorizontal 1.5s infinite',

        // NEW: luxury animations (slow, heavy, cinematic)
        fadeIn: "fadeIn 0.7s cubic-bezier(0.16,1,0.3,1) both",
        fadeUpSoft: "fadeUpSoft 0.8s cubic-bezier(0.16,1,0.3,1) both",
        slowFloat: "slowFloat 9s cubic-bezier(0.16,1,0.3,1) infinite",
        lightSweep: "lightSweep 10s cubic-bezier(0.16,1,0.3,1) infinite",
        shimmer: "shimmer 2.6s cubic-bezier(0.16,1,0.3,1) infinite",
        ctaSheen: "ctaSheen 1.6s cubic-bezier(0.16,1,0.3,1) infinite",
      },

      colors: {
        primary: "#e6c981",
        secondary: "#c09b5a",
        tertiary: "#e6c981",
        accent: "#1f3d2b",
        muted: "#9fb3a7",
      },
      fontFamily: {
        dmSans: ["var(--font-dm-sans)"],
        canela: ["var(--font-canela)"],
      },
    },
  },
  plugins: [require("@tailwindcss/line-clamp")],
};

module.exports = config;
