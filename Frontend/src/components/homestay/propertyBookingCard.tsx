// components/property/PropertyBookingCard.tsx
import { useEffect, useRef, useState } from "react"
import { Calendar, Check } from "lucide-react"
import { useRouter } from "next/navigation"
import { Variant } from "@/modules/ui/notificationProvider"
import DatePicker from "react-datepicker"
import "react-datepicker/dist/react-datepicker.css"

type PropertyBookingCardProps = {
  pricePerNight: string
  maxGuests: number
  checkIn: string
  checkOut: string
  guests: number
  setCheckIn: (value: string) => void
  setCheckOut: (value: string) => void
  setGuests: (value: number) => void

  slug: string
  profile: any
  authLoading: boolean
  notify: (msg: string, type?: Variant) => void
}

export function PropertyBookingCard({
  pricePerNight,
  maxGuests,
  checkIn,
  checkOut,
  guests,
  setCheckIn,
  setCheckOut,
  setGuests,
  slug,
  profile,
  authLoading,
  notify
}: PropertyBookingCardProps) {
  const router = useRouter()

  const dateInputRef = useRef<HTMLInputElement>(null)
  const checkOutInputRef = useRef<HTMLInputElement>(null)

  const today = new Date().toISOString().split("T")[0]

  const [unavailableDates, setUnavailableDates] = useState<string[]>([])

  const calculateNights = () => {
    if (!checkIn || !checkOut) return 0
    const start = new Date(checkIn)
    const end = new Date(checkOut)
    const diffTime = Math.abs(end.getTime() - start.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const nights = calculateNights()
  const basePrice = nights * parseFloat(pricePerNight)

  const securityDeposit = 100
  const subtotal = basePrice + securityDeposit
  const processingFee = Math.round((subtotal * 0.03 + 1) * 100) / 100
  const finalTotal = subtotal + processingFee

  const isDisabled = authLoading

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

  useEffect(() => {
    if (!slug) return

    fetchUnavailableDates()
}, [slug])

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
    <div className="sticky top-24 bg-white rounded-lg shadow-xl border border-gray-200 overflow-visible">
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <span className="text-3xl font-light font-canela text-secondary">
              RM {pricePerNight}
            </span>
            <span className="text-gray-500 text-sm"> / night</span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2 font-dmSans">
            
            {/* CHECK-IN */}
            <div className="relative">
              <label className="block text-xs text-gray-500 mb-1">
                CHECK-IN
              </label>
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
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
              />
            </div>

            {/* CHECK-OUT */}
            <div className="relative">
              <label className="block text-xs text-gray-500 mb-1">
                CHECK-OUT
              </label>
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
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
              />
            </div>
          </div>

          {/* GUESTS */}
          <div>
            <label className="block text-xs text-gray-500 mb-1">
              GUESTS
            </label>
            <select
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg 
                        text-sm focus:border-secondary focus:ring-1 focus:ring-secondary outline-none"
            >
              {[...Array(maxGuests)].map((_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1} {i === 0 ? "Guest" : "Guests"}
                </option>
              ))}
            </select>
          </div>

          {/* PRICE BREAKDOWN */}
          {nights > 0 && (
            <div className="pt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">
                  RM {pricePerNight} × {nights} nights
                </span>
                <span className="text-gray-900">
                  RM {basePrice.toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Security Deposit</span>
                <span className="text-gray-900">RM 100.00</span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-600">
                  Processing Fees (3% + RM1)
                </span>
                <span className="text-gray-900">
                  RM {processingFee.toFixed(2)}
                </span>
              </div>

              <div className="border-t border-gray-200 my-2 pt-2">
                <div className="flex justify-between font-medium">
                  <span className="text-gray-600">Total</span>
                  <span className="text-gray-900">RM {finalTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>
          )}

          {/* BUTTON */}
          <button
            disabled={isDisabled}
            onClick={() => {
              if (authLoading) return

              if (!profile) {
                notify(
                  "Please login or sign up to continue booking",
                  "warning" as Variant
                )
                return
              }

              if (!checkIn || !checkOut) {
                notify(
                  "Please select check-in and check-out dates",
                  "error" as Variant
                )
                window.scrollTo({ top: 0, behavior: "smooth" })
                return
              }

              if (checkOut <= checkIn) {
                notify(
                  "Check-out must be after check-in",
                  "error" as Variant
                )
                return
              }

              router.push(
                `/booking/${slug}?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`
              )
            }}
            className="
              w-full py-3 bg-secondary text-white rounded-md
              bg-[linear-gradient(90deg,#c09b5a,#e6c981,#c09b5a)]
              bg-[length:200%_100%] transition-all duration-700 ease-in-out
              shadow-md hover:shadow-lg
              bg-right hover:bg-left
              disabled:opacity-50 disabled:cursor-not-allowed
            "
          >
            Book Now
          </button>

          <p className="text-xs text-center text-gray-500">
            You won't be charged yet
          </p>
        </div>
      </div>

      {/* FOOTER */}
      <div className="bg-gray-50 p-6 border-t border-gray-100">
        <div className="flex items-center gap-3 text-sm text-gray-600 mb-3">
          <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
            <Check size={16} className="text-green-600" />
          </div>
          <span>Free cancellation within 24 hours of booking</span>
        </div>
        <div className="flex items-center gap-3 text-sm text-gray-600">
          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
            <Calendar size={16} className="text-blue-600" />
          </div>
          <span>Instant confirmation</span>
        </div>
      </div>
    </div>
  )
}