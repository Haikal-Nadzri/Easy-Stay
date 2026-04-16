"use client"

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react"
import { createPortal } from "react-dom"

export type Variant = "success" | "error" | "warning" | "info"

type Notification = {
  id: number
  message: string
  variant: Variant
  duration: number
}

type NotificationContextType = {
  notify: (message: string, variant?: Variant, duration?: number) => void
}

const NotificationContext = createContext<NotificationContextType | null>(null)

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    console.log("NotificationProvider mounted")
  }, [])

  const notify = useCallback(
    (message: string, variant: Variant = "success", duration = 5000) => {
      const id = Date.now()

      setNotifications((prev) => {
        const next = [...prev, { id, message, variant, duration }]
        return next.slice(-3) // max 3 stacked
      })
    },
    []
  )

  const remove = useCallback((id: number) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id))
  }, [])

  // Toast container with centered positioning
  const toastContainer = (
    <div 
      style={{
        position: 'fixed',
        top: '24px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 999999,
        width: '380px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        pointerEvents: 'none',
      }}
    >
      {notifications.map((n) => (
        <div key={n.id} style={{ pointerEvents: 'auto' }}>
          <Toast {...n} onClose={() => remove(n.id)} />
        </div>
      ))}
    </div>
  )

  return (
    <NotificationContext.Provider value={{ notify }}>
      {children}
      {mounted && createPortal(toastContainer, document.body)}
    </NotificationContext.Provider>
  )
}

function Toast({
  message,
  variant,
  duration,
  onClose,
}: {
  message: string
  variant: Variant
  duration: number
  onClose: () => void
}) {
  const [progress, setProgress] = useState(100)
  const [hovered, setHovered] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current)

    if (hovered) return

    const step = 100 / (duration / 40)

    intervalRef.current = setInterval(() => {
      setProgress((prev) => Math.max(prev - step, 0))
    }, 40)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [hovered, duration])

  useEffect(() => {
    if (progress <= 0) onClose()
  }, [progress, onClose])

  // Variant styles using inline CSS only
  const variantStyles = {
    success: {
      borderColor: "#10b981",
      textColor: "#047857",
      progressColor: "#10b981",
      iconBg: "rgba(16,185,129,0.12)",
    },
    error: {
      borderColor: "#ef4444",
      textColor: "#b91c1c",
      progressColor: "#ef4444",
      iconBg: "rgba(239,68,68,0.12)",
    },
    warning: {
      borderColor: "#f59e0b",
      textColor: "#b45309",
      progressColor: "#f59e0b",
      iconBg: "rgba(245,158,11,0.12)",
    },
    info: { // Add this
      borderColor: "#3b82f6",
      textColor: "#1e40af",
      progressColor: "#3b82f6",
      iconBg: "rgba(59,130,246,0.12)",
  },
  }[variant]

  return (
    <div
      role="alert"
      aria-live="polite"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "relative",
        overflow: "hidden",
        borderRadius: "8px",
        border: `1px solid ${variantStyles.borderColor}`,
        backgroundColor: "#ffffff",
        padding: "16px 20px",
        boxShadow: "0 20px 40px rgba(0,0,0,0.08)",
        fontSize: "14px",
        fontFamily: "DM Sans, sans-serif",
        color: variantStyles.textColor,
        transition: "all 300ms ease",
      }}
    >
      {/* Close Button */}
      <button
        onClick={onClose}
        style={{
          position: "absolute",
          top: "10px",
          right: "12px",
          background: "none",
          border: "none",
          cursor: "pointer",
          fontSize: "12px",
          color: "#6b7280",
        }}
      >
        ✕
      </button>

      <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
        {/* Icon */}
        <div
          style={{
            width: "28px",
            height: "28px",
            borderRadius: "50%",
            backgroundColor: variantStyles.iconBg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 600,
            fontSize: "13px",
          }}
        >
          {variant === "success" ? "✓" : variant === "error" ? "✕" : "!"}
        </div>

        {/* Message */}
        <div style={{ flex: 1 }}>{message}</div>
      </div>

      {/* Progress Bar */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          height: "3px",
          width: "100%",
          backgroundColor: "rgba(0,0,0,0.05)",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${progress}%`,
            backgroundColor: variantStyles.progressColor,
            transition: "width 75ms linear",
          }}
        />
      </div>
    </div>
  )
}

export function useNotification() {
  const ctx = useContext(NotificationContext)
  if (!ctx) throw new Error("useNotification must be used inside NotificationProvider")
  return ctx
}