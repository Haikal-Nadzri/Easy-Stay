"use client"

import React, { useEffect, useMemo, useRef, useState } from "react"
import {
  multiFactor,
  PhoneAuthProvider,
  PhoneMultiFactorGenerator,
  RecaptchaVerifier,
  EmailAuthProvider,
  reauthenticateWithCredential,
} from "firebase/auth"
import { auth } from "@/lib/firebase/client"
import { useAuth } from "@/modules/auth/authProvider"
import PhoneInput, { isValidPhoneNumber } from "react-phone-number-input"
import "react-phone-number-input/style.css"
import { useNotification } from "@/modules/ui/notificationProvider"

function withTimeout<T>(p: Promise<T>, ms = 20000) {
  return Promise.race<T>([
    p,
    new Promise<T>((_, rej) => setTimeout(() => rej(new Error("OTP request timed out.")), ms)),
  ])
}

export default function Page() {
  const { firebaseUser } = useAuth()
  const { notify } = useNotification()

  const [reauthPassword, setReauthPassword] = useState("")
  const [needsReauth, setNeedsReauth] = useState(false)

  const [phone, setPhone] = useState("")
  const [code, setCode] = useState("")
  const [verificationId, setVerificationId] = useState<string | null>(null)

  const phoneValid = useMemo(() => {
  if (!phone) return false
  try {
    return isValidPhoneNumber(phone)
  } catch {
    return false
  }
}, [phone])


  const [loading, setLoading] = useState(false)

  // Resend cooldown
  const RESEND_COOLDOWN = 60
  const [cooldown, setCooldown] = useState(0)

  // Attempt limiting
  const MAX_OTP_ATTEMPTS = 5
  const LOCKOUT_SECONDS = 300 // 5 minutes
  const [otpAttempts, setOtpAttempts] = useState(0)
  const [lockUntil, setLockUntil] = useState<number | null>(null)
  const [lockRemaining, setLockRemaining] = useState(0)

  const recaptchaRef = useRef<RecaptchaVerifier | null>(null)
  const reloadTimerRef = useRef<number | null>(null)

  const mfaEnabled = useMemo(() => {
    return firebaseUser ? (multiFactor(firebaseUser).enrolledFactors?.length || 0) > 0 : false
  }, [firebaseUser])

  const otpSent = !!verificationId
  const canResend = otpSent && cooldown === 0
  const otpButtonDisabled = loading || needsReauth || (otpSent && !canResend)

  // Cooldown tick
  useEffect(() => {
    if (cooldown <= 0) return
    const t = window.setInterval(() => {
      setCooldown((c) => (c > 0 ? c - 1 : 0))
    }, 1000)
    return () => window.clearInterval(t)
  }, [cooldown])

  // Lockout tick
  useEffect(() => {
    if (!lockUntil) return
    const tick = () => {
      const left = Math.max(0, Math.ceil((lockUntil - Date.now()) / 1000))
      setLockRemaining(left)
      if (left === 0) setLockUntil(null)
    }
    tick()
    const t = window.setInterval(tick, 1000)
    return () => window.clearInterval(t)
  }, [lockUntil])

  // Cleanup reload timer on unmount
  useEffect(() => {
    return () => {
      if (reloadTimerRef.current) window.clearTimeout(reloadTimerRef.current)
    }
  }, [])

  function reloadSoon(ms = 1600) {
    if (reloadTimerRef.current) window.clearTimeout(reloadTimerRef.current)
    reloadTimerRef.current = window.setTimeout(() => {
      window.location.reload()
    }, ms)
  }

  function isLocked() {
    return lockUntil !== null && Date.now() < lockUntil
  }

  function resetOtpFailures() {
    setOtpAttempts(0)
    setLockUntil(null)
    setLockRemaining(0)
  }

  function registerOtpFailure() {
    setOtpAttempts((prev) => {
      const next = prev + 1
      if (next >= MAX_OTP_ATTEMPTS) {
        const until = Date.now() + LOCKOUT_SECONDS * 1000
        setLockUntil(until)
        notify(`Too many incorrect attempts. Please wait ${Math.ceil(LOCKOUT_SECONDS / 60)} minutes and try again.`, "error")
      } else {
        notify(`The code is invalid or expired. Attempts remaining: ${MAX_OTP_ATTEMPTS - next}`, "error")
      }
      return next
    })
  }

  function resetRecaptcha() {
    try {
      recaptchaRef.current?.clear()
    } catch {}
    recaptchaRef.current = null
  }

  async function getRecaptchaFresh() {
    // For invisible reCAPTCHA, create a fresh verifier each send or resend
    resetRecaptcha()

    const el = document.getElementById("mfa-enroll-recaptcha")
    if (!el) throw new Error("reCAPTCHA container missing. Please refresh the page.")

    const verifier = new RecaptchaVerifier(auth, "mfa-enroll-recaptcha", {
      size: "invisible",
    })

    await verifier.render()
    recaptchaRef.current = verifier
    return verifier
  }

  async function reauthThenSendOtp() {
    if (!firebaseUser) {
      notify("You must be signed in.", "error")
      return
    }
    if (!firebaseUser.email) {
      notify("Missing account email.", "error")
      return
    }
    if (!reauthPassword) {
      notify("Please enter your password.", "warning")
      return
    }

    setLoading(true)
    try {
      const cred = EmailAuthProvider.credential(firebaseUser.email, reauthPassword)
      await reauthenticateWithCredential(firebaseUser, cred)

      setNeedsReauth(false)
      setReauthPassword("")

      await sendOtp()
    } catch (e: any) {
      if (e?.code === "auth/wrong-password") {
        notify("Incorrect password.", "error")
      } else {
        notify(e?.message || "Reauthentication failed. Please try again.", "error")
      }
    } finally {
      setLoading(false)
    }
  }

  async function sendOtp() {
    if (!firebaseUser) {
      notify("You must be signed in.", "error")
      return
    }
    
    if (!phone) {
      notify("Please enter your phone number.", "warning")
      return
    }

    if (!phoneValid) {
      notify("Invalid phone number format. Please enter a valid number.", "error")
      return
    }

    if (isLocked()) {
      notify(`Too many attempts. Try again in ${lockRemaining}s.`, "error")
      return
    }

    setNeedsReauth(false)
    setLoading(true)

    try {
      // New OTP makes old OTP irrelevant
      setCode("")

      const verifier = await getRecaptchaFresh()
      const session = await multiFactor(firebaseUser).getSession()
      const provider = new PhoneAuthProvider(auth)

      const vId = await withTimeout(
        provider.verifyPhoneNumber({ phoneNumber: phone.trim(), session }, verifier),
        20000
      )

      setVerificationId(vId)
      if (otpSent) {
        notify("A new OTP has been sent. Previous code is no longer valid.", "success")
      } else {
        notify("OTP sent. Please check your phone.", "success")
      }
      setCooldown(RESEND_COOLDOWN)

      // Reset attempts on successful send or resend
      resetOtpFailures()
    } catch (e: any) {
      if (e?.code === "auth/captcha-check-failed") {
        resetRecaptcha()
        notify("Captcha verification failed. Please refresh the page and try again.", "error")
        return
      }

      if (e?.code === "auth/invalid-app-credential") {
        resetRecaptcha()
        notify("App verification failed. Please refresh and try again.", "error")
        return
      }

      if (e?.code === "auth/requires-recent-login") {
        setNeedsReauth(true)
        notify("For security, please confirm your password to continue.", "warning")
        return
      }

      if (e?.code === "auth/too-many-requests") {
        notify("Too many requests. Please wait a moment before trying again.", "error")
        return
      }

      notify(e?.message || "Failed to send OTP.", "error")
    } finally {
      setLoading(false)
    }
  }

  async function enable2FA() {
    if (!firebaseUser) {
      notify("You must be signed in.", "error")
      return
    }
    if (!verificationId) {
      notify("Request an OTP first.", "warning")
      return
    }
    if (!code.trim()) {
      notify("Enter the OTP code.", "warning")
      return
    }
    if (isLocked()) {
      notify(`Too many attempts. Try again in ${lockRemaining}s.`, "error")
      return
    }

    setLoading(true)
    try {
      const cred = PhoneAuthProvider.credential(verificationId, code.trim())
      const assertion = PhoneMultiFactorGenerator.assertion(cred)
      await multiFactor(firebaseUser).enroll(assertion, "SMS")

      notify("Two factor authentication enabled.", "success")
      await firebaseUser.reload()

      resetOtpFailures()
      reloadSoon(1600)
    } catch (e: any) {
      if (e?.code === "auth/invalid-verification-code") {
        registerOtpFailure()
        return
      }

      if (e?.code === "auth/code-expired") {
        notify("This code has expired. Please resend a new OTP.", "error")
        return
      }

      if (e?.code === "auth/requires-recent-login") {
        setNeedsReauth(true)
        notify("For security, please confirm your password to continue.", "warning")
        return
      }

      notify(e?.message || "Failed to enable two factor authentication.", "error")
    } finally {
      setLoading(false)
    }
  }

  async function disable2FA() {
    if (!firebaseUser) {
      notify("You must be signed in.", "error")
      return
    }
    const factors = multiFactor(firebaseUser).enrolledFactors
    if (!factors.length) {
      notify("No enrolled factors found.", "error")
      return
    }

    setLoading(true)
    try {
      await multiFactor(firebaseUser).unenroll(factors[0].uid)

      notify("Two factor authentication disabled.", "success")
      await firebaseUser.reload()

      reloadSoon(1600)
    } catch (e: any) {
      if (e?.code === "auth/requires-recent-login") {
        setNeedsReauth(true)
        notify("For security, please confirm your password to continue.", "warning")
        return
      }
      notify(e?.message || "Failed to disable two factor authentication.", "error")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#fafaf7]">
      <main className="mx-auto max-w-[620px] py-5 font-dmSans pt-10 translate-y-[50%]">

        <div className="mt-6 rounded-md border border-black/10 bg-white p-6 shadow-md">
        <h1 className="text-3xl font-canela text-black">Two factor authentication</h1>
        <p className="mt-2 text-sm text-black/60 mb-6">Add an extra verification step using an SMS code.</p>

          <p className="text-sm text-black/70">
            Status:{" "}
            <span className={mfaEnabled ? "text-green-700" : "text-black/50"}>
              {mfaEnabled ? "Enabled" : "Not enabled"}
            </span>
          </p>
          <div id="mfa-enroll-recaptcha" />

          {!mfaEnabled ? (
            <>
              <div className="mt-6">
                <label className="mb-2 block text-sm text-black/70">Phone number</label>

                <div className={`rounded-md border px-3 py-2
                    ${
                      phone && !phoneValid
                        ? "border-red-400 bg-red-50"
                        : "border-black/15 bg-black/5"
                    }
                    focus-within:border-black/25
                    focus-within:ring-2
                    focus-within:ring-black/10
                  `}
                  >

                  {phone && !phoneValid && (
                      <p className="mt-1 mb-2 text-xs text-red-600">
                        Please enter a valid phone number.
                      </p>
                    )}

                  <PhoneInput
                    international
                    defaultCountry="MY"
                    value={phone} maxLength={15}
                    onChange={(val) => {
                      // val is E.164 like "+60123456789" or undefined
                      setPhone(val ?? "")
                      setVerificationId(null)
                      setCode("")
                      setCooldown(0)
                      resetOtpFailures()
                    }}
                    className="flex items-center gap-3"
                    numberInputProps={{
                      className:
                        "w-full bg-transparent text-sm text-black/80 outline-none placeholder:text-black/40",
                      placeholder: "+60 12 345 6789",
                    }}
                  />
                </div>
              </div>

              {needsReauth ? (
                <div className="mt-4">
                  <label className="mb-2 block text-sm text-black/70">Confirm password</label>
                  <input
                    value={reauthPassword}
                    onChange={(e) => setReauthPassword(e.target.value)}
                    type="password"
                    className="h-9 w-full rounded-md border border-black/15 bg-black/5 px-4 text-sm text-black/80 outline-none
                              focus:border-black/25 focus:ring-2 focus:ring-black/10"
                  />
                  <button
                    type="button"
                    onClick={reauthThenSendOtp}
                    disabled={loading}
                    className="mt-3 rounded-md border border-black/10 bg-black px-4 py-2 text-sm text-white hover:bg-black/90 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {loading ? "Confirming" : "Confirm and continue"}
                  </button>
                </div>
              ) : null}

              {verificationId ? (
                <div className="mt-4">
                  <label className="mb-2 block text-sm text-black/70">OTP code</label>
                  <input
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="123456"
                    className="h-11 w-full rounded-md border border-black/15 bg-black/5 px-4 text-sm text-black/80 outline-none
                              focus:border-black/25 focus:ring-2 focus:ring-black/10"
                  />

                  {isLocked() ? (
                    <p className="mt-2 text-xs text-red-600">
                      Locked due to too many attempts. Try again in {lockRemaining}s.
                    </p>
                  ) : otpAttempts > 0 ? (
                    <p className="mt-2 text-xs text-black/50">
                      Attempts used: {otpAttempts}/{MAX_OTP_ATTEMPTS}
                    </p>
                  ) : null}
                </div>
              ) : null}

              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={sendOtp}
                  disabled={otpButtonDisabled || isLocked() || !phoneValid}
                  className="rounded-md border border-black/10 bg-[black] px-4 py-2 text-sm text-white hover:bg-black/80
                             hover:translate-y-[-2px] transition-all duration-500 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {loading
                    ? "Sending"
                    : otpSent
                    ? canResend
                      ? "Resend OTP"
                      : `Resend OTP (${cooldown}s)`
                    : "Send OTP"}
                </button>

                <button
                  type="button"
                  onClick={enable2FA}
                  disabled={loading || !verificationId || isLocked()}
                  className="rounded-md border cursor-pointer border-black/10 px-4 py-2 text-sm text-black hover:border-black/50
                             hover:bg-black/[0.06] disabled:opacity-70 disabled:cursor-not-allowed hover:translate-y-[-2px]
                             transition-all duration-500"
                >
                  Enable 2FA
                </button>
              </div>
            </>
          ) : (
            <div className="mt-6">
              <button
                type="button"
                onClick={disable2FA}
                disabled={loading}
                className="rounded-md border border-black/10 px-4 cursor-pointer py-2 text-sm text-black hover:bg-black/[0.06]
                           hover:border-black/50 disabled:opacity-70 disabled:cursor-not-allowed hover:translate-y-[-2px]
                           transition-all duration-500"
              >
                Disable 2FA
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}