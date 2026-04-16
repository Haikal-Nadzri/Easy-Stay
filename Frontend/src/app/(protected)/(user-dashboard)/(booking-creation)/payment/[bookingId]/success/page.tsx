"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams, useSearchParams } from "next/navigation"
import Link from "next/link"
import {
  CheckCircle,
  XCircle,
  Loader2,
  Calendar,
  Users,
  CreditCard,
  ChevronLeft,
  Home,
  Clock,
  Mail,
  Phone,
  User,
  Fingerprint,
  Receipt,
  Sparkles,
  ArrowRight
} from "lucide-react"

import { useNotification } from "@/modules/ui/notificationProvider"
import { authFetch } from "@/lib/api/auth/authFetch"

type PaymentStatus = {
  status: string
  amount: string
}

type BookingDetails = {
  property_id: number
  property_name: string
  status: string
  amount_paid: string
  check_in: string
  check_out: string
  number_of_guests: number
  full_name: string
  phone_number: string
  id_number: string
  addon_ids?: number[]
  activity_ids?: number[]
}

export default function PaymentSuccessPage() {
  const router = useRouter()
  const params = useParams()
  const searchParams = useSearchParams()
  const bookingId = params.bookingId as string
  const { notify } = useNotification()

  const [loading, setLoading] = useState(true)
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | null>(null)
  const [booking, setBooking] = useState<BookingDetails | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Get payment intent from URL (set by Stripe redirect)
  const paymentIntent = searchParams.get('payment_intent')
  const redirectStatus = searchParams.get('redirect_status')

  const slugify = (text: string) => {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")   // remove special chars
      .replace(/\s+/g, "-")       // spaces → hyphen
      .replace(/--+/g, "-")       // multiple hyphens → one
}

  useEffect(() => {
    if (bookingId) {
      checkPaymentStatus()
    }
  }, [bookingId, paymentIntent])

  const checkPaymentStatus = async () => {
    try {
      // First check payment status
      const paymentRes = await authFetch(
        `${process.env.NEXT_PUBLIC_PAYMENT_SERVICE_URL}/api/v1/pay/payments/${bookingId}/status/`
      )

      let paymentData: PaymentStatus | null = null
      if (paymentRes.ok) {
        paymentData = await paymentRes.json()
        setPaymentStatus(paymentData)
      }

      // Then check booking status
      const bookingRes = await authFetch(
        `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/bookings/${bookingId}/`
      )

      if (bookingRes.ok) {
        const bookingData = await bookingRes.json()
        setBooking(bookingData)
        
        // If booking is confirmed, success!
        if (bookingData.status === "CONFIRMED") {
          setLoading(false)
          return
        }
        
        // If payment failed via redirect
        if (redirectStatus === "failed" || paymentData?.status === "FAILED") {
          setError("Payment failed. Please try again.")
          setLoading(false)
          return
        }
      }

      // If we get here, keep polling
      if (!paymentData || paymentData.status !== "SUCCEEDED") {
        setTimeout(checkPaymentStatus, 1000)
      } else {
        setLoading(false)
      }

    } catch (err) {
      console.error("Error checking status:", err)
      setTimeout(checkPaymentStatus, 1000)
    }
  }

  const handleTryAgain = () => {
    if (booking) {
      const params = new URLSearchParams({
        checkIn: booking.check_in,
        checkOut: booking.check_out,
        guests: booking.number_of_guests.toString()
      })

      const slug = slugify(booking.property_name)

      router.push(`/booking/${slug}?${params.toString()}`)
    } else {
      router.push('/homestays')
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const calculateNights = (checkIn: string, checkOut: string) => {
    const start = new Date(checkIn)
    const end = new Date(checkOut)
    return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fafaf7] flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-[#e6c981]/30 border-t-[#c09b5a] rounded-full animate-spin mx-auto mb-4"></div>
            <Loader2 size={24} className="absolute top-5 left-1/2 -translate-x-1/2 text-[#c09b5a] animate-pulse" />
          </div>
          <p className="text-gray-500 font-dmSans text-sm">Verifying your payment...</p>
        </div>
      </div>
    )
  }

  // Show error if payment failed
  if (error || redirectStatus === "failed" || paymentStatus?.status === "FAILED") {
    return (
      <div className="min-h-screen bg-[#fafaf7]">
        {/* Header */}
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-20">
              <button
                onClick={() => router.back()}
                className="flex items-center gap-2 text-gray-600 hover:text-[#c09b5a] transition-colors group"
              >
                <div className="w-8 h-8 rounded-full bg-gray-100 group-hover:bg-[#e6c981]/20 flex items-center justify-center transition-colors">
                  <ChevronLeft size={18} className="group-hover:text-[#c09b5a]" />
                </div>
                <span className="font-dmSans text-sm">Back to Homestays</span>
              </button>
              
              <div className="flex items-center gap-2">
                <Home size={18} className="text-[#c09b5a]" />
                <span className="text-sm font-medium text-gray-900 font-dmSans">Ilham Penarek</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-2xl mx-auto px-4 py-12">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
            {/* Error Header */}
            <div className="bg-gradient-to-r from-red-500 to-red-600 px-8 py-8 text-center">
              <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-4">
                <XCircle size={40} className="text-white" />
              </div>
              <h1 className="text-2xl text-white font-canela mb-2">Payment Failed</h1>
              <p className="text-white/90 font-dmSans text-sm">
                Your payment could not be processed
              </p>
            </div>

            {/* Content */}
            <div className="p-8">
              {/* Error Message */}
              <div className="bg-red-50 border border-red-100 rounded-xl p-4 mb-6">
                <p className="text-red-600 text-sm font-dmSans flex items-start gap-2">
                  <XCircle size={16} className="flex-shrink-0 mt-0.5" />
                  <span>{error || "There was an issue processing your payment. Please try again."}</span>
                </p>
              </div>
              
              {/* Booking Summary - Wider Layout */}
              {booking && (
                <div className="bg-gray-50 rounded-xl p-6 mb-8">
                  <h3 className="text-sm font-medium text-gray-700 mb-4 font-dmSans flex items-center gap-2">
                    <Receipt size={16} className="text-[#c09b5a]" />
                    Booking Summary
                  </h3>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Guest Information */}
                    <div className="space-y-3">
                      <p className="text-xs font-medium text-gray-500 font-dmSans mb-2">Guest Details</p>
                      
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-[#e6c981]/20 rounded-full flex items-center justify-center">
                          <User size={14} className="text-[#c09b5a]" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 font-dmSans">Full Name</p>
                          <p className="text-sm text-gray-900 font-dmSans">{booking.full_name}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-[#e6c981]/20 rounded-full flex items-center justify-center">
                          <Mail size={14} className="text-[#c09b5a]" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 font-dmSans">Email</p>
                          <p className="text-sm text-gray-900 font-dmSans">{booking.full_name.toLowerCase().replace(' ', '.')}@example.com</p>
                        </div>
                      </div>
                      
                    </div>

                    {/* Stay Details Column */}
                    <div className="space-y-4">
                      <p className="text-xs font-medium text-gray-500 font-dmSans">Stay Details</p>
                      
                      <div>
                        <p className="text-xs text-gray-500 font-dmSans mb-1">Property</p>
                        <p className="font-sm text-gray-900 font-dmSans">{booking.property_name}</p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-xs text-gray-500 font-dmSans">Check-in</p>
                          <p className="text-sm text-gray-900 font-dmSans">{formatDate(booking.check_in)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 font-dmSans">Check-out</p>
                          <p className="text-sm text-gray-900 font-dmSans">{formatDate(booking.check_out)}</p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-xs text-gray-500 font-dmSans">Duration</p>
                          <p className="text-sm text-gray-900 font-dmSans">
                            {calculateNights(booking.check_in, booking.check_out)} nights
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 font-dmSans">Guests</p>
                          <p className="text-sm text-gray-900 font-dmSans">
                            {booking.number_of_guests} {booking.number_of_guests === 1 ? 'Guest' : 'Guests'}
                          </p>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="space-y-3">
                <button
                  onClick={handleTryAgain}
                  className="block w-full bg-[linear-gradient(90deg,#c09b5a,#e6c981,#c09b5a)]
                             bg-[length:200%_100%] bg-right hover:bg-left
                             text-white py-3.5 rounded-lg font-medium transition-all duration-500 
                             shadow-lg hover:shadow-xl 
                             text-center font-dmSans flex items-center justify-center gap-2 group"
                >
                  <span>Try Again</span>
                  <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform duration-500" />
                </button>
                <Link
                  href="/bookings"
                  className="block w-full py-3.5 border border-gray-200 rounded-xl text-gray-700 hover:border-[#c09b5a] hover:bg-[#e6c981]/5 transition-all duration-300 text-center font-dmSans"
                >
                  View My Bookings
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Show success if payment succeeded
  return (
    <div className="min-h-screen bg-[#fafaf7]">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <button
              onClick={() => router.push('/homestays')}
              className="flex items-center gap-2 text-gray-600 hover:text-[#c09b5a] transition-colors group"
            >
              <div className="w-8 h-8 rounded-full bg-gray-100 group-hover:bg-[#e6c981]/20 flex items-center justify-center transition-colors">
                <Home size={18} className="group-hover:text-[#c09b5a]" />
              </div>
              <span className="font-dmSans text-sm">Home</span>
            </button>
            
            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-[#c09b5a]" />
              <span className="text-sm font-medium text-gray-900 font-dmSans">Booking Confirmed</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          {/* Success Header */}
          <div className="bg-gradient-to-r from-green-500 to-green-600 px-8 py-8 text-center">
            <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={40} className="text-white" />
            </div>
            <h1 className="text-2xl text-white font-canela mb-2">Payment Successful!</h1>
            <p className="text-white/90 font-dmSans text-sm">
              Your booking has been confirmed
            </p>
          </div>

          {/* Content */}
          <div className="p-8">
            {/* Success Message */}
            <div className="bg-green-50 border border-green-100 rounded-xl p-4 mb-6">
              <p className="text-green-600 text-sm font-dmSans flex items-start gap-2">
                <CheckCircle size={16} className="flex-shrink-0 mt-0.5" />
                <span>A confirmation receipt has been sent to your email.</span>
              </p>
            </div>
            
            {/* Booking Details - Wider Layout */}
            {booking && (
              <div className="space-y-6 mb-8">
                {/* Combined Guest & Stay Details */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="text-sm font-medium text-gray-700 mb-4 font-dmSans flex items-center gap-2">
                    <Receipt size={16} className="text-[#c09b5a]" />
                    Booking Details
                  </h3>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Guest Information Column */}
                    <div className="space-y-4">
                      <p className="text-xs font-medium text-gray-500 font-dmSans">Guest Information</p>
                      
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-[#e6c981]/20 rounded-full flex items-center justify-center">
                          <User size={14} className="text-[#c09b5a]" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 font-dmSans">Full Name</p>
                          <p className="text-sm text-gray-900 font-dmSans">{booking.full_name}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-[#e6c981]/20 rounded-full flex items-center justify-center">
                          <Mail size={14} className="text-[#c09b5a]" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 font-dmSans">Email</p>
                          <p className="text-sm text-gray-900 font-dmSans">{booking.full_name.toLowerCase().replace(' ', '.')}@example.com</p>
                        </div>
                      </div>
                      
                    </div>

                    {/* Stay Details Column */}
                    <div className="space-y-4">
                      <p className="text-xs font-medium text-gray-500 font-dmSans">Stay Details</p>
                      
                      <div>
                        <p className="text-xs text-gray-500 font-dmSans mb-1">Property</p>
                        <p className="font-sm text-gray-900 font-dmSans">{booking.property_name}</p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-xs text-gray-500 font-dmSans">Check-in</p>
                          <p className="text-sm text-gray-900 font-dmSans">{formatDate(booking.check_in)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 font-dmSans">Check-out</p>
                          <p className="text-sm text-gray-900 font-dmSans">{formatDate(booking.check_out)}</p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-xs text-gray-500 font-dmSans">Duration</p>
                          <p className="text-sm text-gray-900 font-dmSans">
                            {calculateNights(booking.check_in, booking.check_out)} nights
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 font-dmSans">Guests</p>
                          <p className="text-sm text-gray-900 font-dmSans">
                            {booking.number_of_guests} {booking.number_of_guests === 1 ? 'Guest' : 'Guests'}
                          </p>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>

                {/* Payment Summary */}
                <div className="bg-gradient-to-r from-[#c09b5a]/10 to-[#e6c981]/10 rounded-xl p-6">
                  <h3 className="text-sm font-medium text-gray-700 mb-4 font-dmSans flex items-center gap-2">
                    <CreditCard size={16} className="text-[#c09b5a]" />
                    Payment Summary
                  </h3>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 font-dmSans">Total Amount Paid</span>
                    <span className="text-2xl font-light text-[#c09b5a] font-canela">
                      RM {parseFloat(booking.amount_paid).toFixed(2)}
                    </span>
                  </div>
                </div>
                
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-3">
              <Link
                href={`/bookings/${bookingId}`}
                className="block w-full bg-[linear-gradient(90deg,#c09b5a,#e6c981,#c09b5a)]
                           bg-[length:200%_100%] bg-right hover:bg-left
                           text-white py-3.5 rounded-lg font-medium transition-all duration-500 
                           shadow-lg hover:shadow-xl 
                           text-center font-dmSans flex items-center justify-center gap-2 group"
              >
                <span>View Booking Details</span>
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform duration-500" />
              </Link>
              <Link
                href="/bookings"
                className="block w-full py-3.5 border border-gray-200 rounded-lg text-gray-700 hover:border-[#c09b5a] hover:bg-[#e6c981]/5 transition-all duration-300 text-center font-dmSans"
              >
                View All My Bookings
              </Link>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}