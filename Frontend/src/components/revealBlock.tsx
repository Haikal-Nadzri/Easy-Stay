import React from "react"
import { useReveal } from "@/hooks/useReveal"

type RevealBlockProps = {
  children: React.ReactNode

  /** Tailwind animation class (default: fade up) */
  animation?: string

  /** Delay in ms (example: 200, 400) */
  delay?: number

  /** Reveal only once (default: true) */
  once?: boolean

  /** Optional wrapper class */
  className?: string
}

export default function RevealBlock({
  children,
  animation = "animate-fadeUp",
  delay = 0,
  once = true,
  className = "",
}: RevealBlockProps) {
  const { ref, visible } = useReveal({ once })

  return (
    <div
      ref={ref}
      className={`
        ${visible ? animation : "opacity-0"}
        ${className}
      `}
      style={{
        animationDelay: visible ? `${delay}ms` : undefined,
      }}
    >
      {children}
    </div>
  )
}
