"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"
import {
  Calendar,
  Home,
  MapPin,
  ChevronRight,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  RefreshCw,
  Search,
  CreditCard,
  Users,
  Ban
} from "lucide-react"

import { useNotification } from "@/modules/ui/notificationProvider"
import { authFetch } from "@/lib/api/auth/authFetch"
import LoadingSpinner from "@/components/loadingSpinner"

type Booking = {
  id: string
  property_name: string
  property: number  // This is the property ID
  unit_number: number
  check_in: string
  check_out: string
  total_price: string
  amount_paid: string
  amount_due_now: string
  security_deposit: string
  service_charge: string
  status: string
  user_email: string
  phone_number: string
  full_name?: string
  created_at: string
  addons: string,
  addons_total: string,
  activities: string,
  activities_total: string,
  package: string,
}

type PropertyImage = {
  id: number
  image_url: string
  order: number
}

type TabType = "all" | "pending" | "confirmed" | "completed" | "cancelled"

const statusColors = {
  PENDING: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200", icon: Clock },
  CONFIRMED: { bg: "bg-green-50", text: "text-green-700", border: "border-green-200", icon: CheckCircle },
  COMPLETED: { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200", icon: CheckCircle },
  CANCELLED: { bg: "bg-red-50", text: "text-red-700", border: "border-red-200", icon: XCircle },
  EXPIRED: { bg: "bg-gray-50", text: "text-gray-700", border: "border-gray-200", icon: AlertCircle },
  PAYMENT_FAILED: { bg: "bg-red-50", text: "text-red-700", border: "border-red-200", icon: AlertCircle },
  CANCEL_REQUESTED: { bg: "bg-orange-50", text: "text-orange-700", border: "border-orange-200", icon: AlertCircle },
}

const statusLabels = {
  PENDING: "Pending Payment",
  CONFIRMED: "Confirmed",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  EXPIRED: "Expired",
  PAYMENT_FAILED: "Payment Failed",
  CANCEL_REQUESTED: "Cancel Requested",
}

export default function BookingsPage() {
  const router = useRouter()
  const { notify } = useNotification()
  
  const [bookings, setBookings] = useState<Booking[]>([])
  const [filteredBookings, setFilteredBookings] = useState<Booking[]>([])
  const [propertyImages, setPropertyImages] = useState<Record<number, string>>({})
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [activeTab, setActiveTab] = useState<TabType>("all")
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    fetchBookings()
  }, [])

  useEffect(() => {
    filterBookings()
  }, [bookings, activeTab, searchTerm])

  useEffect(() => {
    // Fetch property images for all unique property IDs
    if (bookings.length > 0) {
      const propertyIds = [...new Set(bookings.map(b => b.property))]
      fetchPropertyImages(propertyIds)
    }
  }, [bookings])

  const fetchBookings = async () => {
    try {
      setLoading(true)
      const res = await authFetch(
        `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/bookings/`
      )

      if (!res.ok) {
        throw new Error("Failed to fetch bookings")
      }

      const data = await res.json()
      const bookingsData = Array.isArray(data) ? data : data.results || []
      setBookings(bookingsData)
    } catch (err) {
      console.error("Error fetching bookings:", err)
      notify("Failed to load bookings", "error")
    } finally {
      setLoading(false)
    }
  }

  const fetchPropertyImages = async (propertyIds: number[]) => {
    try {
      const imageMap: Record<number, string> = {}
      
      // Fetch images for each property using the new images endpoint
      await Promise.all(
        propertyIds.map(async (propertyId) => {
          try {
            const res = await fetch(
              `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/properties/${propertyId}/images/`
            )
            
            if (res.ok) {
              const images: PropertyImage[] = await res.json()
              if (images.length > 0) {
                imageMap[propertyId] = images[0].image_url
              }
            }
          } catch (err) {
            console.error(`Error fetching images for property ${propertyId}:`, err)
          }
        })
      )
      
      setPropertyImages(imageMap)
    } catch (err) {
      console.error("Error fetching property images:", err)
    }
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    await fetchBookings()
    setRefreshing(false)
    notify("Bookings refreshed", "success")
  }

  const filterBookings = () => {
    let filtered = [...bookings]

    if (activeTab !== "all") {
      filtered = filtered.filter(b => b.status.toLowerCase() === activeTab)
    }

    if (searchTerm) {
      filtered = filtered.filter(b => 
        b.property_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.id.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    setFilteredBookings(filtered)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const getNights = (checkIn: string, checkOut: string) => {
    const start = new Date(checkIn)
    const end = new Date(checkOut)
    return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  }

  if (loading) {
    return <LoadingSpinner />
  }

  return (
    <div className="min-h-screen bg-[#fafaf7] pt-10 pb-10">
      <main className="mx-auto max-w-6xl px-6 py-10 font-dmSans pt-24">
        {/* Header with Refresh */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-canela text-black">My Bookings</h1>
            <p className="mt-2 text-sm text-black/60">
              View and manage all your homestay bookings
            </p>
          </div>
          
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <p className="text-sm text-gray-500 mb-1">Total Bookings</p>
            <p className="text-2xl font-canela text-gray-900">{bookings.length}</p>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <p className="text-sm text-gray-500 mb-1">Pending</p>
            <p className="text-2xl font-canela text-amber-600">
              {bookings.filter(b => b.status === "PENDING").length}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <p className="text-sm text-gray-500 mb-1">Cancelled</p>
            <p className="text-2xl font-canela text-red-600">
              {bookings.filter(b => b.status === "CANCELLED").length}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <p className="text-sm text-gray-500 mb-1">Confirmed</p>
            <p className="text-2xl font-canela text-green-600">
              {bookings.filter(b => b.status === "CONFIRMED").length}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <p className="text-sm text-gray-500 mb-1">Completed</p>
            <p className="text-2xl font-canela text-blue-600">
              {bookings.filter(b => b.status === "COMPLETED").length}
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by property name or booking ID..."
              className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:border-[#c09b5a] focus:ring-1 focus:ring-[#c09b5a] outline-none font-dmSans"
            />
          </div>
          
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-8 border-b border-black/10 overflow-x-auto pb-1">
          {["all", "pending", "confirmed", "completed", "cancelled"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as TabType)}
              className={`px-6 py-3 text-sm font-medium transition-all duration-300 relative whitespace-nowrap ${
                activeTab === tab
                  ? "text-black"
                  : "text-black/40 hover:text-black/60"
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
              {activeTab === tab && (
                <span className="absolute bottom-0 left-0 w-full h-0.5 bg-black" />
              )}
            </button>
          ))}

          <div className="ml-auto">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-all duration-300 hover:shadow-md disabled:opacity-50"
            >
              <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>

        </div>

        {/* Bookings List */}
        {filteredBookings.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center shadow-sm">
            <div className="w-20 h-20 bg-[#e6c981]/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Home size={32} className="text-[#c09b5a]" />
            </div>
            <h3 className="text-xl font-light text-gray-900 mb-2 font-canela">No bookings found</h3>
            <p className="text-gray-500 mb-6">
              {searchTerm ? "Try a different search term" : "You haven't made any bookings yet"}
            </p>
            <Link
              href="/homestays"
              className="inline-block px-6 py-3 bg-gradient-to-r from-[#c09b5a] to-[#e6c981] text-white rounded-lg font-medium hover:from-[#e6c981] hover:to-[#c09b5a] transition-all duration-500 shadow-md"
            >
              Browse Homestays
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((booking) => {
              const statusStyle = statusColors[booking.status as keyof typeof statusColors] || statusColors.PENDING
              const StatusIcon = statusStyle.icon
              const nights = getNights(booking.check_in, booking.check_out)
              const amountDue = parseFloat(booking.amount_due_now)
              const propertyImage = propertyImages[booking.property]

              return (
                <div
                  key={booking.id}
                  onClick={() => router.push(`/bookings/${booking.id}`)}
                  className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-lg transition-all duration-500 cursor-pointer hover:-translate-y-1 group"
                >
                  <div className="flex flex-col md:flex-row md:items-center gap-4">
                    {/* Property Image */}
                    <div className="relative md:w-24 h-24 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                      {propertyImage ? (
                      <Image
                        src={propertyImage}
                        alt={booking.property_name}
                        fill
                        sizes="110px"
                        className="object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#e6c981]/20 to-[#c09b5a]/20">
                          <Home size={32} className="text-[#c09b5a]/40" />
                        </div>
                      )}
                    </div>

                    {/* Booking Info */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="text-lg font-medium text-gray-900 group-hover:text-[#c09b5a] transition-colors">
                            {booking.property_name || `Property #${booking.property}`}
                          </h3>
                          <p className="text-xs text-gray-500 mt-1 font-mono uppercase">
                            #{booking.id.slice(0,8)}
                          </p>
                        </div>
                        
                        {/* Status Badge */}
                        <div className={`px-3 py-1.5 rounded-full ${statusStyle.bg} ${statusStyle.text} border ${statusStyle.border} flex items-center gap-1.5 text-xs font-medium`}>
                          <StatusIcon size={14} />
                          {statusLabels[booking.status as keyof typeof statusLabels] || booking.status}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3">
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Check-in</p>
                          <p className="text-sm font-medium text-gray-900">{formatDate(booking.check_in)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Check-out</p>
                          <p className="text-sm font-medium text-gray-900">{formatDate(booking.check_out)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Nights</p>
                          <p className="text-sm font-medium text-gray-900">{nights} nights</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Total</p>
                          <p className="text-sm font-medium text-[#c09b5a]">RM {parseFloat(booking.total_price).toFixed(2)}</p>
                        </div>
                      </div>

                      {/* Status-specific messages */}
                      {booking.status === "PENDING" && (
                        <div className="mt-3 flex items-center gap-2 text-xs text-amber-600 bg-amber-50 p-2 rounded-lg">
                          <Clock size={14} />
                          <span>Payment pending - RM {amountDue.toFixed(2)} due</span>
                        </div>
                      )}


                      {booking.status === "PAYMENT_FAILED" && (
                        <div className="mt-3 flex items-center gap-2 text-xs text-red-600 bg-red-50 p-2 rounded-lg">
                          <AlertCircle size={14} />
                          <span>Payment failed {/* - RM {amountDue.toFixed(2)} due*/}</span>
                        </div>
                      )} 

                      {booking.status === "CONFIRMED" && (
                        <div className="mt-3 flex items-center gap-2 text-xs text-green-600 bg-green-50 p-2 rounded-lg">
                          <CheckCircle size={14} />
                          <span>Confirmed • Deposit: RM {parseFloat(booking.security_deposit).toFixed(2)}</span>
                        </div>
                      )}

                      {booking.status === "COMPLETED" && (
                        <div className="mt-3 flex items-center gap-2 text-xs text-blue-600 bg-blue-50 p-2 rounded-lg">
                          <CheckCircle size={14} />
                          <span>Stay completed • Thank you for staying with us!</span>
                        </div>
                      )}

                      {booking.status === "CANCELLED" && (
                        <div className="mt-3 flex items-center gap-2 text-xs text-red-600 bg-red-50 p-2 rounded-lg">
                          <XCircle size={14} />
                          <span>Booking cancelled</span>
                        </div>
                      )}
                    </div>

                    {/* Chevron Icon */}
                    <ChevronRight size={20} className="text-gray-400 group-hover:text-[#c09b5a] group-hover:translate-x-1 transition-all duration-300 hidden md:block" />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}