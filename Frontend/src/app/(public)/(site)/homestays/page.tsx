// app/homestays/page.tsx
"use client"

import DatePicker from "react-datepicker"
import { useEffect, useState, useRef } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useAuth } from "@/modules/auth/authProvider"
import Link from "next/link"
import Image from "next/image"
import "react-datepicker/dist/react-datepicker.css"
import { 
  Search,
  Calendar,
  Users,
  X,
  ChevronDown,
  Loader2,
  Bed,
  Bath,
  Square,
  Wifi,
  Wind,
  Coffee,
  Droplets,
  Tv,
  Flame,
  Car,
  Waves,
  Sparkles,
  Home,
  CheckCircle,
  XCircle
} from "lucide-react"
import { useNotification } from "@/modules/ui/notificationProvider"
import LoadingSpinner from "@/components/loadingSpinner"

type Category = {
  id: number
  name: string
  slug: string
  is_active: boolean
  created_at: string
}

type PropertyImage = {
  id: number
  image_url: string
  order: number
}

type AvailabilityProperty = {
  id: number
  name: string
  slug: string
  category: Category
  price_per_night: string
  max_guests: number
  bedrooms: number
  bathrooms: number
  sqft: number
  available_units: number
  is_available: boolean 
  total_price: string
  images: PropertyImage[]
}

type FilterState = {
  search: string
  category: string
  guests: number
  sortBy: string
}

export default function HomestaysPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { notify } = useNotification()
  const dateInputRef = useRef<HTMLInputElement>(null)
  const checkOutInputRef = useRef<HTMLInputElement>(null)

  const [fullyBookedDates, setFullyBookedDates] = useState<string[]>([])

  const { profile, loading: authLoading } = useAuth()

  const isInitialMount = useRef(true)

  const resultsRef = useRef<HTMLDivElement>(null)
  
  // State
  const [properties, setProperties] = useState<AvailabilityProperty[]>([])
  const [allProperties, setAllProperties] = useState<AvailabilityProperty[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  const [likedProperties, setLikedProperties] = useState<number[]>([])
  
  // Availability states - initialize from URL params
  const [checkIn, setCheckIn] = useState(searchParams.get('checkIn') || "")
  const [checkOut, setCheckOut] = useState(searchParams.get('checkOut') || "")
  const [filters, setFilters] = useState<FilterState>({
    search: "",
    category: searchParams.get('category') || "",
    guests: Number(searchParams.get('guests')) || 2,
    sortBy: "availability_first" // Changed default to availability_first
  })

  const [hasSearched, setHasSearched] = useState(false)

  // Get today's date for min attribute
  function getMinCheckInDate() {
    const now = new Date()

    if (isTodayDisabled()) {
      // move to tomorrow
      const tomorrow = new Date()
      tomorrow.setDate(now.getDate() + 1)
      return tomorrow.toISOString().split('T')[0]
    }

    return now.toISOString().split('T')[0]
  }

  // Load categories and all properties on mount
  useEffect(() => {
    fetchCategories()
    fetchAllProperties()
  }, [])

  useEffect(() => {
    fetchFullyBookedDates()
}, [])

  useEffect(() => {
    if (!isInitialMount.current) return
    isInitialMount.current = false
    
    const initialCheckIn = searchParams.get("checkIn")
    const initialCheckOut = searchParams.get("checkOut")

    const todayStr = new Date().toISOString().split('T')[0]

    if (initialCheckIn === todayStr && isTodayDisabled()) {
      notify("Same-day booking is closed after 1:00 PM", "warning")
    }

    if (initialCheckIn && initialCheckOut) {
      setHasSearched(true)
      fetchAvailability(initialCheckIn, initialCheckOut)
    }
  }, [])

  const fetchCategories = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/categories/`)
      if (res.ok) {
        const data = await res.json()
        setCategories(Array.isArray(data) ? data : data.results || [])
      }
    } catch (err) {
      console.error("Failed to fetch categories:", err)
    }
  }

  const fetchAllProperties = async () => {
    try {
      setInitialLoading(true)
      const res = await fetch(`${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/properties/`)
      
      if (!res.ok) {
        throw new Error("Failed to fetch homestays")
      }
      
      const data = await res.json()
      const propertiesData = Array.isArray(data) ? data : data.results || []
      
      const transformedProperties = propertiesData.map((p: any) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        category: p.category,
        price_per_night: p.price_per_night,
        max_guests: p.max_guests,
        bedrooms: p.bedrooms,
        bathrooms: p.bathrooms,
        sqft: p.sqft,
        available_units: p.total_units || 1,
        is_available: true, // When showing all properties (no date filter), all are considered available
        total_price: p.price_per_night,
        images: p.images || []
      }))
      
      setAllProperties(transformedProperties)
      setProperties(transformedProperties)
    } catch (err) {
      console.error("Error fetching all homestays:", err)
      notify("Failed to load homestays", "error")
    } finally {
      setInitialLoading(false)
    }
  }

  // Accept optional date params so we can call this from the mount effect
  // before React state has settled, as well as from the button handler.
  const fetchAvailability = async (overrideCheckIn?: string, overrideCheckOut?: string) => {
    const resolvedCheckIn = overrideCheckIn ?? checkIn
    const resolvedCheckOut = overrideCheckOut ?? checkOut

    if (!resolvedCheckIn || !resolvedCheckOut) return
    
    setLoading(true)
    try {
      const params = new URLSearchParams({
        check_in: resolvedCheckIn,
        check_out: resolvedCheckOut,
        guests: filters.guests.toString()
      })
      
      if (filters.category) {
        params.append("category", filters.category)
      }
      
      const url = `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/availability/?${params.toString()}`
      console.log("Fetching availability:", url)
      
      const res = await fetch(url)
      
      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.detail || "Failed to check availability")
      }
      
      const data = await res.json()
      console.log("Raw API response:", data)
      
      // Handle paginated response
      const propertiesData = Array.isArray(data) ? data : data.results || []
      
      // ✅ IMPORTANT: Map the API response to include is_available from the backend
      const mappedProperties = propertiesData.map((property: any) => ({
        id: property.id,
        name: property.name,
        slug: property.slug,
        category: property.category,
        price_per_night: property.price_per_night,
        max_guests: property.max_guests,
        bedrooms: property.bedrooms,
        bathrooms: property.bathrooms,
        sqft: property.sqft,
        available_units: property.available_units, // From backend annotation
        is_available: property.is_available, // From backend annotation (THIS IS KEY)
        total_price: property.total_price, // From backend annotation
        images: property.images || []
      }))
      
      console.log("Mapped properties with is_available:", mappedProperties.map((p: AvailabilityProperty) => ({ 
        name: p.name, 
        is_available: p.is_available,
        available_units: p.available_units 
      })))
      
      setProperties(mappedProperties)
      
      if (mappedProperties.length === 0) {
        notify("No homestays available for selected dates", "info")
      }
    } catch (err) {
      console.error("Error checking availability:", err)
      notify(err instanceof Error ? err.message : "Failed to check availability", "error")
    } finally {
      setLoading(false)
    }
  }

const isFullyBooked = (date: Date) => {
  const formatted = date.toLocaleDateString("en-CA")
  return fullyBookedDates.includes(formatted)
}

const fetchFullyBookedDates = async () => {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/availability/fully-booked-dates/`
    )

    if (!res.ok) return

    const data = await res.json()
    console.log("Fully booked dates:", data)

    setFullyBookedDates(data)
  } catch (err) {
    console.error("Failed to fetch fully booked dates", err)
  }
}

  const updateUrl = (newCheckIn: string, newCheckOut: string, newGuests: number) => {
    const params = new URLSearchParams(searchParams.toString())

    if (newCheckIn) params.set("checkIn", newCheckIn)
    else params.delete("checkIn")

    if (newCheckOut) params.set("checkOut", newCheckOut)
    else params.delete("checkOut")

    if (newGuests !== 2) params.set("guests", newGuests.toString())
    else params.delete("guests")

    router.replace(`/homestays?${params.toString()}`, { scroll: false })
  }

  const handleSetCheckIn = (date: string) => {
    setCheckIn(date)

    // Reset checkout if invalid
    if (checkOut && checkOut <= date) {
      setCheckOut("")
    }
  }

  const handleSetCheckOut = (date: string) => {
    setCheckOut(date)
  }

  const handleSetGuests = (guestCount: number) => {
    setFilters((prev) => ({
      ...prev,
      guests: guestCount
    }))
  }

  // Only called when user explicitly clicks the button
  const handleSearch = () => {
    if (!checkIn || !checkOut) {
      notify("Please select check-in and check-out dates", "error")
      return
    }

    setHasSearched(true)

    updateUrl(checkIn, checkOut, filters.guests)

    fetchAvailability()

    // 👇 scroll to results
    setTimeout(() => {
      resultsRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      })
    }, 200) // small delay ensures DOM updates
  }

  const clearDates = () => {
    setCheckIn("")
    setCheckOut("")

    setHasSearched(false)

    updateUrl("", "", filters.guests)

    setProperties(allProperties)
  }

  const clearFilters = () => {
    // Reset filters
    setFilters({
      search: "",
      category: "",
      guests: 2,
      sortBy: "availability_first"
    })

    // Reset search mode
    setHasSearched(false)

    // Reset properties back to ALL
    setProperties(allProperties)

    // Clean URL
    const params = new URLSearchParams(searchParams.toString())
    params.delete('category')
    params.delete('guests')

    router.replace(`/homestays?${params.toString()}`, { scroll: false })
  }

  const toggleLike = (propertyId: number) => {
    setLikedProperties(prev => 
      prev.includes(propertyId) 
        ? prev.filter(id => id !== propertyId)
        : [...prev, propertyId]
    )
  }

  const handleAlternativeDates = (propertySlug: string) => {
    notify("Please select different dates for this homestay", "info")
  }

  // Filter and sort properties client-side - NOW WITH AVAILABILITY FIRST SORTING
  const filteredProperties = properties
    .filter(property => {
      if (filters.search && !property.name.toLowerCase().includes(filters.search.toLowerCase())) {
        return false
      }
      if (filters.category && property.category.slug !== filters.category) {
        return false
      }
      if (filters.guests > property.max_guests) {
        return false
      }
      return true
    })
    .sort((a, b) => {
      // First priority: Sort by availability (available first, then unavailable)
      if (filters.sortBy === "availability_first" || filters.sortBy === "price_per_night") {
        if (a.is_available !== b.is_available) {
          return a.is_available ? -1 : 1
        }
      }
      
      // Then apply secondary sort
      switch (filters.sortBy) {
        case "price_low":
          return parseFloat(a.price_per_night) - parseFloat(b.price_per_night)
        case "price_high":
          return parseFloat(b.price_per_night) - parseFloat(a.price_per_night)
        case "availability_first":
          // After availability, sort by price low to high by default
          return parseFloat(a.price_per_night) - parseFloat(b.price_per_night)
        default:
          return 0
      }
    })

  const getAmenityIcon = (name: string) => {
    const lower = name.toLowerCase()
    if (lower.includes('wifi')) return <Wifi size={14} className="text-gray-600" />
    if (lower.includes('air')) return <Wind size={14} className="text-gray-600" />
    if (lower.includes('coffee')) return <Coffee size={14} className="text-gray-600" />
    if (lower.includes('pool')) return <Droplets size={14} className="text-gray-600" />
    if (lower.includes('tv')) return <Tv size={14} className="text-gray-600" />
    if (lower.includes('bbq')) return <Flame size={14} className="text-gray-600" />
    if (lower.includes('parking')) return <Car size={14} className="text-gray-600" />
    if (lower.includes('beach')) return <Waves size={14} className="text-gray-600" />
    return <Sparkles size={14} className="text-gray-600" />
  }

  if (initialLoading) {
    return <LoadingSpinner />
  }

const CHECK_IN_HOUR = 15 // 3 PM
const CUTOFF_HOURS = 2   // → 1 PM cutoff

function isTodayDisabled() {
  const now = new Date()

  const checkIn = new Date()
  checkIn.setHours(CHECK_IN_HOUR, 0, 0, 0)

  const cutoff = new Date(checkIn.getTime() - CUTOFF_HOURS * 60 * 60 * 1000)

  return now >= cutoff
}

const isDateDisabled = (date: Date) => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const current = new Date(date)
  current.setHours(0, 0, 0, 0)

  const isPast = current < today

  const isToday =
    current.getTime() === today.getTime()

  const isTodayBlocked =
    isToday && isTodayDisabled()

  const isBooked = isFullyBooked(current)

  return isPast || isTodayBlocked || isBooked
}

const renderCheckInDayContents = (day: number, date: Date) => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const current = new Date(date)
  current.setHours(0, 0, 0, 0)

  const isPast = current < today

  const isToday =
    current.getTime() === today.getTime()

  const isTodayBlocked =
    isToday && isTodayDisabled()

  const isBooked = isFullyBooked(current)

  const isDisabled = isPast || isTodayBlocked || isBooked

  let tooltip = ""

  if (isPast) {
    tooltip = "Date is in the past"
  } else if (isTodayBlocked) {
    tooltip = "Same-day booking closed after 1:00 PM"
  } else if (isBooked) {
    tooltip = "All homestay are fully booked"
}

  return (
    <div
      className="flex items-center justify-center relative group"
      title={tooltip}
    >
      <span
        className={`text-sm ${
          isDisabled
            ? "text-gray-300 line-through cursor-not-allowed"
            : "text-gray-800"
        }`}
      >
        {day}
      </span>
    </div>
  )
}

const renderCheckOutDayContents = (day: number, date: Date) => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const current = new Date(date)
  current.setHours(0, 0, 0, 0)

  const isPast = current < today

  const isToday =
    current.getTime() === today.getTime()

  const isTodayBlocked =
    isToday && isTodayDisabled()

  const selectedCheckIn = checkIn
    ? new Date(checkIn)
    : null

  if (selectedCheckIn) {
    selectedCheckIn.setHours(0, 0, 0, 0)
  }

  const isSameAsCheckIn =
    selectedCheckIn &&
    current.getTime() === selectedCheckIn.getTime()

  const isBooked = isFullyBooked(current)

  const isDisabled =
    isPast || isTodayBlocked || isSameAsCheckIn || isBooked

  let tooltip = ""

  if (isPast) {
    tooltip = "Date is in the past"
  } else if (isTodayBlocked) {
    tooltip = "Same-day booking closed after 1:00 PM"
  } else if (isSameAsCheckIn) {
    tooltip = "Check-out must be after check-in"
  } else if (isBooked) {
    tooltip = "All homestay are fully booked"
  }

  return (
    <div
      className="flex items-center justify-center relative group"
      title={tooltip}
    >
      <span
        className={`text-sm ${
          isDisabled
            ? "text-gray-300 line-through cursor-not-allowed"
            : "text-gray-800"
        }`}
      >
        {day}
      </span>
    </div>
  )
}

const isCheckoutDateDisabled = (date: Date) => {
  if (!checkIn) return true

  const selectedCheckIn = new Date(checkIn)
  selectedCheckIn.setHours(0, 0, 0, 0)

  const current = new Date(date)
  current.setHours(0, 0, 0, 0)

  if (current <= selectedCheckIn) return true

  return false
}

  // Calculate counts for display
  const availableCount = filteredProperties.filter(p => p.is_available).length
  const unavailableCount = filteredProperties.filter(p => !p.is_available).length

  return (
    <div className="min-h-screen bg-[#fefaf5]">
      {/* Hero Search Section */}
      <div className="relative min-h-screen overflow-hidden">
        
        {/* Background Image */}
        <div className="absolute inset-0">
          <Image
            src="/images/homestays-list/homestay-bg.jpg"
            alt="Luxury accommodation in Terengganu"
            fill
            sizes="100vw"
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-[#fefaf5]" />
        </div>
        
        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 translate-y-24">
          <div className="text-center mb-10">
            <h1 className="text-5xl md:text-6xl mb-4 text-white font-canela">Find Your <br /> <span className="text-[#e6c981]">Perfect Homestay</span></h1>
            <p className="text-white/85 text-lg leading-relaxed font-dmSans drop-shadow-[0_2px_12px_rgba(0,0,0,0.4)]">Discover luxury villas and homestays in Terengganu</p>
          </div>

          {/* Search Bar */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 font-dmSans">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">

          {/* Check-in */}
          <div className="relative w-full">
            <DatePicker
              selected={checkIn ? new Date(checkIn) : null}
              onChange={(date: Date | null) => {
                if (!date) return

                const formatted = date.toLocaleDateString("en-CA")
                handleSetCheckIn(formatted)
              }}
              filterDate={(date) => !isDateDisabled(date)}
              renderDayContents={renderCheckInDayContents}
              minDate={new Date()}
              placeholderText="Check-in"
              popperClassName="z-50"
              calendarClassName="!rounded-2xl overflow-hidden"
              wrapperClassName="w-full"
              className="
                w-full pl-4 pr-4 py-3
                bg-white/20 backdrop-blur-md
                border border-white/30
                rounded-lg
                text-white
                placeholder-white/60
                focus:outline-none focus:ring-2 focus:ring-[#e6c981]
                transition-all
                cursor-pointer
              "
            />
          </div>

          {/* Check-out */}
          <div className="relative w-full">
            <DatePicker
              selected={checkOut ? new Date(checkOut) : null}
              onChange={(date: Date | null) => {
                if (!date) return

                const formatted = date.toLocaleDateString("en-CA")

                // ensure check-out is after check-in
                if (checkIn && formatted <= checkIn) {
                  notify("Check-out must be after check-in", "warning")
                  return
                }

                handleSetCheckOut(formatted)
              }}
              filterDate={(date) => !isCheckoutDateDisabled(date)}
              renderDayContents={renderCheckOutDayContents} // reuse same UI
              minDate={checkIn ? new Date(checkIn) : new Date()}
              placeholderText="Check-out"
              disabled={!checkIn}
              popperClassName="z-50"
              calendarClassName="!rounded-2xl overflow-hidden"
              wrapperClassName="w-full"
              className={`
                w-full pl-4 pr-4 py-3
                bg-white/20 backdrop-blur-md
                border border-white/30
                rounded-lg
                text-white
                placeholder-white/60
                focus:outline-none focus:ring-2 focus:ring-[#e6c981]
                transition-all
                ${!checkIn ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
              `}
            />
          </div>

              {/* Guests */}
              <div className="relative">
                <Users size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/70" />
                <select
                  value={filters.guests}
                  onChange={(e) => handleSetGuests(Number(e.target.value))}
                  className="w-full pl-10 pr-8 py-3 bg-white/20 border 
                             border-white/30 rounded-lg text-white appearance-none 
                             focus:outline-none focus:ring-2 focus:ring-white/50"
                >
                  {[1,2,3,4,5,6].map(num => (
                    <option key={num} value={num} className="text-gray-900">{num} {num === 1 ? 'Guest' : 'Guests'}</option>
                  ))}
                </select>
                <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/70" />
              </div>

              {/* Search Button */}
              <div className="flex gap-2">
                <button
                  onClick={handleSearch}
                  disabled={!checkIn || !checkOut || loading}
                  className="flex-1 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white font-medium py-3 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 border border-white/30"
                >
                  {loading ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Search size={18} />
                  )}
                  Check Availability
                </button>
                {(checkIn || checkOut) && (
                  <button
                    onClick={clearDates}
                    className="px-3 py-3 bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm rounded-lg transition-colors border border-white/30"
                    title="Show all homestays"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>
            </div>
            {!checkIn && !checkOut && (
              <p className="text-white/80 text-xs mt-3 text-center">
                Showing all homestays. Select dates to check availability.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-8xl w-[1450px] mx-auto px-4 sm:px-6 lg:px-8 py-8 mt-4 pb-20">
        
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <div className="lg:w-80 space-y-6 font-dmSans">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium text-gray-900">Filters</h3>
                <button
                  onClick={clearFilters}
                  className="text-sm text-[#c09b5a] hover:text-[#e6c981]"
                >
                  Clear all
                </button>
              </div>

              {/* Search */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
                <input
                  type="text"
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  placeholder="Homestay name..."
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-[#c09b5a] focus:ring-1 focus:ring-[#c09b5a] outline-none"
                />
              </div>

              {/* Category */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <select
                  value={filters.category}
                  onChange={(e) => {
                    setFilters({ ...filters, category: e.target.value })
                    const params = new URLSearchParams(searchParams.toString())
                    if (e.target.value) {
                      params.set('category', e.target.value)
                    } else {
                      params.delete('category')
                    }
                    router.replace(`/homestays?${params.toString()}`, { scroll: false })
                  }}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-[#c09b5a] focus:ring-1 focus:ring-[#c09b5a] outline-none"
                >
                  <option value="">All Categories</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.slug}>{cat.name}</option>
                  ))}
                </select>
              </div>

              {/* Guests */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Guests</label>
                <select
                  value={filters.guests}
                  onChange={(e) => handleSetGuests(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-[#c09b5a] focus:ring-1 focus:ring-[#c09b5a] outline-none"
                >
                  {[1,2,3,4,5,6].map(num => (
                    <option key={num} value={num}>{num} guests</option>
                  ))}
                </select>
              </div>

              {/* Active Filters Summary */}
              {(filters.search || filters.category || filters.guests > 2) && (
                <div className="pt-4 border-t border-gray-200">
                  <h4 className="text-xs text-gray-500 mb-2">Active filters:</h4>
                  <div className="flex flex-wrap gap-2">
                    {filters.search && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-[#e6c981]/20 text-[#c09b5a] text-xs rounded">
                        Search: {filters.search}
                        <X size={12} className="cursor-pointer" onClick={() => setFilters({ ...filters, search: "" })} />
                      </span>
                    )}
                    {filters.category && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-[#e6c981]/20 text-[#c09b5a] text-xs rounded">
                        {categories.find(c => c.slug === filters.category)?.name}
                        <X size={12} className="cursor-pointer" onClick={() => {
                          setFilters({ ...filters, category: "" })
                          const params = new URLSearchParams(searchParams.toString())
                          params.delete('category')
                          router.replace(`/homestays?${params.toString()}`, { scroll: false })
                        }} />
                      </span>
                    )}
                    {filters.guests > 2 && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-[#e6c981]/20 text-[#c09b5a] text-xs rounded">
                        {filters.guests}+ guests
                        <X size={12} className="cursor-pointer" onClick={() => handleSetGuests(2)} />
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Homestays Grid - Single Combined Section */}
          <div className="flex-1">
            {loading ? (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center font-dmSans">
                <Loader2 size={32} className="animate-spin text-[#c09b5a] mx-auto mb-4" />
                <p className="text-gray-600">Checking availability...</p>
              </div>
            ) : filteredProperties.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center font-dmSans">
                <div className="w-20 h-20 bg-[#e6c981]/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Home size={32} className="text-[#c09b5a]" />
                </div>
                <h3 className="text-xl font-light text-gray-900 mb-2">No homestays found</h3>
                <p className="text-gray-500 mb-6">Try adjusting your filters</p>
                <button
                  onClick={clearFilters}
                  className="px-6 py-2 bg-[#c09b5a] text-white rounded-lg hover:bg-[#e6c981] transition-colors"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div>
                {/* Header with title, counts, and sort dropdown */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">

                  <div ref={resultsRef} className="font-dmSans">
                    <h2 className="text-3xl font-light text-gray-900">
                      {hasSearched ? (
                        loading ? "Checking availability..." : (
                          `${availableCount} of ${filteredProperties.length} ${
                            filteredProperties.length === 1 ? 'homestay' : 'homestays'
                          } available`
                        )
                      ) : (
                        `All Homestays (${filteredProperties.length})`
                      )}
                    </h2>
                    {hasSearched && !loading && (
                      <div className="mt-2 flex items-center gap-3 flex-wrap">
                        <p className="text-md text-gray-500 flex items-center gap-2">
                          <Calendar size={16} className="text-[#c09b5a]" />
                          {new Date(checkIn).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {new Date(checkOut).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                      </div>
                    )}
                  </div>
                  
                  {/* Sort Dropdown */}
                  {filteredProperties.length > 0 && (
                    <div className="flex items-center gap-3">
                      <select
                        value={filters.sortBy}
                        onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
                        className="px-5 py-2.5 bg-white text-gray-900 border border-gray-200 
                                   rounded-xl text-sm focus:border-[#c09b5a] focus:ring-1 
                                   focus:ring-[#c09b5a] outline-none font-dmSans cursor-pointer
                                   hover:border-[#c09b5a] transition-colors pr-8 appearance-none
                                   bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2216%22%20height%3D%2216%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23c09b5a%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-no-repeat"
                        style={{ backgroundPosition: 'right 0.75rem center' }}
                      >
                        <option value="availability_first">Sort by: Availability (Available First)</option>
                        <option value="price_low">Price: Low to High</option>
                        <option value="price_high">Price: High to Low</option>
                      </select>
                    </div>
                  )}
                </div>

                {/* Single Grid for All Properties */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                  {filteredProperties.map((property) => (
                    <div
                      key={property.id}
                      onClick={() => router.push(`/homestays/${property.slug}`)}
                      className={`group cursor-pointer bg-white rounded-xl shadow-md hover:shadow-2xl transition-all duration-500 overflow-hidden border ${
                        property.is_available 
                          ? 'border-gray-100 hover:border-[#e6c981]/30 hover:-translate-y-1' 
                          : 'border-gray-200 hover:border-gray-300 opacity-90'
                      }`}
                    >
                      {/* Image Container */}
                      <div className="relative h-64 overflow-hidden">
                        <Image
                          src={property.images?.[0]?.image_url}
                          alt={property.name}
                          fill
                          sizes="
                            (max-width: 768px) 100vw,
                            (max-width: 1280px) 50vw,
                            33vw
                          "
                          className={`object-cover transition-transform duration-700 ${
                            property.is_available 
                              ? 'group-hover:scale-110' 
                              : 'group-hover:scale-105'
                          }`}
                        />

                        {/* Gradient Overlay for available properties only */}
                        {property.is_available && (
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 
                                          via-transparent to-transparent opacity-0 group-hover:opacity-100 
                                          transition-opacity duration-500" />
                        )}

                        {/* Hover overlay with button for available properties */}
                        {property.is_available && (
                          <div className="absolute inset-0 bg-black/20 opacity-0 
                                          group-hover:opacity-100 transition-opacity 
                                          duration-500 flex items-center justify-center">
                            <span className="text-white text-sm tracking-wider 
                                             font-dmSans bg-white/20 backdrop-blur-md 
                                             px-6 py-2.5 rounded-full border border-white/30 
                                             transform translate-y-4 group-hover:translate-y-0 
                                             transition-transform duration-500">
                              View Details
                            </span>
                          </div>
                        )}

                        {/* Unavailable Overlay for unavailable properties */}
                        {!property.is_available && hasSearched && (
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                            <div className="bg-red-500/90 backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm font-medium shadow-lg">
                              Fully Booked
                            </div>
                          </div>
                        )}

                        {/* Available Units Badge */}
                        {hasSearched && property.is_available && property.available_units > 1 && (
                          <div className="absolute top-4 left-4 z-10">
                            <div className="bg-green-500 text-white text-xs px-3 py-1.5 rounded-full font-dmSans shadow-lg flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></span>
                              {property.available_units} units available
                            </div>
                          </div>
                        )}

                        {/* Category Badge */}
                        <div className="absolute top-4 right-4 z-10">
                          <div className={`bg-white/95 backdrop-blur-sm px-4 py-1.5 rounded-full text-xs font-medium font-dmSans shadow-md border ${
                            property.is_available 
                              ? 'text-[#c09b5a] border-[#e6c981]/20' 
                              : 'text-gray-600 border-gray-200'
                          }`}>
                            {property.category.name}
                          </div>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-6">
                        {/* Title with decorative line */}
                        <div className="mb-4 max-w-[250px]">
                          <h3 className={`text-2xl tracking-wide transition-colors font-canela mb-2 ${
                            property.is_available 
                              ? 'text-gray-900 group-hover:text-[#c09b5a]' 
                              : 'text-gray-700'
                          }`}>
                            {property.name}
                          </h3>
                          <div className={`w-[90px] h-0.5 bg-gradient-to-r rounded-full transition-all duration-500 ${
                            property.is_available 
                              ? 'from-[#e6c981] to-[#c09b5a] group-hover:w-[130px]' 
                              : 'from-gray-300 to-gray-400 group-hover:w-[130px]'
                          }`} />
                        </div>

                        {/* Specs with icons in cards */}
                        <div className="grid grid-cols-4 gap-2 mb-5">
                          <div className={`flex flex-col items-center p-2 rounded-xl transition-colors duration-300 ${
                            property.is_available 
                              ? 'bg-gray-50 group-hover:bg-[#e6c981]/5' 
                              : 'bg-gray-50'
                          }`}>
                            <Users size={16} className={property.is_available ? 'text-[#c09b5a]' : 'text-gray-500'} />
                            <span className={`text-xs font-medium ${property.is_available ? 'text-gray-700' : 'text-gray-600'}`}>{property.max_guests}</span>
                            <span className="text-[10px] text-gray-500">guests</span>
                          </div>
                          
                          <div className={`flex flex-col items-center p-2 rounded-xl transition-colors duration-300 ${
                            property.is_available 
                              ? 'bg-gray-50 group-hover:bg-[#e6c981]/5' 
                              : 'bg-gray-50'
                          }`}>
                            <Bed size={16} className={property.is_available ? 'text-[#c09b5a]' : 'text-gray-500'} />
                            <span className={`text-xs font-medium ${property.is_available ? 'text-gray-700' : 'text-gray-600'}`}>{property.bedrooms}</span>
                            <span className="text-[10px] text-gray-500">beds</span>
                          </div>
                          
                          <div className={`flex flex-col items-center p-2 rounded-xl transition-colors duration-300 ${
                            property.is_available 
                              ? 'bg-gray-50 group-hover:bg-[#e6c981]/5' 
                              : 'bg-gray-50'
                          }`}>
                            <Bath size={16} className={property.is_available ? 'text-[#c09b5a]' : 'text-gray-500'} />
                            <span className={`text-xs font-medium ${property.is_available ? 'text-gray-700' : 'text-gray-600'}`}>{property.bathrooms}</span>
                            <span className="text-[10px] text-gray-500">baths</span>
                          </div>
                          
                          <div className={`flex flex-col items-center p-2 rounded-xl transition-colors duration-300 ${
                            property.is_available 
                              ? 'bg-gray-50 group-hover:bg-[#e6c981]/5' 
                              : 'bg-gray-50'
                          }`}>
                            <Square size={16} className={property.is_available ? 'text-[#c09b5a]' : 'text-gray-500'} />
                            <span className={`text-xs font-medium ${property.is_available ? 'text-gray-700' : 'text-gray-600'}`}>{property.sqft}</span>
                            <span className="text-[10px] text-gray-500">sqft</span>
                          </div>
                        </div>

                        {/* Price */}
                        <div className="flex items-baseline justify-between mb-5 pt-4 border-t border-gray-100">
                          <div>
                            <span className={`text-2xl font-light font-canela ${
                              property.is_available ? 'text-[#c09b5a]' : 'text-gray-600'
                            }`}>
                              RM {property.price_per_night}
                            </span>
                            <span className="text-gray-400 text-xs ml-1 font-dmSans">/night</span>
                          </div>
                          {hasSearched && property.is_available && (
                            <div className="text-right bg-[#e6c981]/10 px-3 py-1 rounded-full font-dmSans">
                              <span className="text-xs font-medium text-[#c09b5a]">RM {property.total_price}</span>
                              <span className="text-[10px] text-gray-500 ml-1">total</span>
                            </div>
                          )}
                        </div>

                        {/* Conditional Button: Book Now for available, View Details for unavailable */}
                        {property.is_available ? (
                          <button
                            onClick={(e) => {
                              e.stopPropagation()

                              if (authLoading) return

                              if (!profile) {
                                notify("Please login or sign up to continue booking", "warning")
                                return
                              }

                              router.push(`/booking/${property.slug}?checkIn=${checkIn || ''}&checkOut=${checkOut || ''}&guests=${filters.guests}`)
                            }}
                            className="relative block w-full text-center py-3 
                                      bg-[linear-gradient(90deg,#c09b5a,#e6c981,#c09b5a)]
                                      bg-[length:200%_100%] transition-all duration-700 ease-in-out
                                      shadow-md hover:shadow-lg
                                      bg-right hover:bg-left
                                      text-white rounded-md 
                                      text-sm font-medium 
                                      hover:shadow-lg overflow-hidden"
                          >
                            <span className="relative z-10 font-dmSans">Book Your Stay</span>
                          </button>
                        ) : (
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              router.push(`/homestays/${property.slug}`)
                            }}
                            className="relative block w-full text-center py-3 
                                      bg-[linear-gradient(90deg,#c09b5a,#e6c981,#c09b5a)]
                                      bg-[length:200%_100%] transition-all duration-700 ease-in-out
                                      shadow-md hover:shadow-lg
                                      bg-right hover:bg-left
                                      text-white rounded-md 
                                      text-sm font-medium 
                                      hover:shadow-lg overflow-hidden"
                          >
                            <span className="relative z-10 font-dmSans">View Details</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}