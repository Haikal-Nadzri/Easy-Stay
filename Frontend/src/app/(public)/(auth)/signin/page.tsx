// app/(public)/signin/page.tsx
"use client"

import Image from "next/image"
import Link from "next/link"
import React, { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { FacebookFillIcon, GoogleIcon } from "@/components/icons"
import { auth } from "@/lib/firebase/client"
import {
  signInWithEmailAndPassword,
  sendEmailVerification,
  getMultiFactorResolver,
  PhoneAuthProvider,
  PhoneMultiFactorGenerator,
  RecaptchaVerifier,
} from "firebase/auth"
import { continueWithFacebook, continueWithGoogle } from "@/lib/firebase/oauth"
import { mapAuthError } from "@/modules/auth/mapAuthError"
import { useNotification } from "@/modules/ui/notificationProvider"
import { useAuthRedirect } from "@/hooks/useAuthRedirect"
import { Loader2 } from "lucide-react"

type FieldErrors = Record<string, string[]>

function firstError(errors: FieldErrors, key: string) {
  const arr = errors?.[key]
  return Array.isArray(arr) && arr.length > 0 ? arr[0] : ""
}

export default function SignInPage() {

  const { isRedirecting } = useAuthRedirect()
  const router = useRouter()
  
  const [mounted, setMounted] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})

  const [needsVerifyEmail, setNeedsVerifyEmail] = useState(false)
  const [pendingEmail, setPendingEmail] = useState("")

  const [mfaRequired, setMfaRequired] = useState(false)
  const [otpCode, setOtpCode] = useState("")
  const [mfaVerificationId, setMfaVerificationId] = useState<string | null>(null)
  const [mfaResolver, setMfaResolver] = useState<any>(null)

  const usingEmulator = process.env.NEXT_PUBLIC_USE_AUTH_EMULATOR === "true"

  useEffect(() => setMounted(true), [])

  const { notify } = useNotification()
  
  if (isRedirecting) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 size={40} className="animate-spin text-primary" />
      </div>
    )
  }

  async function resendVerification() {
    try {
      if (auth.currentUser) {
        await sendEmailVerification(auth.currentUser)
        notify("Verification email sent. Please check your inbox.", "success")
        return
      }
      notify("Please sign in again to resend the verification email.", "error")
    } catch {
      notify("Unable to resend verification email. Please try again.", "error")
    }
  }

  async function startMfaChallenge(error: any) {
    const resolver = getMultiFactorResolver(auth, error)
    setMfaResolver(resolver)

    const hint = resolver.hints[0]

    if ((window as any).mfaRecaptchaVerifier) {
      try {
        ;(window as any).mfaRecaptchaVerifier.clear()
      } catch {}
    }

    const verifier = new RecaptchaVerifier(auth, "mfa-signin-recaptcha", {
      size: "invisible",
    })

    await verifier.render()

    ;(window as any).mfaRecaptchaVerifier = verifier

    const provider = new PhoneAuthProvider(auth)
    const verificationId = await provider.verifyPhoneNumber(
      { multiFactorHint: hint, session: resolver.session },
      verifier
    )

    setMfaVerificationId(verificationId)
    setMfaRequired(true)
  }

  async function confirmMfaOtp() {
    if (!mfaResolver || !mfaVerificationId) {
      notify("MFA session expired. Please sign in again.", "error")
      setMfaRequired(false)
      return
    }

    if (!otpCode.trim()) {
      notify("Please enter the OTP code.", "warning")
      return
    }

    setLoading(true)
    try {
      const cred = PhoneAuthProvider.credential(mfaVerificationId, otpCode.trim())
      const assertion = PhoneMultiFactorGenerator.assertion(cred)

      const result = await mfaResolver.resolveSignIn(assertion)

      await result.user.reload()

      if (!result.user.emailVerified) {
        await auth.signOut()
        setNeedsVerifyEmail(true)
        notify("Your email is not verified. Please verify your email before signing in.", "warning")
        setMfaRequired(false)
        return
      }

      notify("Signed in successfully!", "success")
      
    } catch (e: any) {
      setOtpCode("") // clear wrong OTP
      notify(e?.message || "Invalid OTP. Please try again.", "error")
    } finally {
      setLoading(false)
    }
  }

  async function onGoogle() {
    setErrors({})
    setNeedsVerifyEmail(false)

    if (usingEmulator) {
      notify("Google sign in is disabled in emulator mode.", "warning")
      return
    }

    setLoading(true)

    try {
      const result = await continueWithGoogle()

      if (!result) return

      const user = result.user
      await user.reload()

      const token = await user.getIdToken()

      const res = await fetch(`${process.env.NEXT_PUBLIC_AUTH_SERVICE_URL}/api/v1/auth/me`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!res.ok) {
        await auth.signOut()
        notify("Unable to sign in.", "error")
        return
      }

      notify("Signed in successfully!", "success")

    } catch (e: any) {
      notify(mapAuthError(e), "error")
    } finally {
      setLoading(false)
    }

  }

  async function onFacebook() {
    setErrors({})
    setNeedsVerifyEmail(false)

    if (usingEmulator) {
      notify("Facebook sign in is disabled in emulator mode.", "warning")
      return
    }

    setLoading(true)

    try {
      const result = await continueWithFacebook()
      if (!result) return

      const user = result.user
      await user.reload()

      const token = await user.getIdToken()

      const res = await fetch(`${process.env.NEXT_PUBLIC_AUTH_SERVICE_URL}/api/v1/auth/me`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!res.ok) {
        await auth.signOut()
        notify("Unable to sign in.", "error")
        return
      }

      notify("Signed in successfully!", "success")

    } catch (e: any) {
      notify(mapAuthError(e), "error")
    } finally {
      setLoading(false)
    }
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErrors({})
    setNeedsVerifyEmail(false)
    setLoading(true)

    const form = e.currentTarget
    const fd = new FormData(form)

    const email = String(fd.get("email") || "").trim()
    const password = String(fd.get("password") || "")

    const newErrors: FieldErrors = {}
    if (!email) newErrors.email = ["Email is required."]
    if (!password) newErrors.password = ["Password is required."]

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      setLoading(false)
      return
    }

    try {
      const cred = await signInWithEmailAndPassword(auth, email, password)
      await cred.user.reload()

      const token = await cred.user.getIdToken()

      const res = await fetch(`${process.env.NEXT_PUBLIC_AUTH_SERVICE_URL}/api/v1/auth/me`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      
      if (!res.ok) {
        if (usingEmulator) {
          notify("Signed in (emulator mode)", "success")
          return
        } else {
          await auth.signOut()
          router.replace("/signin")
          notify("Unable to sign in.", "error")
          return
        }
      }

      if (!cred.user.emailVerified) {
        setPendingEmail(email)
        setNeedsVerifyEmail(true)
        await auth.signOut()
        router.replace("/signin")
        notify("Your email is not verified. Please verify your email before signing in.", "warning")
        return
      }

      notify("Signed in successfully!", "success")

    } catch (error: any) {
      if (error?.code === "auth/multi-factor-auth-required") {
        try {
          await startMfaChallenge(error)
          notify("OTP required. Please verify to continue.", "warning")
          return
        } catch {
          notify("Unable to start OTP verification. Please try again.", "error")
          return
        }
      } else if (error?.code === "auth/invalid-credential") {
        notify("Invalid email or password.", "error")
      } else if (error?.code === "auth/too-many-requests") {
        notify("Too many attempts. Please try again later.", "error")
      } else if (error?.code === "auth/user-disabled") {
        notify("This account is disabled.", "error")
      } else {
        notify("Unable to sign in. Please try again.", "error")
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#f6f7fb]">
      <div className="mx-auto flex min-h-screen max-w-[1200px] items-center px-5 py-10">
        <div className="w-full overflow-hidden rounded-sm border border-black/10 bg-white shadow-[0_20px_60px_rgba(0,0,0,0.08)]">
          <div className="grid min-h-[700px] grid-cols-1 md:grid-cols-2 pb-10 md:pb-0">
            {/* LEFT */}
            <section className="relative h-full min-h-[720px] bg-white md:min-h-full p-8">
              <div className="mx-auto flex h-full w-full max-w-[520px] flex-col justify-center px-10 pt-24 md:pt-0">
                <div className={mounted ? "animate-fadeUpSoft" : "opacity-0"}>
                  <h1 className="text-[44px] font-canela leading-[1.05] text-black">Welcome back</h1>
                  <p className="mt-2 font-dmSans text-[15px] text-black/40">Please enter your details</p>

                  <div id="mfa-signin-recaptcha" />

                  {/* Status messages */}
                  <div className="font-dmSans">
                    {needsVerifyEmail ? (
                      <div className="mt-6 rounded-md border border-yellow-500/10 bg-yellow-500/[0.02] px-4 py-3 text-sm text-yellow-500/70">
                        <div className="flex flex-col gap-2">
                          <p>
                            Verification required for <span className="font-medium">{pendingEmail}</span>.
                          </p>
                          <button
                            type="button"
                            onClick={resendVerification}
                            className="group relative inline-block w-fit text-sm text-sky-800 transition-colors duration-300 hover:text-sky-600"
                          >
                            Resend verification email
                            <span
                              className="
                                pointer-events-none absolute left-0 -bottom-[2px]
                                h-[1.5px] w-0 bg-current
                                transition-[width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]
                                group-hover:w-full
                              "
                            />
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </div>

                  <div
                    className={`${
                      needsVerifyEmail ? "mt-4" : "mt-8"
                    } space-y-3 font-dmSans`}
                  >
                    <button
                      type="button"
                      onClick={onGoogle}
                      disabled={loading || mfaRequired}
                      className="
                        flex h-12 w-full items-center justify-center gap-3 rounded-md
                        border border-black/15 bg-white text-sm text-black/70
                        transition-all duration-500
                        hover:-translate-y-[1px]
                        hover:border-black/25
                        hover:shadow-[0_14px_40px_rgba(0,0,0,0.10)]
                        focus:outline-none focus-visible:ring-2 focus-visible:ring-black/10
                        disabled:cursor-not-allowed disabled:opacity-70
                      "
                    >
                      <GoogleIcon className="h-5 w-5" />
                      Sign in with Google
                    </button>

                    <button
                      type="button"
                      onClick={onFacebook}
                      disabled={loading || mfaRequired}
                      className="
                        flex h-12 w-full items-center justify-center gap-7 rounded-md
                        border border-black/15 bg-white text-sm text-black/70
                        transition-all duration-500
                        hover:-translate-y-[1px]
                        hover:border-black/25
                        hover:shadow-[0_14px_40px_rgba(0,0,0,0.10)]
                        focus:outline-none focus-visible:ring-2 focus-visible:ring-black/10
                        disabled:cursor-not-allowed disabled:opacity-70
                      "
                    >
                      <FacebookFillIcon className="h-5 w-5 text-black/70 translate-x-4" />
                      Sign in with Facebook
                    </button>

                    {usingEmulator ? (
                      <p className="text-xs text-black/45">
                        Google and Facebook sign in are disabled in emulator mode.
                      </p>
                    ) : null}
                  </div>

                  <div className="mt-7 flex items-center gap-4">
                    <div className="h-px flex-1 bg-black/10" />
                    <span className="text-sm text-black/40">or</span>
                    <div className="h-px flex-1 bg-black/10" />
                  </div>

                  <form onSubmit={onSubmit} className="mt-7 space-y-3 font-dmSans">
                    <div>
                      <label className="mb-2 block text-sm text-black">Email address</label>
                      <input
                        name="email"
                        type="email"
                        className="h-11 w-full rounded-md border border-black/15 bg-black/5 px-4 text-sm text-black/80 outline-none
                                   focus:border-black/25 focus:ring-2 focus:ring-black/10"
                      />
                      {firstError(errors, "email") ? (
                        <p className="pt-2 text-sm text-red-500/70">{firstError(errors, "email")}</p>
                      ) : null}
                    </div>

                    <div>
                      <label className="mb-2 block text-sm text-black">Password</label>
                      <div className="relative">
                        <input
                          name="password"
                          type={showPassword ? "text" : "password"}
                          className="h-11 w-full rounded-md border border-black/15 bg-black/5 px-4 pr-16 text-sm text-black/80 outline-none
                                     focus:border-black/25 focus:ring-2 focus:ring-black/10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-black/45 hover:text-black"
                          aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                          {showPassword ? "Hide" : "Show"}
                        </button>
                      </div>
                      {firstError(errors, "password") ? (
                        <p className="pt-2 text-sm text-red-500/70">{firstError(errors, "password")}</p>
                      ) : null}
                    </div>

                    <div className="flex items-center justify-end">
                      <Link
                        href="/reset-password"
                        className="group relative inline-block text-sm text-sky-800 transition-colors duration-300 hover:text-sky-600"
                      >
                        Forgot password ?
                        <span
                          className="
                            pointer-events-none absolute left-0 -bottom-[2px]
                            h-[1.5px] w-0 bg-sky-600
                            transition-[width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]
                            group-hover:w-full
                          "
                        />
                      </Link>
                    </div>

                    <button
                      type="submit"
                      disabled={loading || mfaRequired}
                      className="group relative w-full overflow-hidden rounded-md
                                border border-black/10 px-5 py-3.5 font-dmSans
                                text-sm tracking-wide text-black
                                shadow-sm hover:text-white
                                transition-colors duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]
                                focus:outline-none focus-visible:ring-2 focus-visible:ring-black/30
                                disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      <span
                        className="absolute inset-0 z-0 origin-left scale-x-0
                                  bg-black/80
                                  transition-transform duration-500
                                  ease-[cubic-bezier(0.4,0,0.2,1)]
                                  group-hover:scale-x-100"
                      />
                      <span className="relative z-10 inline-flex items-center justify-center gap-2">
                        {loading ? "Signing in" : "Sign in"}
                        <span className="transition-transform -translate-y-0.5 -translate-x-1 duration-300 group-hover:translate-x-0.5">
                          →
                        </span>
                      </span>
                    </button>

                    {mfaRequired ? (
                      <div className="mt-3">
                        <label className="mb-2 block text-sm text-black">OTP code</label>
                        <input
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value)}
                          placeholder="123456"
                          className="h-11 w-full rounded-md border border-black/15 bg-black/5 px-4 text-sm text-black/80 outline-none
                                  focus:border-black/25 focus:ring-2 focus:ring-black/10"
                        />
                        <button
                          type="button"
                          onClick={confirmMfaOtp}
                          disabled={loading}
                          className="mt-3 w-full rounded-md border border-black/10 bg-black px-5 py-3.5 text-sm text-white hover:bg-black/90 disabled:opacity-70"
                        >
                          {loading ? "Verifying" : "Verify OTP"}
                        </button>
                      </div>
                    ) : null}

                    <p className="pt-2 text-center text-sm text-black/60">
                      Don&apos;t have an account?{" "}
                      <Link
                        href="/signup"
                        className="group relative inline-block text-sky-800 transition-colors duration-300 hover:text-sky-600"
                      >
                        Sign up
                        <span
                          className="
                            pointer-events-none absolute left-0 -bottom-[2px]
                            h-[1.5px] w-0 bg-current
                            transition-[width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]
                            group-hover:w-full
                          "
                        />
                      </Link>
                    </p>
                  </form>
                </div>
              </div>
            </section>

            {/* RIGHT */}
            <section className="relative hidden bg-white md:block">
              <div className={mounted ? "animate-fadeIn" : "opacity-0"}>
                <div className="absolute inset-0 p-6">
                  <div className="relative h-full w-full overflow-hidden rounded-sm">
                    <Image src="/images/auth/sign-in.jpg" alt="Sign in visual" fill priority className="object-cover" />
                    <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.08)_0%,rgba(0,0,0,0.18)_55%,rgba(0,0,0,0.55)_100%)]" />

                    <div className="absolute bottom-0 left-0 right-0 p-10">
                      <h2 className="text-[32px] leading-snug tracking-wide text-white italic font-canela">
                        “Welcome back to where your journey continues.”
                      </h2>
                      <p className="mt-3 max-w-md text-[14px] leading-relaxed text-white/80 font-dmSans">
                        Sign in to manage your stays and pick up right where you left off.
                      </p>
                    </div>

                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  )
}