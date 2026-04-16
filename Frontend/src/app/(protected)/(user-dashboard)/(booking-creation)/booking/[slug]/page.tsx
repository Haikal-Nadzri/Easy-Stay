// app/(protected)/booking/[slug]/page.tsx
"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter, useSearchParams, useParams } from "next/navigation"
import Link from "next/link"
import DatePicker from "react-datepicker"
import "react-datepicker/dist/react-datepicker.css"
import {
  Calendar,
  ChevronLeft,
  Users,
  CreditCard,
  AlertCircle,
  Loader2,
  Lock,
  Shield,
  ArrowRight,
  Clock,
  Home,
  Phone,
  Mail,
  User,
  Fingerprint,
  Gift,
  Waves,
  CheckCircle,
  Sparkles,
  Coffee,
  Car,
  Utensils,
  Dumbbell,
  Camera,
  Ship,
  Umbrella,
  Info,
  ChevronDown
} from "lucide-react"

import { useNotification } from "@/modules/ui/notificationProvider"
import LoadingSpinner from "@/components/loadingSpinner"
import { useAuth } from "@/modules/auth/authProvider"
import { authFetch } from "@/lib/api/auth/authFetch"

// Types based on your serializer
type PropertyBasic = {
  id: number
  name: string
  slug: string
  price_per_night: string
  max_guests: number
}

type Addon = {
  id: number
  name: string
  description: string
  price: string
  is_active: boolean
}

type Activity = {
  id: number
  name: string
  description: string
  price: string
  duration_minutes: number
  is_active: boolean
}

type BookingRequest = {
  property_id: number
  full_name: string
  check_in: string
  check_out: string
  number_of_guests: number  // ADD THIS FIELD
  phone_number: string
  id_number: string
  addon_ids: number[]
  activity_ids: number[]
}

export default function BookingFormPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const params = useParams()
  const slug = params.slug as string

  const { notify } = useNotification()
  const { profile } = useAuth() // Get user profile from auth

  const [property, setProperty] = useState<PropertyBasic | null>(null)
  const [addons, setAddons] = useState<Addon[]>([])
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const dateInputRef = useRef<HTMLInputElement>(null)
  const checkOutInputRef = useRef<HTMLInputElement>(null)

  // Form state - initialized from URL params
  const [checkIn, setCheckIn] = useState(searchParams.get("checkIn") || "")
  const [checkOut, setCheckOut] = useState(searchParams.get("checkOut") || "")
  const [guests, setGuests] = useState(Number(searchParams.get("guests")) || 2)

  // Selected add-ons and activities
  const [selectedAddons, setSelectedAddons] = useState<number[]>([])
  const [selectedActivities, setSelectedActivities] = useState<number[]>([])

  // Form validation
  const [dateError, setDateError] = useState("")
  const [guestsError, setGuestsError] = useState("")

  // Contact information
  const [fullName, setFullName] = useState("")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [idNumber, setIdNumber] = useState("")
  
  // Validation errors
  const [phoneError, setPhoneError] = useState("")
  const [idError, setIdError] = useState("")

  const today = new Date().toISOString().split("T")[0]

  const [isGuestDropdownOpen, setIsGuestDropdownOpen] = useState(false)

  const [unavailableDates, setUnavailableDates] = useState<string[]>([])

  // Fetch property info, addons, and activities
  useEffect(() => {
    if (slug) {
      fetchPropertyData()
    }
  }, [slug])

  // Validate guests when property loads
  useEffect(() => {
    if (property) {
      if (guests > property.max_guests) {
        setGuestsError(`Maximum ${property.max_guests} guests allowed`)
        setGuests(property.max_guests)
      } else {
        setGuestsError("")
      }
    }
  }, [property, guests])

  useEffect(() => {
    if (!slug) return

    fetchUnavailableDates()
}, [slug])

  const fetchUnavailableDates = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/availability/properties/${slug}/unavailable-dates/`
      )

      if (!res.ok) throw new Error("Failed to fetch unavailable dates")

      const data = await res.json()

      console.log("Unavailable dates:", data)

      setUnavailableDates(data)
    } catch (err) {
      console.error(err)
    }
}

  const fetchPropertyData = async () => {
    try {
      setLoading(true)
      
      // Fetch property details
      const propertyRes = await fetch(
        `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/properties/${slug}/`
      )

      if (!propertyRes.ok) {
        throw new Error("Property not found")
      }

      const propertyData = await propertyRes.json()
      
      setProperty({
        id: propertyData.id,
        name: propertyData.name,
        slug: propertyData.slug,
        price_per_night: propertyData.price_per_night,
        max_guests: propertyData.max_guests
      })

      // Fetch addons for this property
      const addonsRes = await fetch(
        `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/addons/?property=${propertyData.id}`
      )

      if (addonsRes.ok) {
        const addonsData = await addonsRes.json()
        setAddons(Array.isArray(addonsData) ? addonsData : addonsData.results || [])
      }

      // Fetch activities for this property
      const activitiesRes = await fetch(
        `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/activities/?property=${propertyData.id}`
      )

      if (activitiesRes.ok) {
        const activitiesData = await activitiesRes.json()
        setActivities(
          Array.isArray(activitiesData)
            ? activitiesData
            : activitiesData.results || []
        )
      }

    } catch (err) {
      console.error("Error fetching property:", err)
      notify("Failed to load property details", "error")
      router.push("/homestays")
    } finally {
      setLoading(false)
    }
  }

  // Calculate processing fee using the same formula as backend
  const calculateProcessingFee = (amount: number): number => {
    const fee = amount * 0.03 + 1
    return Math.round(fee * 100) / 100
  }
    
  const validateForm = () => {
    let isValid = true

    // Date validation
    if (!checkIn || !checkOut) {
      setDateError("Please select check-in and check-out dates")
      isValid = false
    } else {
      const start = new Date(checkIn)
      const end = new Date(checkOut)
      const nights = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))

      if (nights <= 0) {
        setDateError("Check-out must be after check-in")
        isValid = false
      } else {
        setDateError("")
      }
    }

    // Guest validation
    if (guests < 1) {
      setGuestsError("Please select number of guests")
      isValid = false
    } else if (property && guests > property.max_guests) {
      setGuestsError(`Maximum ${property.max_guests} guests allowed`)
      isValid = false
    } else {
      setGuestsError("")
    }

    // Basic contact validation
    if (!fullName.trim()) {
      notify("Please enter your full name", "error")
      isValid = false
    }

    if (!profile?.email) {
      notify("User email not found. Please ensure you're logged in.", "error")
      isValid = false
    }

    // Phone validation - matches serializer
    if (!phoneNumber.trim()) {
      setPhoneError("Phone number is required")
      isValid = false
    } else if (phoneNumber.replace(/\D/g, '').length < 8) {
      setPhoneError("Phone number must be at least 8 digits")
      isValid = false
    } else {
      setPhoneError("")
    }

    // ID/Passport validation - matches serializer
    if (!idNumber.trim()) {
      setIdError("ID/Passport number is required")
      isValid = false
    } else if (idNumber.length < 6) {
      setIdError("ID/Passport number must be at least 6 characters")
      isValid = false
    } else {
      setIdError("")
    }

    return isValid
  }

  const handleSubmit = async () => {
    if (!validateForm() || !property) return

    setSubmitting(true)

    try {
      // Create booking exactly as serializer expects
      const bookingData: BookingRequest = {
        property_id: property.id,
        full_name: fullName,
        check_in: checkIn,
        check_out: checkOut,
        number_of_guests: guests,  // ADD THIS LINE
        phone_number: phoneNumber,
        id_number: idNumber,
        addon_ids: selectedAddons,
        activity_ids: selectedActivities
      }

      console.log("Submitting booking:", bookingData)

      const res = await authFetch(
        `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/bookings/create/`,
        {
            method: "POST",
            body: JSON.stringify(bookingData),
        }
    )

      const data = await res.json()

      if (!res.ok) {
        if (data.detail) {
          throw new Error(data.detail)
        } else if (data.phone_number) {
          throw new Error(`Phone: ${data.phone_number.join(', ')}`)
        } else if (data.id_number) {
          throw new Error(`ID/Passport: ${data.id_number.join(', ')}`)
        } else {
          throw new Error("Booking failed")
        }
      }

      notify("Booking created successfully! Redirecting to payment...", "success")

      setTimeout(() => {
        router.push(`/payment/${data.id}`)
      }, 1500)

    } catch (err) {
      console.error("Booking error:", err)
      notify(err instanceof Error ? err.message : "Failed to create booking", "error")
    } finally {
      setSubmitting(false)
    }
  }

  const toggleAddon = (id: number) => {
    setSelectedAddons(prev => 
      prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]
    )
  }

  const toggleActivity = (id: number) => {
    setSelectedActivities(prev => 
      prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]
    )
  }

  // Calculate total price including addons and activities with correct processing fee
  const calculateTotal = () => {
    if (!property || !checkIn || !checkOut) return null

    const start = new Date(checkIn)
    const end = new Date(checkOut)
    const nights = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
    
    if (nights <= 0) return null

    const basePrice = nights * parseFloat(property.price_per_night)
    
    const addonsTotal = selectedAddons.reduce((total, id) => {
      const addon = addons.find(a => a.id === id)
      return total + (addon ? parseFloat(addon.price) : 0)
    }, 0)

    const activitiesTotal = selectedActivities.reduce((total, id) => {
      const activity = activities.find(a => a.id === id)
      return total + (activity ? parseFloat(activity.price) : 0)
    }, 0)

    const subtotal = basePrice + addonsTotal + activitiesTotal
    const securityDeposit = 100

    // Stripe charges on full amount (INCLUDING deposit)
    const chargeableAmount = subtotal + securityDeposit

    const processingFee = calculateProcessingFee(chargeableAmount)

    const total = chargeableAmount + processingFee

    return {
      nights,
      basePrice,
      addonsTotal,
      activitiesTotal,
      subtotal,
      processingFee,
      securityDeposit,
      total
    }
  }

  const priceDetails = calculateTotal()

  // Format phone number
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '')
    setPhoneNumber(value)
  }

  // Get icon for addon/activity
  const getIcon = (name: string) => {
    const lower = name.toLowerCase()
    if (lower.includes('breakfast') || lower.includes('food')) return <Coffee size={18} className="text-[#c09b5a]" />
    if (lower.includes('transfer') || lower.includes('transport')) return <Car size={18} className="text-[#c09b5a]" />
    if (lower.includes('dinner') || lower.includes('meal')) return <Utensils size={18} className="text-[#c09b5a]" />
    if (lower.includes('gym') || lower.includes('fitness')) return <Dumbbell size={18} className="text-[#c09b5a]" />
    if (lower.includes('photo') || lower.includes('camera')) return <Camera size={18} className="text-[#c09b5a]" />
    if (lower.includes('boat') || lower.includes('cruise')) return <Ship size={18} className="text-[#c09b5a]" />
    if (lower.includes('beach')) return <Umbrella size={18} className="text-[#c09b5a]" />
    return <Sparkles size={18} className="text-[#c09b5a]" />
  }

  if (loading) {
    return <LoadingSpinner />
  }

  if (!property) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fafaf7]">
        <div className="text-center">
          <h2 className="text-2xl font-light text-gray-900 mb-4 font-canela">Property Not Found</h2>
          <Link 
            href="/homestays" 
            className="text-[#c09b5a] hover:text-[#e6c981] transition-colors font-dmSans"
          >
            Back to homestays
          </Link>
        </div>
      </div>
    )
  }

  const guestOptions = Array.from(
    { length: property.max_guests }, 
    (_, i) => i + 1
  )

const isUnavailable = (date: Date) => {
  const formatted = date.toLocaleDateString("en-CA")
  return unavailableDates.includes(formatted)
}

const CHECK_IN_HOUR = 15
const CUTOFF_HOURS = 2

const isTodayDisabled = () => {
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

  const isBooked = isUnavailable(current)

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

  const isBooked = isUnavailable(current)

  const isDisabled = isPast || isTodayBlocked || isBooked

  let tooltip = ""

  if (isPast) {
    tooltip = "Date is in the past"
  } else if (isTodayBlocked) {
    tooltip = "Same-day booking closed after 1:00 PM"
  } else if (isBooked) {
    tooltip = "Already Booked"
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

  const isBooked = isUnavailable(current)

  const isBeforeCheckIn =
    selectedCheckIn && current < selectedCheckIn

  const isDisabled =
    isPast || isTodayBlocked || isSameAsCheckIn || isBeforeCheckIn || isBooked

  let tooltip = ""

  if (isPast) {
    tooltip = "Date is in the past"
  } else if (isTodayBlocked) {
    tooltip = "Same-day booking closed after 1:00 PM"
  } else if (isSameAsCheckIn) {
    tooltip = "Check-out must be after check-in"
  } else if (isBooked) {  
    tooltip = "Already Booked"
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

  return (
    <div className="min-h-screen bg-[#fafaf7]">
      
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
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
              <span className="text-sm font-medium text-gray-900 font-dmSans">{property.name}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Page Title */}
        <div className="mb-8">
          <h1 className="text-3xl font-light text-gray-900 font-canela mb-2">Complete Your Booking</h1>
          <p className="text-gray-500 font-dmSans">Fill in your details and customize your stay at {property.name}</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* Left Column - Forms (2/3 width) */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Stay Details Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4 font-dmSans flex items-center gap-2">
                <Calendar size={18} className="text-[#c09b5a]" />
                Stay Details
              </h2>
              
              <div className="grid md:grid-cols-2 gap-4 mb-4">

                <div className="relative">
                  <label className="block text-xs text-gray-500 mb-1 font-dmSans">Check-in Date</label>
                <DatePicker
                  selected={checkIn ? new Date(checkIn) : null}
                  renderDayContents={renderCheckInDayContents}
                  onChange={(date: Date | null) => {
                    if (!date) return

                    const formatted = date.toLocaleDateString("en-CA")
                    setCheckIn(formatted)

                    if (checkOut) {
                      const checkOutDate = new Date(checkOut)
                      const checkInDate = new Date(formatted)

                      if (checkOutDate <= checkInDate) {
                        setCheckOut("")
                      }
                    }
                  }}
                  filterDate={(date) => !isDateDisabled(date)}
                  minDate={new Date()}
                  placeholderText="dd-mm-yyyy"
                  popperClassName="z-50"
                  wrapperClassName="w-full"
                  className="w-full px-3 py-3 border border-gray-200 rounded-lg text-sm"
                />
                </div>

                <div className="relative">
                  <label className="block text-xs text-gray-500 mb-1 font-dmSans">Check-out Date</label>
                  <DatePicker
                    selected={checkOut ? new Date(checkOut) : null}
                    renderDayContents={renderCheckOutDayContents}
                    onChange={(date: Date | null) => {
                      if (!date) return

                      const formatted = date.toLocaleDateString("en-CA")
                      setCheckOut(formatted)
                    }}
                    filterDate={(date) => {
                      const isValid =
                        !isDateDisabled(date) &&
                        (!checkIn || date > new Date(checkIn))

                      return isValid
                    }}
                    minDate={
                      checkIn
                        ? new Date(new Date(checkIn).getTime() + 86400000)
                        : new Date()
                    }
                    placeholderText="dd-mm-yyyy"
                    popperClassName="z-50"
                    wrapperClassName="w-full"
                    className="w-full px-3 py-3 border border-gray-200 rounded-lg text-sm z-30"
                  />
                </div>
              </div>

              {dateError && (
                <p className="text-red-500 text-xs mt-2 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {dateError}
                </p>
              )}

            <div className="mt-4">
                <label className="block text-xs text-gray-500 mb-1 font-dmSans">Number of Guests</label>
                <div className="relative">
                    <Users size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 z-10" />
                    
                    <select
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                      onFocus={() => setIsGuestDropdownOpen(true)}
                      onBlur={() => setIsGuestDropdownOpen(false)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 text-gray-600
                                  rounded-lg text-sm focus:border-[#c09b5a] focus:ring-1 
                                  focus:ring-[#c09b5a] outline-none font-dmSans appearance-none
                                  bg-transparent relative z-1 cursor-pointer"
                    >
                    {guestOptions.map(num => (
                        <option key={num} value={num} className="font-dmSans">
                        {num} {num === 1 ? 'Guest' : 'Guests'}
                        </option>
                    ))}
                    </select>
                    
                    {/* Chevron icon that rotates based on state */}
                    <ChevronDown 
                    size={18} 
                    className={`absolute right-3 top-1/2 -translate-y-1/2 text-[#c09b5a] 
                                transition-transform duration-300 pointer-events-none z-30
                                ${isGuestDropdownOpen ? 'rotate-180' : ''}`}
                    />
                </div>
                {guestsError && (
                    <p className="text-red-500 text-xs mt-2 flex items-center gap-1">
                    <AlertCircle size={12} />
                    {guestsError}
                    </p>
                )}
                </div>

            </div>

            {/* Add-ons Section */}
            {addons.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4 font-dmSans flex items-center gap-2">
                  <Gift size={18} className="text-[#c09b5a]" />
                  Enhance Your Stay
                </h2>
                <p className="text-sm text-gray-500 mb-4 font-dmSans">Add these extras to make your stay more comfortable</p>
                
                <div className="space-y-3">
                  {addons.map((addon) => (
                    <div
                      key={addon.id}
                      onClick={() => toggleAddon(addon.id)}
                      className={`border rounded-lg p-4 cursor-pointer transition-all duration-300 ${
                        selectedAddons.includes(addon.id)
                          ? 'border-[#c09b5a] bg-[#e6c981]/5'
                          : 'border-gray-200 hover:border-[#e6c981]/50 hover:bg-gray-50/50'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-[#e6c981]/20 rounded-full flex items-center justify-center flex-shrink-0">
                          {getIcon(addon.name)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <h3 className="font-medium text-gray-900 font-dmSans">{addon.name}</h3>
                            <span className="text-lg font-light text-[#c09b5a] font-canela">RM {addon.price}</span>
                          </div>
                          {addon.description && (
                            <p className="text-sm text-gray-500 font-dmSans">{addon.description}</p>
                          )}
                        </div>
                        {selectedAddons.includes(addon.id) && (
                          <CheckCircle size={20} className="text-[#c09b5a] flex-shrink-0" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Activities Section */}
            {activities.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4 font-dmSans flex items-center gap-2">
                  <Waves size={18} className="text-[#c09b5a]" />
                  Local Activities
                </h2>
                <p className="text-sm text-gray-500 mb-4 font-dmSans">Experience the best of Terengganu with these activities</p>
                
                <div className="space-y-3">
                  {activities.map((activity) => (
                    <div
                      key={activity.id}
                      onClick={() => toggleActivity(activity.id)}
                      className={`border rounded-lg p-4 cursor-pointer transition-all duration-300 ${
                        selectedActivities.includes(activity.id)
                          ? 'border-[#c09b5a] bg-[#e6c981]/5'
                          : 'border-gray-200 hover:border-[#e6c981]/50 hover:bg-gray-50/50'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-[#e6c981]/20 rounded-full flex items-center justify-center flex-shrink-0">
                          {getIcon(activity.name)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <h3 className="font-medium text-gray-900 font-dmSans">{activity.name}</h3>
                            <span className="text-lg font-light text-[#c09b5a] font-canela">RM {activity.price}</span>
                          </div>
                          {activity.description && (
                            <p className="text-sm text-gray-500 font-dmSans">{activity.description}</p>
                          )}
                          {activity.duration_minutes && (
                            <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                              <Clock size={12} />
                              Duration: {activity.duration_minutes} minutes
                            </p>
                          )}
                        </div>
                        {selectedActivities.includes(activity.id) && (
                          <CheckCircle size={20} className="text-[#c09b5a] flex-shrink-0" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Contact Information Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4 font-dmSans flex items-center gap-2">
                <User size={18} className="text-[#c09b5a]" />
                Your Information
              </h2>
              
              <div className="space-y-4">

                {/* Email - Auto-filled from logged-in user */}
                <div>
                  <label className="block text-xs text-gray-500 mb-1 font-dmSans">Email Address</label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="email"
                      required
                      value={profile?.email || ""}
                      readOnly
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-600 font-dmSans cursor-not-allowed"
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Logged in as {profile?.email}</p>
                </div>

                <div>
                  <label className="block text-xs text-gray-500 mb-1 font-dmSans">
                    Full Name <span className="text-red-400">*</span> 
                    </label>
                  <div className="relative">
                    <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="John Doe"
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg text-sm focus:border-[#c09b5a] focus:ring-1 focus:ring-[#c09b5a] outline-none font-dmSans"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-gray-500 mb-1 font-dmSans">
                    Phone Number <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="tel"
                      value={phoneNumber}
                      required
                      onChange={handlePhoneChange}
                      placeholder="0123456789"
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg text-sm focus:outline-none focus:ring-1 font-dmSans ${
                        phoneError 
                          ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
                          : 'border-gray-200 focus:border-[#c09b5a] focus:ring-[#c09b5a]'
                      }`}
                    />
                  </div>
                  {phoneError && (
                    <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                      <AlertCircle size={12} />
                      {phoneError}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs text-gray-500 mb-1 font-dmSans">
                    ID / Passport Number <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <Fingerprint size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      value={idNumber}
                      required
                      onChange={(e) => setIdNumber(e.target.value)}
                      placeholder="A12345678 or 881212-10-1234"
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg text-sm focus:outline-none focus:ring-1 font-dmSans ${
                        idError 
                          ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
                          : 'border-gray-200 focus:border-[#c09b5a] focus:ring-[#c09b5a]'
                      }`}
                    />
                  </div>
                  {idError && (
                    <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                      <AlertCircle size={12} />
                      {idError}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Mobile Submit Button */}
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="lg:hidden w-full bg-gradient-to-r from-[#c09b5a] to-[#e6c981] 
                         text-white py-4 rounded-xl font-medium hover:from-[#e6c981] hover:to-[#c09b5a] 
                         transition-all duration-500 shadow-lg hover:shadow-xl disabled:opacity-50 
                         disabled:cursor-not-allowed 
                         flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  <span className="font-dmSans">Processing...</span>
                </>
              ) : (
                <>
                  <span className="font-dmSans">Confirm & Pay</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </div>

          {/* Right Column - Price Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              
              {/* Price Breakdown Card */}
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <h3 className="text-lg font-medium text-gray-900 font-dmSans flex items-center gap-2">
                    <CreditCard size={18} className="text-[#c09b5a]" />
                    Price Summary
                  </h3>
                </div>

                {priceDetails ? (
                  <div className="p-6">
                    <div className="space-y-3 mb-4">
                      {/* Base price */}
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600 font-dmSans">
                          RM {property.price_per_night} x {priceDetails.nights} nights
                        </span>
                        <span className="text-gray-900 font-medium">
                          RM {priceDetails.basePrice.toFixed(2)}
                        </span>
                      </div>

                      {/* Add-ons */}
                      {selectedAddons.length > 0 && (
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600 font-dmSans">Add-ons ({selectedAddons.length})</span>
                          <span className="text-gray-900">RM {priceDetails.addonsTotal.toFixed(2)}</span>
                        </div>
                      )}

                      {/* Activities */}
                      {selectedActivities.length > 0 && (
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600 font-dmSans">Activities ({selectedActivities.length})</span>
                          <span className="text-gray-900">RM {priceDetails.activitiesTotal.toFixed(2)}</span>
                        </div>
                      )}

                      {/* Subtotal (if any add-ons/activities) */}
                      {(selectedAddons.length > 0 || selectedActivities.length > 0) && (
                        <div className="flex justify-between text-sm pt-2 border-t border-gray-100 font-dmSans">
                          <span className="text-gray-600 font-dmSans">Subtotal</span>
                          <span className="text-gray-900">RM {priceDetails.subtotal.toFixed(2)}</span>
                        </div>
                      )}

                      {/* Processing fee - Using correct calculation */}
                      <div className="flex justify-between text-xs text-gray-500 font-dmSans">
                        <span className="">Processing fee (3% + RM1)</span>
                        <span>RM {priceDetails.processingFee.toFixed(2)}</span>
                      </div>

                      {/* Security deposit */}
                      <div className="flex justify-between text-xs text-gray-500 font-dmSans">
                        <span className="font-dmSans">Security deposit (refundable)</span>
                        <span>RM {priceDetails.securityDeposit.toFixed(2)}</span>
                      </div>
                    </div>

                    {/* Total */}
                    <div className="border-t border-gray-100 pt-4 mb-6 ">
                      <div className="flex justify-between items-baseline">
                        <span className="text-gray-900 font-medium font-dmSans">Total</span>
                        <div className="text-right">
                          <span className="text-2xl font-light text-[#c09b5a] font-canela">
                            RM {priceDetails.total.toFixed(2)}
                          </span>
                          <span className="block text-xs text-gray-500 font-dmSans">
                            Including taxes & fees
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Desktop Submit Button */}
                    <button
                      onClick={handleSubmit}
                      disabled={submitting}
                      className="
                        hidden lg:flex w-full
                        bg-[linear-gradient(90deg,#c09b5a,#e6c981,#c09b5a)]
                        bg-[length:200%_100%]
                        bg-left hover:bg-right
                        text-white py-4 rounded-xl font-medium
                        transition-all duration-500
                        shadow-lg hover:shadow-xl
                        disabled:opacity-50 disabled:cursor-not-allowed
                        items-center justify-center gap-2 group
                      "
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="animate-spin" size={18} />
                          <span className="font-dmSans">Processing...</span>
                        </>
                      ) : (
                        <>
                          <span className="font-dmSans">Confirm & Pay</span>
                          <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform duration-500" />
                        </>
                      )}
                    </button>

                    <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500">
                      <Lock size={12} />
                      <span className="font-dmSans">Secure payment with Stripe</span>
                      <Shield size={12} />
                    </div>
                  </div>
                ) : (
                  <div className="p-6 text-center">
                    <div className="w-16 h-16 bg-[#e6c981]/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Calendar size={24} className="text-[#c09b5a]" />
                    </div>
                    <p className="text-gray-500 text-sm mb-2 font-dmSans">
                      Select your dates to see pricing
                    </p>
                  </div>
                )}
              </div>

              {/* Trust Badge */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-[#e6c981]/20 rounded-full flex items-center justify-center">
                    <Clock size={16} className="text-[#c09b5a]" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-900 font-dmSans">30-minute price lock</p>
                    <p className="text-xs text-gray-500 font-dmSans">Complete payment to secure your booking</p>
                  </div>
                </div>
              </div>

              {/* Required Fields Note */}
              <div className="bg-amber-50 rounded-2xl border border-amber-200 p-4">
                <p className="text-xs text-amber-800 font-dmSans flex items-start gap-2">
                  <Info size={14} className="flex-shrink-0 mt-0.5" />
                  <span>Phone number and ID/Passport are required for verification. Your information is secure.</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}