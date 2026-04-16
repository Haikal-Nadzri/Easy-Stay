"use client"

import { useEffect, useState, useRef } from "react"
import { useAuth } from "@/modules/auth/authProvider"
import { 
  Calendar, 
  Search, 
  MoreVertical, 
  AlertCircle, 
  CheckCircle, 
  XCircle,
  Eye,
  Trash2,
  Loader2,
  ChevronLeft,
  ChevronRight,
  X,
  Home,
  Package,
  CreditCard,
  Users,
  Filter,
  CalendarDays,
  DollarSign,
  RefreshCw,
  DollarSign as DepositIcon,
  Clock,
  AlertTriangle,
  Ban
} from "lucide-react"
import Portal from "../components/portal"
import { useNotification } from "@/modules/ui/notificationProvider"

type Booking = {
  id: string
  property_name: string
  package_name: string | null
  full_name: string
  user_email: string
  phone_number: string
  id_number: string
  check_in: string
  check_out: string
  number_of_guests: number
  amount_paid: number
  total_price: number
  security_deposit: number
  refund_amount: number | null
  service_charge: number
  status: "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED" | "EXPIRED" | "CANCEL_REQUESTED" | "PAYMENT_FAILED"
  addons: string[]
  activities: string[]
  created_at: string
}

type BookingStats = {
  total: number
  pending: number
  confirmed: number
  cancelled: number
  completed: number
  expired: number
  cancel_requested: number
  payment_failed: number
}

function ConfirmationModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message, 
  confirmText = "Confirm", 
  cancelText = "Cancel",
  type = "danger" 
}: { 
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  type?: "danger" | "warning" | "info"
}) {
  if (!isOpen) return null

  const colors = {
    danger: {
      bg: "bg-red-50",
      text: "text-red-600",
      button: "bg-red-600 hover:bg-red-700",
      icon: "text-red-600"
    },
    warning: {
      bg: "bg-orange-50",
      text: "text-orange-600",
      button: "bg-orange-600 hover:bg-orange-700",
      icon: "text-orange-600"
    },
    info: {
      bg: "bg-blue-50",
      text: "text-blue-600",
      button: "bg-blue-600 hover:bg-blue-700",
      icon: "text-blue-600"
    }
  }

  const colorScheme = colors[type]

  return (
    <Portal>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div 
          className="absolute inset-0 bg-black/20 backdrop-blur-sm"
          onClick={onClose}
        />
        
        <div className="relative bg-white rounded-xl shadow-xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={18} className="text-gray-400" />
          </button>

          <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
          <p className="text-sm text-gray-500 mb-6">{message}</p>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              {cancelText}
            </button>
            <button
              onClick={() => {
                onConfirm()
                onClose()
              }}
              className={`flex-1 px-4 py-2 text-sm font-medium text-white ${colorScheme.button} rounded-lg transition-colors`}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </Portal>
  )
}

function ReleaseDepositModal({ 
  isOpen, 
  onClose, 
  onSubmit, 
  booking,
  isLoading 
}: { 
  isOpen: boolean
  onClose: () => void
  onSubmit: (amount: number) => void
  booking: Booking | null
  isLoading: boolean
}) {
  const [amount, setAmount] = useState<string>("100")
  const [error, setError] = useState<string>("")

  if (!isOpen || !booking) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const depositAmount = parseFloat(amount)
    
    if (isNaN(depositAmount) || depositAmount <= 0) {
      setError("Please enter a valid amount greater than 0")
      return
    }
    
    if (depositAmount > 100) {
      setError("Maximum deposit release amount is RM100")
      return
    }
    
    if (depositAmount > booking.amount_paid) {
      setError(`Amount cannot exceed total paid amount (RM${booking.amount_paid})`)
      return
    }
    
    setError("")
    onSubmit(depositAmount)
  }

return (
  <Portal>
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      
      {/* Overlay */}
      <div 
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b bg-gray-50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <DepositIcon size={20} className="text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">
              Release Deposit
            </h3>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 hover:bg-gray-200 rounded-lg transition"
          >
            <X size={18} className="text-gray-500" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">

          {/* Booking Details */}
          <div className="bg-gray-50 border rounded-xl p-4 space-y-2">
            <p className="text-sm font-semibold text-gray-700">
              Booking Details
            </p>

            <div className="text-sm text-gray-600">
              <p>
                <span className="font-medium text-gray-800">Guest:</span>{" "}
                {booking.full_name}
              </p>
              <p>
                <span className="font-medium text-gray-800">Homestay:</span>{" "}
                {booking.property_name}
              </p>
            </div>

            <div className="pt-2 border-t text-sm font-semibold text-gray-900">
              Total Paid: RM{booking.amount_paid.toLocaleString()}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Deposit Amount
              </label>

              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
                  RM
                </span>

                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max="100"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm outline-none 
                             focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                  required
                />
              </div>

              {/* Error */}
              {error && (
                <p className="text-xs text-red-600 mt-1">{error}</p>
              )}

              {/* Help text */}
              <p className="text-xs text-gray-500 mt-2">
                Max RM100. This will be refunded to the customer’s original payment method.
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 px-4 py-2 text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {isLoading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  "Release Deposit"
                )}
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  </Portal>
)
}

function BookingDetailModal({ 
  isOpen, 
  onClose, 
  booking 
}: { 
  isOpen: boolean
  onClose: () => void
  booking: Booking | null
}) {
  if (!isOpen || !booking) return null

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'CONFIRMED': return 'bg-green-50 text-green-700 border-green-200'
      case 'PENDING': return 'bg-yellow-50 text-yellow-700 border-yellow-200'
      case 'CANCELLED': return 'bg-red-50 text-red-700 border-red-200'
      case 'COMPLETED': return 'bg-blue-50 text-blue-700 border-blue-200'
      case 'EXPIRED': return 'bg-gray-50 text-gray-700 border-gray-200'
      case 'CANCEL_REQUESTED': return 'bg-orange-50 text-orange-700 border-orange-200'
      case 'PAYMENT_FAILED': return 'bg-red-50 text-red-700 border-red-200'
      default: return 'bg-gray-50 text-gray-700 border-gray-200'
    }
  }

  const nights = Math.round(
    (new Date(booking.check_out).getTime() - new Date(booking.check_in).getTime()) 
    / (1000 * 60 * 60 * 24)
  )

  return (
    <Portal>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div 
          className="absolute inset-0 bg-black/20 backdrop-blur-sm"
          onClick={onClose}
        />
        
        <div className="relative bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-black/10 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gray-100 rounded-lg">
                <Calendar size={20} className="text-gray-700" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Booking Details</h3>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <X size={18} className="text-gray-400" />
            </button>
          </div>

          <div className="p-6 space-y-6">

            {/* Booking ID + Status */}
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-gray-500">Booking ID</p>
                <p className="text-xs font-mono text-gray-900 mt-1 break-all">{booking.id}</p>
                <p className="text-xs text-gray-400 mt-1">
                  Created {new Date(booking.created_at).toLocaleDateString("en-MY", { 
                    day: "numeric", month: "long", year: "numeric" 
                  })}
                </p>
              </div>
              <div className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(booking.status)}`}>
                {booking.status.replace(/_/g, ' ')}
              </div>
            </div>

            {/* Guest Info */}
            <div className="border-t border-black/10 pt-4">
              <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Users size={14} className="text-gray-500" />
                Guest Information
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500">Full Name</p>
                  <p className="text-sm text-gray-900 mt-1 font-medium">{booking.full_name}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Email</p>
                  <p className="text-sm text-gray-900 mt-1">{booking.user_email}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Phone</p>
                  <p className="text-sm text-gray-900 mt-1">{booking.phone_number || "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">ID Number</p>
                  <p className="text-sm text-gray-900 mt-1">{booking.id_number}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Number of Guests</p>
                  <p className="text-sm text-gray-900 mt-1 font-medium">{booking.number_of_guests} guest{booking.number_of_guests !== 1 ? "s" : ""}</p>
                </div>
              </div>
            </div>

            {/* Booking Details */}
            <div className="border-t border-black/10 pt-4">
              <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <CalendarDays size={14} className="text-gray-500" />
                Stay Details
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500">Property</p>
                  <p className="text-sm text-gray-900 mt-1 font-medium">{booking.property_name}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Package</p>
                  <p className="text-sm text-gray-900 mt-1">{booking.package_name || "None"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Check In</p>
                  <p className="text-sm text-gray-900 mt-1">
                    {new Date(booking.check_in).toLocaleDateString("en-MY", { 
                      weekday: "short", day: "numeric", month: "long", year: "numeric" 
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Check Out</p>
                  <p className="text-sm text-gray-900 mt-1">
                    {new Date(booking.check_out).toLocaleDateString("en-MY", { 
                      weekday: "short", day: "numeric", month: "long", year: "numeric" 
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Duration</p>
                  <p className="text-sm text-gray-900 mt-1">{nights} night{nights !== 1 ? "s" : ""}</p>
                </div>
              </div>
            </div>

            {/* Addons */}
            <div className="border-t border-black/10 pt-4">
              <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Package size={14} className="text-gray-500" />
                Add-ons
              </h4>
              {booking.addons && booking.addons.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {booking.addons.map((addon, idx) => (
                    <span key={idx} className="px-2.5 py-1 bg-blue-50 text-blue-700 rounded-md text-xs font-medium">
                      {addon}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400 italic">None</p>
              )}
            </div>

            {/* Activities */}
            <div className="border-t border-black/10 pt-4">
              <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Users size={14} className="text-gray-500" />
                Activities
              </h4>
              {booking.activities && booking.activities.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {booking.activities.map((activity, idx) => (
                    <span key={idx} className="px-2.5 py-1 bg-green-50 text-green-700 rounded-md text-xs font-medium">
                      {activity}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400 italic">None</p>
              )}
            </div>

            {/* Payment Breakdown */}
            <div className="border-t border-black/10 pt-4">
              <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <DollarSign size={14} className="text-gray-500" />
                Payment Breakdown
              </h4>
              <div className="bg-gray-50 rounded-lg p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Subtotal</span>
                  <span className="text-sm text-gray-900">RM {Number(booking.total_price).toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Security Deposit</span>
                  <span className="text-sm text-gray-900">RM {Number(booking.security_deposit).toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Service Charge</span>
                  <span className="text-sm text-gray-900">RM {Number(booking.service_charge).toFixed(2)}</span>
                </div>
                <div className="border-t border-black/10 pt-2 flex items-center justify-between">
                  <span className="text-sm font-semibold text-gray-900">Total Paid</span>
                  <span className="text-base font-bold text-gray-900">RM {Number(booking.amount_paid).toFixed(2)}</span>
                </div>
                {booking.refund_amount !== null && booking.refund_amount !== undefined && (
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-sm text-red-600">Refund Amount</span>
                    <span className="text-sm font-semibold text-red-600">— RM {Number(booking.refund_amount).toFixed(2)}</span>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>
    </Portal>
  )
}

export default function AdminBookingsPage() {
  const { firebaseUser } = useAuth()
  const { notify } = useNotification()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [stats, setStats] = useState<BookingStats>({
    total: 0,
    pending: 0,
    confirmed: 0,
    cancelled: 0,
    completed: 0,
    expired: 0,
    cancel_requested: 0,
    payment_failed: 0,
  })
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [dateRange, setDateRange] = useState({ from: "", to: "" })
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [cancelModal, setCancelModal] = useState<{ isOpen: boolean; bookingId: string | null }>({
    isOpen: false,
    bookingId: null
  })
  const [completeModal, setCompleteModal] = useState<{ isOpen: boolean; bookingId: string | null }>({
    isOpen: false,
    bookingId: null
  })
  const [releaseDepositModal, setReleaseDepositModal] = useState<{ isOpen: boolean; booking: Booking | null }>({
    isOpen: false,
    booking: null
  })
  const [depositLoading, setDepositLoading] = useState(false)
  const buttonRefs = useRef<{ [key: string]: HTMLButtonElement | null }>({})
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(10)

  async function fetchBookings() {
    try {
      setLoading(true)
      setError(null)
      
      if (!firebaseUser) {
        throw new Error("No authenticated user")
      }
      
      const token = await firebaseUser.getIdToken(true)
      const params = new URLSearchParams()
      if (statusFilter !== "all") params.append("status", statusFilter)
      if (dateRange.from && dateRange.to) {
        params.append("check_in_from", dateRange.from)
        params.append("check_in_to", dateRange.to)
      }
      
      const url = `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/admin/bookings/${params.toString() ? `?${params.toString()}` : ""}`
      
      const res = await fetch(url, {
        headers: { 
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
      })
      
      if (!res.ok) {
        if (res.status === 403) {
          throw new Error("You don't have permission to view bookings")
        }
        const errorData = await res.json().catch(() => ({}))
        throw new Error(errorData.detail || "Failed to fetch bookings")
      }
      
      const data = await res.json()
      const bookingsData = Array.isArray(data) ? data : data.results || []
      
      setBookings(bookingsData)

      console.log("RAW DATA:", bookingsData.length, bookingsData)
      
      // Calculate stats
      const statsData = {
        total: bookingsData.length,
        pending: bookingsData.filter((b: Booking) => b.status === "PENDING").length,
        confirmed: bookingsData.filter((b: Booking) => b.status === "CONFIRMED").length,
        cancelled: bookingsData.filter((b: Booking) => b.status === "CANCELLED").length,
        completed: bookingsData.filter((b: Booking) => b.status === "COMPLETED").length,
        expired: bookingsData.filter((b: Booking) => b.status === "EXPIRED").length,
        cancel_requested: bookingsData.filter((b: Booking) => b.status === "CANCEL_REQUESTED").length,
        payment_failed: bookingsData.filter((b: Booking) => b.status === "PAYMENT_FAILED").length,
      }
      setStats(statsData)
      setCurrentPage(1)
    } catch (err: any) {
      setError(err.message || "Unable to load bookings.")
      notify(err.message || "Unable to load bookings.", "error")
      console.error("Fetch bookings error:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!firebaseUser) return

    // If user starts using date filter, BOTH must exist
    if ((dateRange.from && !dateRange.to) || (!dateRange.from && dateRange.to)) {
      return
    }

    fetchBookings()
  }, [firebaseUser, statusFilter, dateRange])

  const term = searchTerm.trim().toLowerCase()

  const filteredBookings = bookings.filter(booking => {
    if (!term) return true

    return (
      booking.full_name?.toLowerCase().includes(term) ||
      booking.user_email?.toLowerCase().includes(term) ||
      booking.property_name?.toLowerCase().includes(term) ||
      booking.id_number?.toLowerCase().includes(term)
    )
  })

  const totalPages = Math.ceil(filteredBookings.length / itemsPerPage)
  const indexOfLastItem = currentPage * itemsPerPage
  const indexOfFirstItem = indexOfLastItem - itemsPerPage
  const currentBookings = filteredBookings.slice(indexOfFirstItem, indexOfLastItem)

  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, statusFilter])

  async function cancelBooking(bookingId: string) {
    try {
      setActionLoading(bookingId)
      setOpenDropdown(null)

      if (!firebaseUser) throw new Error("Not authenticated")

      const token = await firebaseUser.getIdToken(true)
      const booking = bookings.find(b => b.id === bookingId)

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/admin/bookings/${bookingId}/cancel/`,
        {
          method: "POST",
          headers: { 
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      )

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}))
        throw new Error(errorData.detail || "Failed to cancel booking")
      }

      await fetchBookings()
      setBookings(prev =>
        prev.map(b =>
          b.id === bookingId
            ? { ...b, status: "CANCELLED" }
            : b
        )
      )

      notify(
        `Booking for ${booking?.full_name} has been cancelled`,
        "success"
      )
    } catch (err: any) {
      notify(err.message || "Failed to cancel booking.", "error")
      console.error("Cancel booking error:", err)
    } finally {
      setActionLoading(null)
    }
  }

  async function completeBooking(bookingId: string) {
    try {
      setActionLoading(bookingId)
      setOpenDropdown(null)

      if (!firebaseUser) throw new Error("Not authenticated")

      const token = await firebaseUser.getIdToken(true)
      const booking = bookings.find(b => b.id === bookingId)

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/admin/bookings/${bookingId}/complete/`,
        {
          method: "POST",
          headers: { 
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      )

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}))
        throw new Error(errorData.error || "Failed to mark booking as completed")
      }

      await fetchBookings()
      notify(
        `Booking for ${booking?.full_name} has been marked as completed`,
        "success"
      )
    } catch (err: any) {
      notify(err.message || "Failed to mark booking as completed.", "error")
      console.error("Complete booking error:", err)
    } finally {
      setActionLoading(null)
    }
  }

  async function releaseDeposit(bookingId: string, amount: number) {
    try {
      setDepositLoading(true)
      setOpenDropdown(null)

      if (!firebaseUser) throw new Error("Not authenticated")

      const token = await firebaseUser.getIdToken(true)
      const booking = bookings.find(b => b.id === bookingId)

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYMENT_SERVICE_URL}/api/v1/pay/admin/payments/release-deposit/`,
        {
          method: "POST",
          headers: { 
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ 
            booking_id: bookingId,
            amount: amount 
          })
        }
      )

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || "Failed to release deposit")
      }

      await fetchBookings()
      notify(
        `Deposit of RM${amount} released for ${booking?.full_name}`,
        "success"
      )
      
      setReleaseDepositModal({ isOpen: false, booking: null })
    } catch (err: any) {
      notify(err.message || "Failed to release deposit.", "error")
      console.error("Release deposit error:", err)
    } finally {
      setDepositLoading(false)
    }
  }

  const handleCancelClick = (bookingId: string) => {
    setCancelModal({ isOpen: true, bookingId })
  }

  const handleCancelConfirm = async () => {
    if (cancelModal.bookingId) {
      await cancelBooking(cancelModal.bookingId)
    }
  }

  const handleCompleteClick = (bookingId: string) => {
    setCompleteModal({ isOpen: true, bookingId })
  }

  const handleCompleteConfirm = async () => {
    if (completeModal.bookingId) {
      await completeBooking(completeModal.bookingId)
    }
  }

  const handleReleaseDepositClick = (booking: Booking) => {
    setReleaseDepositModal({ isOpen: true, booking })
  }

  const handleReleaseDepositSubmit = async (amount: number) => {
    if (releaseDepositModal.booking) {
      await releaseDeposit(releaseDepositModal.booking.id, amount)
    }
  }

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'CONFIRMED': return 'bg-green-50 text-green-700'
      case 'PENDING': return 'bg-yellow-50 text-yellow-700'
      case 'CANCELLED': return 'bg-red-50 text-red-700'
      case 'COMPLETED': return 'bg-blue-50 text-blue-700'
      case 'EXPIRED': return 'bg-gray-50 text-gray-700'
      case 'CANCEL_REQUESTED': return 'bg-orange-50 text-orange-700'
      case 'PAYMENT_FAILED': return 'bg-red-50 text-red-700'
      default: return 'bg-gray-50 text-gray-700'
    }
  }

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'CONFIRMED': return <CheckCircle size={12} className="text-green-500" />
      case 'PENDING': return <AlertCircle size={12} className="text-yellow-500" />
      case 'CANCELLED': return <XCircle size={12} className="text-red-500" />
      case 'COMPLETED': return <CheckCircle size={12} className="text-blue-500" />
      case 'EXPIRED': return <Clock size={12} className="text-gray-500" />
      case 'CANCEL_REQUESTED': return <AlertTriangle size={12} className="text-orange-500" />
      case 'PAYMENT_FAILED': return <Ban size={12} className="text-red-500" />
      default: return null
    }
  }

  const getPageNumbers = () => {
    const delta = 2
    const range: number[] = []
    const rangeWithDots: (number | string)[] = []
    let l: number | undefined

    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= currentPage - delta && i <= currentPage + delta)) {
        range.push(i)
      }
    }

    range.forEach((i) => {
      if (l) {
        if (i - l === 2) {
          rangeWithDots.push(l + 1)
        } else if (i - l !== 1) {
          rangeWithDots.push('...')
        }
      }
      rangeWithDots.push(i)
      l = i
    })

    return rangeWithDots
  }

  if (!firebaseUser) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 size={32} className="animate-spin text-gray-400 mx-auto mb-4" />
          <p className="text-sm text-gray-500">Authenticating...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[650px]">
      {/* Cancel Confirmation Modal */}
      <ConfirmationModal
        isOpen={cancelModal.isOpen}
        onClose={() => setCancelModal({ isOpen: false, bookingId: null })}
        onConfirm={handleCancelConfirm}
        title="Cancel Booking"
        message="Are you sure you want to cancel this booking? This action cannot be undone."
        confirmText="Cancel Booking"
        cancelText="Keep Booking"
        type="danger"
      />

      {/* Complete Confirmation Modal */}
      <ConfirmationModal
        isOpen={completeModal.isOpen}
        onClose={() => setCompleteModal({ isOpen: false, bookingId: null })}
        onConfirm={handleCompleteConfirm}
        title="Mark as Completed"
        message="Are you sure you want to mark this booking as completed? This will finalize the booking. Make sure deposit has been released first."
        confirmText="Mark as Completed"
        cancelText="Cancel"
        type="info"
      />

      {/* Release Deposit Modal */}
      <ReleaseDepositModal
        isOpen={releaseDepositModal.isOpen}
        onClose={() => setReleaseDepositModal({ isOpen: false, booking: null })}
        onSubmit={handleReleaseDepositSubmit}
        booking={releaseDepositModal.booking}
        isLoading={depositLoading}
      />

      {/* Booking Detail Modal */}
      <BookingDetailModal
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        booking={selectedBooking}
      />

      {/* Header Section */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl shadow-sm">
              <Calendar size={24} className="text-gray-700" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Booking Management</h1>
              <p className="text-sm text-gray-500 mt-1">
                Manage all bookings, track reservations, and handle cancellations
              </p>
            </div>
          </div>
          
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-black/10 p-4 shadow-sm">
          <p className="text-xs text-gray-500 mb-1">Total Bookings</p>
          <p className="text-2xl font-semibold text-gray-900">{stats.total}</p>
        </div>
        <div className="bg-white rounded-xl border border-black/10 p-4 shadow-sm">
          <p className="text-xs text-gray-500 mb-1">Pending</p>
          <p className="text-2xl font-semibold text-yellow-600">{stats.pending}</p>
        </div>
        <div className="bg-white rounded-xl border border-black/10 p-4 shadow-sm">
          <p className="text-xs text-gray-500 mb-1">Confirmed</p>
          <p className="text-2xl font-semibold text-green-600">{stats.confirmed}</p>
        </div>
        <div className="bg-white rounded-xl border border-black/10 p-4 shadow-sm">
          <p className="text-xs text-gray-500 mb-1">Completed</p>
          <p className="text-2xl font-semibold text-blue-600">{stats.completed}</p>
        </div>
        <div className="bg-white rounded-xl border border-black/10 p-4 shadow-sm">
          <p className="text-xs text-gray-500 mb-1">Cancelled</p>
          <p className="text-2xl font-semibold text-red-600">{stats.cancelled}</p>
        </div>
        <div className="bg-white rounded-xl border border-black/10 p-4 shadow-sm">
          <p className="text-xs text-gray-500 mb-1">Expired</p>
          <p className="text-2xl font-semibold text-gray-600">{stats.expired}</p>
        </div>
        <div className="bg-white rounded-xl border border-black/10 p-4 shadow-sm">
          <p className="text-xs text-gray-500 mb-1">Cancel Requested</p>
          <p className="text-2xl font-semibold text-orange-600">{stats.cancel_requested}</p>
        </div>
        <div className="bg-white rounded-xl border border-black/10 p-4 shadow-sm">
          <p className="text-xs text-gray-500 mb-1">Payment Failed</p>
          <p className="text-2xl font-semibold text-red-600">{stats.payment_failed}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search by name, email, property, or ID number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-11 w-full text-gray-700 pl-10 pr-4 bg-white border border-black/15 rounded-lg text-sm outline-none focus:border-black/25 focus:ring-2 focus:ring-black/10 transition-all placeholder:text-gray-400"
          />
        </div>
        
        <div className="flex flex-wrap gap-3 w-full sm:w-auto">
          <button
            onClick={fetchBookings}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 text-sm 
                       font-medium text-gray-700 bg-white border border-black/15 
                       rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 
                       disabled:cursor-not-allowed shadow-sm"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
          
          <input
            type="date"
            value={dateRange.from}
            onChange={(e) =>
              setDateRange({
                from: e.target.value,
                to: e.target.value,
              })
            }
            className="h-11 px-4 text-gray-700 bg-white border border-black/15 rounded-lg text-sm outline-none focus:border-black/25 focus:ring-2 focus:ring-black/10"
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-11 px-4 text-gray-700 bg-white border border-black/15 rounded-lg text-sm outline-none focus:border-black/25 focus:ring-2 focus:ring-black/10"
          >
            <option value="all">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="EXPIRED">Expired</option>
            <option value="CANCEL_REQUESTED">Cancel Requested</option>
            <option value="PAYMENT_FAILED">Payment Failed</option>
          </select>
          
          {(statusFilter !== "all" || dateRange.from || dateRange.to) && (
            <button
              onClick={() => {
                setStatusFilter("all")
                setDateRange({ from: "", to: "" })
              }}
              className="h-11 px-4 text-sm text-gray-600 hover:text-gray-900 flex items-center gap-2"
            >
              <RefreshCw size={14} />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-xl border border-black/10 shadow-md">
        {loading && (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-3">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-gray-200 border-t-gray-900"></div>
              <p className="text-sm text-gray-500">Loading bookings...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-3 text-center max-w-sm">
              <div className="p-3 bg-red-50 rounded-full">
                <AlertCircle size={24} className="text-red-500" />
              </div>
              <p className="text-sm text-red-600">{error}</p>
              <button 
                onClick={fetchBookings}
                className="mt-2 px-4 py-2 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors shadow-sm"
              >
                Try Again
              </button>
            </div>
          </div>
        )}

        {!loading && !error && (
          <>
            {filteredBookings.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20">
                <div className="p-4 bg-gray-50 rounded-full mb-4">
                  <Calendar size={32} className="text-gray-300" />
                </div>
                <p className="text-sm text-gray-500 mb-2">No bookings found</p>
                {(searchTerm || statusFilter !== "all" || dateRange.from || dateRange.to) && (
                  <button 
                    onClick={() => {
                      setSearchTerm("")
                      setStatusFilter("all")
                      setDateRange({ from: "", to: "" })
                    }}
                    className="text-sm text-gray-600 hover:text-gray-900 underline underline-offset-2"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Table */}
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-black/10 bg-gray-50/50">
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Guest</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Property</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stay Dates</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount Paid</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Refund Amount</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/5">
                      {currentBookings.map((booking) => (
                        <tr key={booking.id} className="group hover:bg-gray-50/50 transition-colors">

                          <td className="px-6 py-4">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium text-gray-900">
                                  {booking.full_name}
                                </span>
                              </div>
                              <div className="text-xs text-gray-500 mt-1">{booking.user_email}</div>
                              <div className="text-xs text-gray-400 mt-0.5">ID: {booking.id_number}</div>
                            </div>
                          </td>
                          
                          <td className="px-6 py-4">
                            <div>
                              <div className="text-sm text-gray-900">{booking.property_name}</div>
                              <div className="text-xs text-gray-500 mt-1">{booking.package_name}</div>
                              <div className="text-xs text-gray-400 mt-0.5">{booking.number_of_guests} guests</div>
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-900">
                              {new Date(booking.check_in).toLocaleDateString()} - {new Date(booking.check_out).toLocaleDateString()}
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            <div className="text-sm font-medium text-gray-900">
                              RM{booking.amount_paid.toLocaleString()}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              {new Date(booking.created_at).toLocaleDateString()}
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            <div className="text-sm font-medium text-gray-900">
                              RM{booking.refund_amount || "0.00"}
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ${getStatusColor(booking.status)}`}>
                              {getStatusIcon(booking.status)}
                              <span className="text-xs font-medium capitalize">{booking.status.replace('_', ' ').toLowerCase()}</span>
                            </div>
                          </td>

                          <td className="px-6 py-4 text-right relative">
                            {actionLoading === booking.id ? (
                              <div className="flex justify-end">
                                <Loader2 size={18} className="text-gray-400 animate-spin" />
                              </div>
                            ) : (
                              <div className="relative">
                                <button 
                                  ref={el => { buttonRefs.current[booking.id] = el }}
                                  onClick={() => setOpenDropdown(openDropdown === booking.id ? null : booking.id)}
                                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors group-hover:bg-gray-100"
                                >
                                  <MoreVertical size={16} className="text-gray-400" />
                                </button>
                                
                                {openDropdown === booking.id && (
                                  <Portal>
                                    <div 
                                      className="fixed inset-0 z-40"
                                      onClick={() => setOpenDropdown(null)}
                                    />
                                    
                                    <div 
                                      className="fixed z-50"
                                      style={{
                                        top: (buttonRefs.current[booking.id]?.getBoundingClientRect().bottom || 0) + 4,
                                        right: window.innerWidth - (buttonRefs.current[booking.id]?.getBoundingClientRect().right || 0),
                                      }}
                                    >
                                      <div className="w-56 bg-white rounded-xl border border-black/10 shadow-lg py-1.5 animate-in fade-in slide-in-from-top-2 duration-200">
                                        <button
                                          onClick={() => {
                                            setSelectedBooking(booking)
                                            setShowDetailModal(true)
                                            setOpenDropdown(null)
                                          }}
                                          className="w-full px-4 py-2.5 text-left text-sm hover:bg-gray-50 flex items-center gap-3 group"
                                        >
                                          <div className="p-1 rounded-md bg-blue-50 group-hover:scale-110 transition-transform">
                                            <Eye size={14} className="text-blue-600" />
                                          </div>
                                          <span className="flex-1 text-gray-700">View Details</span>
                                        </button>
                                        
                                        {/* Release Deposit - Available for CONFIRMED and COMPLETED status */}
                                        {(booking.status === "COMPLETED") && (
                                          <>
                                            <div className="border-t border-black/5 my-1.5"></div>
                                            <button
                                              onClick={() => handleReleaseDepositClick(booking)}
                                              className="w-full px-4 py-2.5 text-left text-sm hover:bg-purple-50 flex items-center gap-3 group"
                                            >
                                              <div className="p-1 rounded-md bg-purple-50 group-hover:bg-purple-100 group-hover:scale-110 transition-transform">
                                                <DepositIcon size={14} className="text-purple-600" />
                                              </div>
                                              <span className="flex-1 text-purple-700 font-medium">Release Deposit</span>
                                            </button>
                                          </>
                                        )}
                                        
                                        {/* Mark as Complete - Only for CONFIRMED status */}
                                        {booking.status === "CONFIRMED" && (
                                          <>
                                            <div className="border-t border-black/5 my-1.5"></div>
                                            <button
                                              onClick={() => handleCompleteClick(booking.id)}
                                              className="w-full px-4 py-2.5 text-left text-sm hover:bg-green-50 flex items-center gap-3 group"
                                            >
                                              <div className="p-1 rounded-md bg-green-50 group-hover:bg-green-100 group-hover:scale-110 transition-transform">
                                                <CheckCircle size={14} className="text-green-600" />
                                              </div>
                                              <span className="flex-1 text-green-700 font-medium">Mark as Completed</span>
                                            </button>
                                          </>
                                        )}
                                        
                                        {/* Cancel Booking - Only for non-cancelled, non-completed, non-expired, non-payment_failed bookings */}
                                        {booking.status !== "CANCELLED" && 
                                         booking.status !== "COMPLETED" && (
                                          <>
                                            <div className="border-t border-black/5 my-1.5"></div>
                                            <button
                                              onClick={() => handleCancelClick(booking.id)}
                                              disabled={actionLoading === booking.id}
                                              className="w-full px-4 py-2.5 text-left text-sm hover:bg-red-50 flex items-center gap-3 group"
                                            >
                                              <div className="p-1 rounded-md bg-red-50 group-hover:bg-red-100 group-hover:scale-110 transition-transform">
                                                <XCircle size={14} className="text-red-500" />
                                              </div>
                                              <span className="flex-1 text-red-600 font-medium">Cancel Booking</span>
                                            </button>
                                          </>
                                        )}
                                      </div>
                                    </div>
                                  </Portal>
                                )}
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="px-6 py-4 border-t border-black/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="text-sm text-gray-500 order-2 sm:order-1">
                      Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredBookings.length)} of {filteredBookings.length} bookings
                    </div>
                    
                    <div className="flex items-center gap-2 order-1 sm:order-2">
                      <button
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <ChevronLeft size={18} className="text-gray-600" />
                      </button>
                      
                      <div className="flex items-center gap-1">
                        {getPageNumbers().map((page, index) => (
                          page === '...' ? (
                            <span key={`dots-${index}`} className="w-8 h-8 flex items-center justify-center text-sm text-gray-400">
                              ...
                            </span>
                          ) : (
                            <button
                              key={page}
                              onClick={() => setCurrentPage(page as number)}
                              className={`w-8 h-8 text-sm rounded-lg transition-colors ${
                                currentPage === page
                                  ? 'bg-gray-900 text-white'
                                  : 'hover:bg-gray-100 text-gray-600'
                              }`}
                            >
                              {page}
                            </button>
                          )
                        ))}
                      </div>
                      
                      <button
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <ChevronRight size={18} className="text-gray-600" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}