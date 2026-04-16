"use client"

import React, { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import {
  ChevronLeft,
  Calendar,
  Home,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  CreditCard,
  Phone,
  Mail,
  User,
  RefreshCw,
  ArrowRight,
  Ban,
  Users,
  Bed,
  Bath,
  Square
} from "lucide-react"

import { useNotification } from "@/modules/ui/notificationProvider"
import { authFetch } from "@/lib/api/auth/authFetch"
import LoadingSpinner from "@/components/loadingSpinner"

type BookingDetails = {
  id: string
  property_name: string
  property: number
  unit_number: number
  check_in: string
  check_out: string
  total_price: string
  amount_paid: string
  amount_due_now: string
  security_deposit: string
  service_charge: string
  status: string
  user_id: string
  user_email: string
  phone_number: string
  id_number: string
  full_name?: string
  created_at: string
  completed_at?: string
  cancelled_at?: string
  refund_amount?: string
  addons?: string[],
  addons_total?: string
  activities?: string[],
  activities_total?: string
  package: string,
}

type PropertyDetails = {
  id: number
  max_guests: number
  bedrooms: number
  bathrooms: number
  sqft: number
}

type PropertyImage = {
  id: number
  image_url: string
  order: number
}

type PropertyImagesResponse = PropertyImage[]

const statusColors = {
  PENDING: { 
    bg: "bg-amber-50", 
    text: "text-amber-700", 
    border: "border-amber-200", 
    icon: Clock,
    label: "Pending Payment"
  },
  CONFIRMED: { 
    bg: "bg-green-50", 
    text: "text-green-700", 
    border: "border-green-200", 
    icon: CheckCircle,
    label: "Confirmed"
  },
  COMPLETED: { 
    bg: "bg-blue-50", 
    text: "text-blue-700", 
    border: "border-blue-200", 
    icon: CheckCircle,
    label: "Completed"
  },
  CANCELLED: { 
    bg: "bg-red-50", 
    text: "text-red-700", 
    border: "border-red-200", 
    icon: XCircle,
    label: "Cancelled"
  },
  EXPIRED: { 
    bg: "bg-gray-50", 
    text: "text-gray-700", 
    border: "border-gray-200", 
    icon: AlertCircle,
    label: "Expired"
  },
  PAYMENT_FAILED: { 
    bg: "bg-red-50", 
    text: "text-red-700", 
    border: "border-red-200", 
    icon: AlertCircle,
    label: "Payment Failed"
  },
  CANCEL_REQUESTED: { 
    bg: "bg-orange-50", 
    text: "text-orange-700", 
    border: "border-orange-200", 
    icon: AlertCircle,
    label: "Cancel Requested"
  },
}

export default function BookingDetailsPage() {
  const router = useRouter()
  const params = useParams()
  const bookingId = params.id as string

  const { notify } = useNotification()

  const [booking, setBooking] = useState<BookingDetails | null>(null)
  const [propertyImages, setPropertyImages] = useState<PropertyImage[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [showCancelModal, setShowCancelModal] = useState(false)
  const [imageError, setImageError] = useState(false)

  const [propertyDetails, setPropertyDetails] = useState<PropertyDetails | null>(null)

  useEffect(() => {
    if (bookingId) {
      fetchBookingDetails()
    }
  }, [bookingId])

  useEffect(() => {
    if (booking?.property_name) {
        fetchPropertyImages(booking.property)
        fetchPropertyDetails(booking.property_name)
    }
  }, [booking])

  const fetchBookingDetails = async () => {
    try {
      const res = await authFetch(
        `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/bookings/${bookingId}/`
      )

      if (!res.ok) {
        throw new Error("Failed to fetch booking details")
      }

      const data = await res.json()
      setBooking(data)
      console.log("Fetched booking details:", data)
    } catch (err) {
      console.error("Error fetching booking:", err)
      notify("Failed to load booking details", "error")
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const fetchPropertyImages = async (propertyId: number) => {
    try {
      setImageError(false)
      
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/properties/${propertyId}/images/`
      )

      if (res.ok) {
        const data: PropertyImagesResponse = await res.json()
        setPropertyImages(data)
      }
    } catch (err) {
      console.error("Error fetching property images:", err)
    }
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    await fetchBookingDetails()
    notify("Booking details refreshed", "success")
  }

  const handleCancelBooking = async () => {
    if (!booking) return

    setCancelling(true)
    try {
      const res = await authFetch(
        `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/bookings/${bookingId}/cancel/`,
        {
          method: "POST"
        }
      )

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || "Failed to cancel booking")
      }

      notify("Booking cancelled successfully", "success")
      setShowCancelModal(false)
      await fetchBookingDetails()
    } catch (err) {
      console.error("Cancel error:", err)
      notify(err instanceof Error ? err.message : "Failed to cancel booking", "error")
    } finally {
      setCancelling(false)
    }
  }

  const handlePayNow = () => {
    router.push(`/payment/${bookingId}`)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const getNights = (checkIn: string, checkOut: string) => {
    const start = new Date(checkIn)
    const end = new Date(checkOut)
    return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  }

  const canCancel = () => {
    if (!booking) return false
    const nonCancellableStates = ["COMPLETED", "CANCELLED", "EXPIRED","CANCEL_REQUESTED","PAYMENT_FAILED"]
    return !nonCancellableStates.includes(booking.status)
  }

  const canPay = () => {
    if (!booking) return false
    return booking.status === "PENDING" //|| booking.status === "PAYMENT_FAILED"
  }

  const showCancelRequestedBanner = () => {
    if (!booking) return false
    return booking.status === "CANCEL_REQUESTED"
  }

  const showDueAmount = () => {
    if (!booking) return false
    return booking.status === "PENDING" //|| booking.status === "PAYMENT_FAILED"
  }

  if (loading) {
    return <LoadingSpinner />
  }

  if (!booking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fafaf7]">
        <div className="text-center">
          <h2 className="text-2xl font-light text-gray-900 mb-4 font-canela">Booking Not Found</h2>
          <Link 
            href="/bookings" 
            className="text-[#c09b5a] hover:text-[#e6c981] transition-colors font-dmSans"
          >
            Back to My Bookings
          </Link>
        </div>
      </div>
    )
  }

  const slugify = (text: string) => {
    return text
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
    }

  const fetchPropertyDetails = async (propertyName: string) => {
    try {
        const slug = slugify(propertyName)

        const res = await fetch(
        `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/properties/${slug}/`
        )

        if (!res.ok) {
        console.error("Failed to fetch property details")
        return
        }

        const data = await res.json()
        setPropertyDetails(data)

    } catch (err) {
        console.error("Error fetching property details:", err)
    }
    }

  const statusStyle = statusColors[booking.status as keyof typeof statusColors] || statusColors.PENDING
  const StatusIcon = statusStyle.icon
  const nights = getNights(booking.check_in, booking.check_out)
  const mainImage = propertyImages.find(img => img.order === 0) || propertyImages[0]

  return (
    <div className="min-h-screen bg-[#fafaf7] pt-10 pb-10">
      <main className="mx-auto max-w-5xl px-6 py-10 font-dmSans pt-24">
        
        {/* Header with Navigation and Refresh */}
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/bookings" 
            className="flex items-center gap-2 text-gray-600 hover:text-[#c09b5a] transition-colors group"
          >
            <div className="w-8 h-8 rounded-full bg-gray-100 group-hover:bg-[#e6c981]/20 flex items-center justify-center transition-colors">
              <ChevronLeft size={18} className="group-hover:text-[#c09b5a]" />
            </div>
            <span className="font-dmSans text-sm">Back to Bookings</span>
          </Link>
          
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-all duration-300 hover:shadow-md disabled:opacity-50"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>

        {/* Status Banner */}
        <div className={`mb-6 p-4 rounded-xl ${statusStyle.bg} border ${statusStyle.border} flex items-center justify-between flex-wrap gap-4`}>
          <div className="flex items-center gap-3">
            <StatusIcon size={24} className={statusStyle.text} />
            <div>
              <h2 className={`font-medium ${statusStyle.text}`}>
                {statusStyle.label}
              </h2>
              <p className="text-sm text-gray-600">
                Booking #<span className="uppercase">{booking.id.slice(0,8)}</span>
              </p>
            </div>
          </div>
          
          <div className="flex gap-2">
            {canPay() && (
              <button
                onClick={handlePayNow}
                className="px-4 py-2 
                           bg-[linear-gradient(90deg,#c09b5a,#e6c981,#c09b5a)]
                           bg-[length:200%_100%] bg-right hover:bg-left
                           text-white py-3.5 rounded-lg font-medium transition-all duration-500 
                           shadow-lg hover:shadow-xl text-center font-dmSans flex items-center 
                           justify-center gap-2 group"
              >
                Try Again
                <ArrowRight size={16} />
              </button>
            )}
            
            {canCancel() && (
              <button
                onClick={() => setShowCancelModal(true)}
                className="px-4 py-2 bg-white border border-red-200 text-red-600 rounded-lg text-sm font-medium hover:bg-red-50 transition-colors flex items-center gap-2"
              >
                <Ban size={16} />
                Cancel Booking
              </button>
            )}
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid md:grid-cols-3 gap-6">
          
          {/* Left Column - Main Details */}
          <div className="md:col-span-2 space-y-6">
            
            {/* Property Card */}
            <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4 font-dmSans flex items-center gap-2">
                <Home size={18} className="text-[#c09b5a]" />
                Homestay Details
              </h2>
              
              <div className="flex items-start gap-4">
                {/* Property Image from images endpoint */}
                <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                  {mainImage?.image_url && !imageError ? (
                    <Image
                      src={mainImage.image_url}
                      alt={booking.property_name}
                      fill
                      sizes="110px"
                      className="object-cover"
                      priority
                      onError={() => setImageError(true)}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#e6c981]/20 to-[#c09b5a]/20">
                      <Home size={32} className="text-[#c09b5a]/40" />
                    </div>
                  )}
                </div>
                
                 <div className="flex-1 justify-center">
                    <h3 className="text-xl font-medium text-gray-900 mb-1">
                        {booking.property_name || `Property #${booking.property}`}
                    </h3>

                    {propertyDetails && (
                        <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-600">

                        <div className="flex items-center gap-1">
                            <Users size={14} />
                            {propertyDetails.max_guests} Guests
                        </div>

                        <div className="flex items-center gap-1">
                            <Bed size={14} />
                            {propertyDetails.bedrooms} Bedrooms
                        </div>

                        <div className="flex items-center gap-1">
                            <Bath size={14} />
                            {propertyDetails.bathrooms} Bathrooms
                        </div>

                        <div className="flex items-center gap-1">
                            <Square size={14} />
                            {propertyDetails.sqft} sqft
                        </div>

                    </div>
                    )}
                    </div>
              </div>
            </div>

            {/* Stay Details Card */}
            <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4 font-dmSans flex items-center gap-2">
                <Calendar size={18} className="text-[#c09b5a]" />
                Stay Details
              </h2>
              
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Check-in</p>
                  <p className="font-medium text-gray-900">{formatDate(booking.check_in)}</p>
                  <p className="text-xs text-gray-400 mt-1">After 3:00 PM</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Check-out</p>
                  <p className="font-medium text-gray-900">{formatDate(booking.check_out)}</p>
                  <p className="text-xs text-gray-400 mt-1">Before 12:00 PM</p>
                </div>
              </div>
              
              <div className="mt-4 p-3 bg-gray-200 rounded-lg">
                <p className="text-sm text-gray-600">
                  <span className="font-medium">{nights} nights</span>
                </p>
              </div>

              {/* Extras (Add-ons, Activities, Package) */}
              {(booking.addons || booking.activities || booking.package) && (
                <div className="mt-4 pt-4 border-t border-gray-100 space-y-3">
                  
                  {booking.package && (
                    <div>
                      <p className="text-xs text-gray-500">Package</p>
                      <p className="text-sm text-gray-900">{booking.package}</p>
                    </div>
                  )}

                  {booking.addons && booking.addons.length > 0 && (
                    <div>
                      <p className="text-xs text-gray-500">Add-ons</p>
                      <ul className="text-sm text-gray-900 list-disc list-inside">
                        {booking.addons.map((addon: string, index: number) => (
                          <li key={index}>{addon}</li>
                        ))}
                      </ul>
                      {booking.addons_total && (
                        <p className="text-xs text-gray-500 mt-1">
                          Total: RM {parseFloat(booking.addons_total).toFixed(2)}
                        </p>
                      )}
                    </div>
                  )}

                  {booking.activities && booking.activities.length > 0 && (
                    <div>
                      <p className="text-xs text-gray-500">Activities</p>
                      <ul className="text-sm text-gray-900 list-disc list-inside">
                        {booking.activities.map((activity: string, index: number) => (
                          <li key={index}>{activity}</li>
                        ))}
                      </ul>
                      {booking.activities_total && (
                        <p className="text-xs text-gray-500 mt-1">
                          Total: RM {parseFloat(booking.activities_total).toFixed(2)}
                        </p>
                      )}
                    </div>
                  )}

                </div>
              )}

            </div>

            {/* Guest Information Card */}
            <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4 font-dmSans flex items-center gap-2">
                <User size={18} className="text-[#c09b5a]" />
                Guest Information
              </h2>
              
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <User size={16} className="text-gray-400 mt-1" />
                  <div>
                    <p className="text-xs text-gray-500">Full Name</p>
                    <p className="text-sm text-gray-900">{booking.full_name || "Not provided"}</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <Mail size={16} className="text-gray-400 mt-1" />
                  <div>
                    <p className="text-xs text-gray-500">Email</p>
                    <p className="text-sm text-gray-900">{booking.user_email}</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <Phone size={16} className="text-gray-400 mt-1" />
                  <div>
                    <p className="text-xs text-gray-500">Phone</p>
                    <p className="text-sm text-gray-900">{booking.phone_number}</p>
                  </div>
                </div>
                

              </div>
            </div>
          </div>

          {/* Right Column - Payment Summary */}
          <div className="md:col-span-1 space-y-6">
            
            {/* Payment Summary Card */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden sticky top-24">
              <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-[#e6c981]/10 to-transparent">
                <h3 className="text-lg font-medium text-gray-900 font-dmSans flex items-center gap-2">
                  <CreditCard size={18} className="text-[#c09b5a]" />
                  Payment Summary
                </h3>
              </div>
              
              <div className="p-6">
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Accommodation ({nights} nights)</span>
                    <span className="text-gray-900">RM {parseFloat(booking.total_price).toFixed(2)}</span>
                  </div>
                  
                  {booking.addons_total && parseFloat(booking.addons_total) > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Add-ons</span>
                      <span className="text-gray-900">RM {parseFloat(booking.addons_total).toFixed(2)}</span>
                    </div>
                  )}
                  
                  {booking.activities_total && parseFloat(booking.activities_total) > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Activities</span>
                      <span className="text-gray-900">RM {parseFloat(booking.activities_total).toFixed(2)}</span>
                    </div>
                  )}
                  
                  <div className="flex justify-between text-xs text-gray-500 pt-2 border-t border-gray-100">
                    <span>Processing fee</span>
                    <span>RM {parseFloat(booking.service_charge).toFixed(2)}</span>
                  </div>
                  
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Security deposit</span>
                    <span>RM {parseFloat(booking.security_deposit).toFixed(2)}</span>
                  </div>
                </div>
                
                <div className="border-t border-gray-100 pt-4 mb-4">
                  <div className="flex justify-between items-baseline">
                    <span className="text-gray-900 font-medium">Total</span>
                    <span className="text-xl font-light text-[#c09b5a] font-canela">
                      RM {parseFloat(booking.total_price).toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Payment Status Details */}
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Amount paid</span>
                    <span className="text-green-600 font-medium">
                      RM {parseFloat(booking.amount_paid).toFixed(2)}
                    </span>
                  </div>
                  
                  {showDueAmount() && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Amount due</span>
                      <span className="text-amber-600 font-medium">
                        RM {parseFloat(booking.amount_due_now).toFixed(2)}
                      </span>
                    </div>
                  )}

                  {(booking.status === "CANCELLED" || booking.status === "COMPLETED") &&
                    booking.refund_amount &&
                    parseFloat(booking.refund_amount) > 0 && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Refund amount</span>
                        <span className="text-blue-600 font-medium">
                          RM {parseFloat(booking.refund_amount).toFixed(2)}
                        </span>
                      </div>
                  )}

                </div>

                {/* Booking Created Date */}
                <div className="mt-6 pt-4 border-t border-gray-100">
                  <p className="text-xs text-gray-400">
                    Booked on {new Date(booking.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                  {booking.completed_at && (
                    <p className="text-xs text-gray-400 mt-1">
                      Completed on {new Date(booking.completed_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  )}
                  {booking.cancelled_at && (
                    <p className="text-xs text-gray-400 mt-1">
                      Cancelled on {new Date(booking.cancelled_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Cancel Modal */}
        {showCancelModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div 
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowCancelModal(false)}
            />
            
            <div className="relative bg-white rounded-xl shadow-xl max-w-md w-full p-6">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle size={24} className="text-red-600" />
              </div>
              
              <h3 className="text-2xl font-canela text-gray-900 text-center mb-2">Cancel Booking</h3>
              <p className="text-sm text-gray-600 text-center mb-6">
                Are you sure you want to cancel this booking? 
                {booking.status === "CONFIRMED" && " A refund may be processed according to our cancellation policy."}
                {booking.status === "PENDING" && " No payment has been processed yet."}
              </p>
              
              <div className="flex gap-3">
                <button
                  onClick={() => setShowCancelModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-100 duration-300 transition-colors"
                >
                  No, Keep It
                </button>
                <button
                  onClick={handleCancelBooking}
                  disabled={cancelling}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {cancelling ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Cancelling...
                    </>
                  ) : (
                    'Yes, Cancel'
                  )}
                </button>
              </div>
              
              <p className="text-xs text-gray-400 text-center mt-4">
                This action cannot be undone.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}