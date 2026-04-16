"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { loadStripe } from "@stripe/stripe-js"
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements
} from "@stripe/react-stripe-js"

import {
  ChevronLeft,
  Loader2,
  Lock,
  Home,
  Clock,
  CheckCircle,
  XCircle
} from "lucide-react"

import { useNotification } from "@/modules/ui/notificationProvider"
import { authFetch } from "@/lib/api/auth/authFetch"

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
)

type PaymentIntentResponse = {
  client_secret: string
  payment_intent_id: string
}

type BookingSummary = {
  id: string
  property_name: string
  check_in: string
  check_out: string
  amount_due_now: string
}

export default function PaymentPage() {
  const router = useRouter()
  const { bookingId } = useParams<{ bookingId: string }>()

  const { notify } = useNotification()

  const [loading, setLoading] = useState(true)
  const [paymentIntent, setPaymentIntent] = useState<PaymentIntentResponse | null>(null)
  const [bookingSummary, setBookingSummary] = useState<BookingSummary | null>(null)
  const [error, setError] = useState<string | null>(null)

  const initialized = useRef(false)
  
  useEffect(() => {
    if (!bookingId || initialized.current) return

    initialized.current = true
    initializePayment()
  }, [bookingId])

  const initializePayment = async () => {
    try {
      setLoading(true)

      const intentRes = await authFetch(
        `${process.env.NEXT_PUBLIC_PAYMENT_SERVICE_URL}/api/v1/pay/payments/create/`,
        {
          method: "POST",
          body: JSON.stringify({ booking_id: bookingId })
        }
      )

        let intentData

        try {
        intentData = await intentRes.json()
        } catch {
        const text = await intentRes.text()
        console.error("Non JSON response:", text)
        throw new Error("Invalid server response")
        }

      if (!intentRes.ok) {
        throw new Error(intentData.error || "Failed to create payment")
      }

      setPaymentIntent(intentData)

      const summaryRes = await authFetch(
        `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/bookings/${bookingId}/`
      )

      if (summaryRes.ok) {
        const summaryData = await summaryRes.json()
        setBookingSummary(summaryData)
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment initialization failed")
      notify("Payment initialization failed", "error")
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fafaf7]">
        <Loader2 className="animate-spin text-[#c09b5a]" size={40} />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <XCircle size={40} className="text-red-500 mx-auto mb-4"/>
          <p>{error}</p>
        </div>
      </div>
    )
  }

  if (!paymentIntent) return null

  return (
    <div className="min-h-screen bg-[#fafaf7]">

      <div className="max-w-4xl mx-auto py-10 px-6">

        <h1 className="text-3xl tracking-wider mb-6 font-canela text-black">Complete Your Payment</h1>

        {bookingSummary && (
          <div className="bg-white rounded-xl p-6 mb-6 border font-dmSans">
            <div className="flex justify-between">
              <span className="text-gray-600">{bookingSummary.property_name}</span>
              <span className="text-[#c09b5a] text-xl">
                RM {parseFloat(bookingSummary.amount_due_now).toFixed(2)}
              </span>
            </div>
          </div>
        )}

        <Elements
          stripe={stripePromise}
          options={{
            clientSecret: paymentIntent.client_secret,
            appearance: { theme: "stripe" }
          }}
        >
          <CheckoutForm bookingId={bookingId}/>
        </Elements>

      </div>
    </div>
  )
}

function CheckoutForm({ bookingId }: { bookingId: string }) {
  const stripe = useStripe()
  const elements = useElements()
  const router = useRouter()
  const { notify } = useNotification()

  const [processing, setProcessing] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!stripe || !elements) return

    setProcessing(true)

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: "if_required", // Change this to handle redirect manually
      confirmParams: {
        return_url: `${window.location.origin}/payment/${bookingId}/success`
      }
    })

    if (error) {
      console.error(error.message)
      notify("Payment failed. Please try again.", "error")
      setProcessing(false)
      
      // After payment failure, wait a bit then redirect to bookings with failed status
      setTimeout(() => {
        router.push(`/bookings?failed=${bookingId}`)
      }, 2000)
      
    } else if (paymentIntent && paymentIntent.status === "succeeded") {
      // Payment succeeded without redirect
      notify("Payment successful! Redirecting...", "success")
      
      // Poll for booking status update
      let attempts = 0
      const maxAttempts = 10
      
      const checkStatus = setInterval(async () => {
        try {
          const res = await authFetch(
            `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/bookings/${bookingId}/`
          )
          
          if (res.ok) {
            const booking = await res.json()
            
            if (booking.status === "CONFIRMED") {
              clearInterval(checkStatus)
              router.push(`/payment/${bookingId}/success`)
            }
          }
          
          attempts++
          if (attempts >= maxAttempts) {
            clearInterval(checkStatus)
            router.push(`/payment/${bookingId}/success`) // Redirect anyway after timeout
          }
        } catch (err) {
          console.error("Error checking booking status:", err)
        }
      }, 1000) // Check every second
      
    } else {
      // Handle other cases - likely redirect happened
      setProcessing(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border">
      <PaymentElement />
      
      <button
        disabled={!stripe || processing}
        className="
          w-full mt-6
          bg-[linear-gradient(90deg,#c09b5a,#e6c981,#c09b5a)]
          bg-[length:200%_100%]
          bg-left hover:bg-right
          text-white py-3 rounded-lg
          transition-all duration-700 ease-in-out
          shadow-md hover:shadow-lg
          disabled:opacity-50 disabled:cursor-not-allowed
          font-dmSans
        "
      >
        {processing ? (
          <span className="flex items-center justify-center gap-2">
            <Loader2 className="animate-spin" size={18} />
            Processing...
          </span>
        ) : (
          "Pay Now"
        )}
      </button>

      <div className="flex items-center justify-center gap-2 mt-4 text-sm text-gray-500">
        <Lock size={14}/>
        Secure payment powered by Stripe
      </div>
    </form>
  )
}