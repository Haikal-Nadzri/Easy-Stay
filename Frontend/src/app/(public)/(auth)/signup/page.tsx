"use client"

import Image from "next/image"
import Link from "next/link"
import React, { useEffect, useMemo, useState } from "react"
import { FacebookFillIcon, GoogleIcon } from "@/components/icons"
import { createUserWithEmailAndPassword, sendEmailVerification, updateProfile } from "firebase/auth"
import { auth } from "@/lib/firebase/client"
import { continueWithGoogle, continueWithFacebook } from "@/lib/firebase/oauth"
import { mapAuthError } from "@/modules/auth/mapAuthError"
import { useRouter } from "next/navigation"
import { useNotification } from "@/modules/ui/notificationProvider"
import ReCAPTCHA from "react-google-recaptcha"

type FieldErrors = Record<string, string[]>

function firstError(errors: FieldErrors, key: string) {
  const arr = errors?.[key]
  return Array.isArray(arr) && arr.length > 0 ? arr[0] : ""
}

/* ---------- validators ---------- */
function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function isStrongPassword(password: string) {
  if (password.length < 8 || password.length > 64) return false
  if (!/[a-z]/.test(password)) return false
  if (!/[A-Z]/.test(password)) return false
  if (!/[0-9]/.test(password)) return false
  if (!/[^A-Za-z0-9]/.test(password)) return false
  return true
}

function isSafeName(name: string) {
  return /^[A-Za-zÀ-ÖØ-öø-ÿ' \-]{2,50}$/.test(name)
}

export default function SignUpPage() {
  const router = useRouter()
  const { notify } = useNotification()

  const [mounted, setMounted] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})

  const usingEmulator = process.env.NEXT_PUBLIC_USE_AUTH_EMULATOR === "true"

  const [captchaToken, setCaptchaToken] = useState<string | null>(null)

  useEffect(() => setMounted(true), [])

  const hasAnyError = useMemo(() => Object.keys(errors || {}).length > 0, [errors])

  async function onGoogle() {
    setErrors({})

    if (usingEmulator) {
      notify("Google sign up is disabled in emulator mode.", "warning")
      return
    }

    setLoading(true)
    try {
      await continueWithGoogle()
      router.replace("/")
    } catch (e: any) {
      notify(mapAuthError(e), "error")
    } finally {
      setLoading(false)
    }
  }

  async function onFacebook() {
    setErrors({})

    if (usingEmulator) {
      notify("Facebook sign up is disabled in emulator mode.", "warning")
      return
    }

    setLoading(true)
    try {
      await continueWithFacebook()
      router.replace("/")
    } catch (e: any) {
      notify(mapAuthError(e), "error")
    } finally {
      setLoading(false)
    }
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErrors({})
    setLoading(true)

    const form = e.currentTarget
    const fd = new FormData(form)

    const firstName = String(fd.get("first_name") || "").trim()
    const lastName = String(fd.get("last_name") || "").trim()
    const email = String(fd.get("email") || "").trim().toLowerCase()
    const password = String(fd.get("password") || "")
    const confirmPassword = String(fd.get("confirm_password") || "")
    const acceptTerms = fd.get("accept_terms") === "on"

    const newErrors: FieldErrors = {}

    if (!firstName) newErrors.first_name = ["First name is required."]
    else if (!isSafeName(firstName)) newErrors.first_name = ["Please enter a valid first name."]
    else if (firstName.length > 50) newErrors.first_name = ["First name is too long."]

    if (!lastName) newErrors.last_name = ["Last name is required."]
    else if (!isSafeName(lastName)) newErrors.last_name = ["Please enter a valid last name."]
    else if (lastName.length > 50) newErrors.last_name = ["Last name is too long."]

    if (!email) newErrors.email = ["Email is required."]
    else if (email.length > 254) newErrors.email = ["Email is too long."]
    else if (!isValidEmail(email)) newErrors.email = ["Please enter a valid email address."]

    if (!password) newErrors.password = ["Password is required."]
    else if (!isStrongPassword(password)) {
      newErrors.password = [
        "Password must be 8 or more characters and include uppercase, lowercase, number, and symbol.",
      ]
    }

    if (!confirmPassword) newErrors.confirm_password = ["Please confirm your password."]
    else if (password !== confirmPassword) newErrors.confirm_password = ["Passwords do not match."]

    if (!acceptTerms) newErrors.accept_terms = ["You must accept the terms."]

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      setLoading(false)
      notify("Please review the highlighted fields.", "warning")
      return
    }

    if (!captchaToken) {
      notify("Please complete the reCAPTCHA.", "warning")
      setLoading(false)
      return
    }

    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password)

      await updateProfile(cred.user, {
        displayName: `${firstName} ${lastName}`,
      })

      await sendEmailVerification(cred.user, {
        url: `${process.env.NEXT_PUBLIC_APP_URL}/signin`
      })
      await auth.signOut()

      notify("Account created. Please check your email to verify before signing in.", "success")
      form.reset()
      setShowPassword(false)
      setShowConfirmPassword(false)
      router.push('/signin')
    } catch (error: any) {
      if (error.code === "auth/email-already-in-use") {
        setErrors({ email: ["This email is already registered."] })
        notify("This email is already registered.", "error")
      } else if (error.code === "auth/invalid-email") {
        setErrors({ email: ["Invalid email format."] })
        notify("Invalid email format.", "error")
      } else if (error.code === "auth/weak-password") {
        setErrors({ password: ["Password is too weak."] })
        notify("Password is too weak.", "error")
      } else if (error.code === "auth/too-many-requests") {
        notify("Too many attempts. Please try again later.", "error")
      } else {
        notify("Unable to create account. Please try again.", "error")
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#f6f7fb]">
      <div className="mx-auto flex min-h-screen max-w-[1200px] items-center px-5 py-10">
        <div className="w-full overflow-hidden rounded-sm border border-black/10 bg-white shadow-[0_20px_60px_rgba(0,0,0,0.08)]">
          <div className="grid min-h-[750px] grid-cols-1 md:grid-cols-2">
            {/* RIGHT */}
            <section className="relative hidden bg-white md:block">
              <div className={mounted ? "animate-fadeIn" : "opacity-0"}>
                <div className="absolute inset-0 p-6">
                  <div className="relative h-full w-full overflow-hidden rounded-sm">
                    <Image src="/images/auth/sign-up.jpg" alt="Sign up visual" fill priority className="object-cover" />
                    <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.08)_0%,rgba(0,0,0,0.18)_55%,rgba(0,0,0,0.55)_100%)]" />
                    
                    <div className="absolute bottom-0 left-0 right-0 p-10">
                      <h2 className="text-[32px] leading-snug tracking-wide text-white italic font-canela">
                        “A journey begins the moment you decide to explore.”
                      </h2>
                      <p className="mt-3 max-w-md text-[14px] leading-relaxed text-white/80 font-dmSans">
                        Join us and discover stays that feel like home.
                      </p>
                    </div>

                  </div>
                </div>
              </div>
            </section>

            {/* LEFT */}
            <section className="relative h-full min-h-[720px] bg-white md:min-h-full p-8">
              <div className="mx-auto flex h-full w-full max-w-[520px] flex-col justify-center px-10">
                <div className={mounted ? "animate-fadeUpSoft" : "opacity-0"}>
                  <h1 className="text-[44px] font-canela leading-[1.05] text-black">Create your account</h1>
                  <p className="mt-2 font-dmSans text-[15px] text-black/40">
                    Please enter your details to get started
                  </p>

                  {/* Social */}
                  <div className="mt-2 space-y-3 font-dmSans">
                    <button
                      type="button"
                      onClick={onGoogle}
                      disabled={loading}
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
                      Sign up with Google
                    </button>

                    <button
                      type="button"
                      onClick={onFacebook}
                      disabled={loading}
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
                      Sign up with Facebook
                    </button>

                    {usingEmulator ? (
                      <p className="text-xs text-black/45">
                        Google and Facebook sign up are disabled in emulator mode.
                      </p>
                    ) : null}
                  </div>

                  {/* Divider */}
                  <div className="mt-7 flex items-center gap-4">
                    <div className="h-px flex-1 bg-black/10" />
                    <span className="text-sm text-black/40">or</span>
                    <div className="h-px flex-1 bg-black/10" />
                  </div>

                  {/* Form */}
                  <form onSubmit={onSubmit} className="mt-7 flex flex-col gap-3 font-dmSans">
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-sm text-black">First name</label>
                        <input
                          name="first_name"
                          type="text"
                          autoComplete="given-name"
                          className="h-11 w-full rounded-md border border-black/15 bg-black/5 px-4 text-sm text-black/80 outline-none
                                     focus:border-black/25 focus:ring-2 focus:ring-black/10"
                        />
                        {firstError(errors, "first_name") ? (
                          <p className="pt-2 text-sm text-red-500/70">{firstError(errors, "first_name")}</p>
                        ) : null}
                      </div>

                      <div>
                        <label className="mb-2 block text-sm text-black">Last name</label>
                        <input
                          name="last_name"
                          type="text"
                          autoComplete="family-name"
                          className="h-11 w-full rounded-md border border-black/15 bg-black/5 px-4 text-sm text-black/80 outline-none
                                     focus:border-black/25 focus:ring-2 focus:ring-black/10"
                        />
                        {firstError(errors, "last_name") ? (
                          <p className="pt-2 text-sm text-red-500/70">{firstError(errors, "last_name")}</p>
                        ) : null}
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm text-black">Email address</label>
                      <input
                        name="email"
                        type="email"
                        autoComplete="email"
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
                          autoComplete="new-password"
                          className="h-11 w-full rounded-md border border-black/15 bg-black/5 px-4 pr-16 text-sm text-black/80 outline-none
                                     focus:border-black/25 focus:ring-2 focus:ring-black/10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-black/45 hover:text-black"
                        >
                          {showPassword ? "Hide" : "Show"}
                        </button>
                      </div>

                      <p className="mt-2 text-xs text-black/50">
                        Use 8 or more characters with uppercase, lowercase, a number, and a symbol.
                      </p>

                      {firstError(errors, "password") ? (
                        <p className="pt-2 text-sm text-red-500/70">{firstError(errors, "password")}</p>
                      ) : null}
                    </div>

                    <div>
                      <label className="mb-2 block text-sm text-black">Confirm password</label>
                      <div className="relative">
                        <input
                          name="confirm_password"
                          type={showConfirmPassword ? "text" : "password"}
                          autoComplete="new-password"
                          className="h-11 w-full rounded-md border border-black/15 bg-black/5 px-4 pr-16 text-sm text-black/80 outline-none
                                     focus:border-black/25 focus:ring-2 focus:ring-black/10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword((v) => !v)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-black/45 hover:text-black"
                        >
                          {showConfirmPassword ? "Hide" : "Show"}
                        </button>
                      </div>
                      {firstError(errors, "confirm_password") ? (
                        <p className="pt-2 text-sm text-red-500/70">{firstError(errors, "confirm_password")}</p>
                      ) : null}
                    </div>

                    <div>
                      <label className="flex items-start gap-3 text-sm text-black">
                        <input
                          name="accept_terms"
                          type="checkbox"
                          className="mt-1 h-4 w-4 rounded border-black/20 accent-black"
                        />
                        <span>
                          I agree to the{" "}
                          <Link href="/terms" className="underline text-sky-800 hover:text-sky-600 transition-colors duration-500">
                            Terms
                          </Link>{" "}
                          and{" "}
                          <Link
                            href="/privacy"
                            className="underline text-sky-800 hover:text-sky-600 transition-colors duration-500"
                          >
                            Privacy Policy
                          </Link>
                          .
                        </span>
                      </label>
                      {firstError(errors, "accept_terms") ? (
                        <p className="pt-2 text-sm text-red-500/70">{firstError(errors, "accept_terms")}</p>
                      ) : null}
                    </div>

                    <ReCAPTCHA
                      sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY!}
                      onChange={(token) => setCaptchaToken(token)}
                    />

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={loading}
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
                          {loading ? "Signing up..." : "Sign up"}
                          <span className="transition-transform -translate-y-0.5 -translate-x-1 duration-300 group-hover:translate-x-0.5">
                            →
                          </span>
                        </span>
                      </button>
                    </div>

                    <p className="pt-1 text-center text-sm text-black/60">
                      Already have an account?{" "}
                      <Link
                        href="/signin"
                        className="group relative inline-block text-sm text-sky-800 transition-colors duration-300 hover:text-sky-600"
                      >
                        Sign in
                        <span
                          className="
                            pointer-events-none absolute left-0 -bottom-[2px]
                            h-[1.5px] w-0 bg-sky-600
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
          </div>
        </div>
      </div>
    </main>
  )
}