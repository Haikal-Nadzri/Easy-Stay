// components/LoadingSpinner.tsx
"use client"

import Typed from "typed.js"
import { useEffect, useRef } from "react"

interface LoadingSpinnerProps {
  message?: string
  fullScreen?: boolean
}

export default function LoadingSpinner({
  message = "Discovering paradise...",
  fullScreen = true,
}: LoadingSpinnerProps) {
  const el = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const typed = new Typed(el.current, {
      strings: [message],
      typeSpeed: 80,
      backSpeed: 40,
      loop: true,
      cursorChar: "|",
    })

    return () => typed.destroy()
  }, [message])

  const containerClasses = fullScreen
    ? "min-h-screen bg-gradient-to-b from-[#faf8f3] to-white flex items-center justify-center"
    : "py-20 bg-gradient-to-b from-[#faf8f3] to-white flex items-center justify-center"

  return (
    <div className={containerClasses}>
      <div className="text-center flex flex-col items-center">

        {/* Spinner container */}
        <div className="relative flex items-center justify-center">

          {/* Soft pulse ring */}
          <div className="absolute w-28 h-28 rounded-full bg-[#e6c981]/20 animate-ping"></div>

          {/* Main spinner */}
          <div className="w-20 h-20 rounded-full border-[3px] border-[#e8d4a2] border-t-[#c5a46d] animate-spin shadow-[0_0_20px_rgba(197,164,109,0.35)]"></div>

        </div>

        {/* Loading text */}
        <div className="h-8 mt-6">
          <span
            ref={el}
            className="text-[#7a6a4f] text-sm tracking-[0.25em] font-light font-dmSans"
          />
        </div>

      </div>
    </div>
  )
}