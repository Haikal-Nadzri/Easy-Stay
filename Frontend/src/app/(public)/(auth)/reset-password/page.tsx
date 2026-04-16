"use client"

import React, { useState } from "react"
import { sendPasswordResetEmail } from "firebase/auth"
import { auth } from "@/lib/firebase/client"
import { useNotification } from "@/modules/ui/notificationProvider"
import ReCAPTCHA from "react-google-recaptcha"

export default function Page() {
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const { notify } = useNotification()

  const [captchaToken, setCaptchaToken] = useState<string | null>(null)

  const baseUrl =
  process.env.NEXT_PUBLIC_APP_URL || window.location.origin

  async function handleReset() {

    if (!email.trim()) {
      notify("Please enter your email.","error")
      return
    }

    setLoading(true)

    if (!captchaToken) {
      notify("Please complete the reCAPTCHA.", "warning")
      setLoading(false)
      return
    }

    try {
      await sendPasswordResetEmail(auth, email.trim(), {
        url: `${baseUrl}/signin`,
      })

      notify("If this email exists, a reset link has been sent.","success")
      setEmail("")
    } catch (e: any) {
      // Do not reveal if email exists
      notify("If this email exists, a reset link has been sent.","error")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#fafaf7]">
      <main className="mx-auto max-w-[620px] px-6 py-10 font-dmSans pt-24">
        <div className="mt-6 rounded-md border border-black/10 bg-white p-6 shadow-md">

        <h1 className="text-3xl font-canela text-black">Reset password</h1>
        <p className="mt-2 text-sm text-black/60 mb-3">
          Enter your email and we’ll send you a password reset link.
        </p>

          <div className="mt-3">
            <label className="mb-2 block text-sm text-black/70">
              Email address
            </label>

            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="you@example.com"
              className="h-11 w-full rounded-md border border-black/15 bg-black/5 px-4 text-sm text-black/80 outline-none
                         focus:border-black/25 focus:ring-2 focus:ring-black/10 mb-4"
            />
          </div>

          <ReCAPTCHA
            sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY!}
            onChange={(token) => setCaptchaToken(token)}
          />

          <div className="mt-6">
            <button
              type="button"
              onClick={handleReset}
              disabled={loading}
              className="rounded-md border border-black/10 bg-black px-4 py-2 text-sm text-white hover:bg-black/90
                         disabled:opacity-70 disabled:cursor-not-allowed hover:translate-y-[-2px]
                         transition-all duration-500"
            >
              {loading ? "Sending…" : "Send reset link"}
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}
