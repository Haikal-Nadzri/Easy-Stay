"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/modules/auth/authProvider"
import {
  BarChart3,
  DollarSign,
  TrendingUp,
  AlertCircle,
  RefreshCw,
  Loader2,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  CalendarDays,
  CalendarRange,
  PieChart,
  ChevronRight,
  FileText,
  TrendingDown,
  Search,
  X,
  ChevronLeft,
  ChevronsLeft,
  ChevronsRight
} from "lucide-react"
import Link from "next/link"
import { useNotification } from "@/modules/ui/notificationProvider"

type Activity = {
  date: string
  booking: string
  type: "Payment" | "Refund"
  amount: string
  status: string
}

type DashboardData = {
  today: {
    revenue: string
    bookings: number
  }
  this_week: {
    revenue: string
    bookings: number
    vs_last_week: string
  }
  needs_attention: {
    unresolved_alerts: number
    recent_refunds: number
  }
  recent_activity: Activity[]
}

const DEFAULT_DATA: DashboardData = {
  today: {
    revenue: "RM 0.00",
    bookings: 0,
  },
  this_week: {
    revenue: "RM 0.00",
    bookings: 0,
    vs_last_week: "0%",
  },
  needs_attention: {
    unresolved_alerts: 0,
    recent_refunds: 0,
  },
  recent_activity: [],
}

type StatusFilter = "all" | "payment" | "refund"

const ITEMS_PER_PAGE = 5

export default function ReportsDashboardPage() {
  const { firebaseUser } = useAuth()
  const { notify } = useNotification()

  const [dashboardData, setDashboardData] =
    useState<DashboardData>(DEFAULT_DATA)

  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // Search and filter states
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [startDate, setStartDate] = useState("")
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1)

  async function fetchDashboardData() {
    try {
      setRefreshing(true)

      if (!firebaseUser) {
        throw new Error("User not authenticated")
      }

      const token = await firebaseUser.getIdToken()

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYMENT_SERVICE_URL}/api/v1/pay/payments/reports/financial-summary/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      )

      if (!res.ok) {
        const text = await res.text()
        throw new Error(text || "Failed to fetch dashboard")
      }

      const data = await res.json()

      // Debug: inspect API response
      console.log("Dashboard API response:", data)

      // Safe merge with defaults
      setDashboardData({
        today: {
          revenue: `RM ${data?.today?.net_revenue ?? "0.00"}`,
          bookings: data?.today?.total_bookings ?? 0,
        },

        this_week: {
          revenue: `RM ${data?.this_week?.net_revenue ?? "0.00"}`,
          bookings: data?.this_week?.total_bookings ?? 0,
          vs_last_week: "0%",
        },

        needs_attention: {
          unresolved_alerts: data?.pending_alerts ?? 0,
          recent_refunds:
            data?.recent_transactions?.filter((t: any) => t.type === "REFUND").length ?? 0,
        },

        recent_activity:
            data?.recent_transactions?.map((t: any) => ({
            date: t.date,
            booking: "Booking Id: " + t.booking_id,
            type:
              t.type === "PAYMENT"
                ? "Payment"
                : t.type === "REFUND"
                ? "Refund"
                : "Other",
            amount: `RM ${t.amount}`,
            status: t.type,
            })) ?? [],
    })

      setError(null)
      // Reset to first page when new data loads
      setCurrentPage(1)
    } catch (err: any) {
      console.error("Dashboard fetch error:", err)
      setError(err.message)
      notify(err.message, "error")
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    if (firebaseUser) {
      fetchDashboardData()
    }
  }, [firebaseUser])

  // Filter logic
  const filteredActivities = dashboardData.recent_activity.filter(activity => {
    // Search by booking ID or amount
    const matchesSearch = searchTerm === "" || 
      activity.booking.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activity.amount.toLowerCase().includes(searchTerm.toLowerCase())
    
    // Filter by status
    const matchesStatus = statusFilter === "all" || 
      (statusFilter === "payment" && activity.type === "Payment") ||
      (statusFilter === "refund" && activity.type === "Refund")
    
    // Filter by start date
    let matchesDate = true

    if (startDate) {
      const activityDate = new Date(activity.date).toISOString().split("T")[0]
      const selectedDate = startDate

      matchesDate = activityDate === selectedDate
    }
    
    return matchesSearch && matchesStatus && matchesDate
  })

  // Pagination logic
  const totalPages = Math.ceil(filteredActivities.length / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const endIndex = startIndex + ITEMS_PER_PAGE
  const paginatedActivities = filteredActivities.slice(startIndex, endIndex)

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, statusFilter, startDate])

  const clearSearch = () => {
    setSearchTerm("")
  }

  const clearFilters = () => {
    setStatusFilter("all")
    setStartDate("")
    setSearchTerm("")
  }

  const isFiltersApplied = searchTerm !== "" || statusFilter !== "all" || startDate !== ""

  // Pagination handlers
  const goToFirstPage = () => setCurrentPage(1)
  const goToPreviousPage = () => setCurrentPage(prev => Math.max(1, prev - 1))
  const goToNextPage = () => setCurrentPage(prev => Math.min(totalPages, prev + 1))
  const goToLastPage = () => setCurrentPage(totalPages)

  // Generate page numbers to display
  const getPageNumbers = () => {
    const pageNumbers = []
    const maxVisible = 5
    
    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i)
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pageNumbers.push(i)
        }
        pageNumbers.push('...')
        pageNumbers.push(totalPages)
      } else if (currentPage >= totalPages - 2) {
        pageNumbers.push(1)
        pageNumbers.push('...')
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pageNumbers.push(i)
        }
      } else {
        pageNumbers.push(1)
        pageNumbers.push('...')
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pageNumbers.push(i)
        }
        pageNumbers.push('...')
        pageNumbers.push(totalPages)
      }
    }
    return pageNumbers
  }

  function parseVsLastWeek(v?: string) {
    if (!v) {
      return { value: 0, positive: true }
    }

    const num = parseFloat(v.replace("%", ""))

    return {
      value: Math.abs(num),
      positive: num >= 0,
    }
  }

  const change = parseVsLastWeek(
    dashboardData?.this_week?.vs_last_week ?? "0%"
  )

  if (!firebaseUser) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="animate-spin text-gray-400" />
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="animate-spin text-gray-400" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center gap-3 py-20">
        <AlertCircle className="text-red-500" />
        <p className="text-red-600">{error}</p>

        <button
          onClick={fetchDashboardData}
          className="px-4 py-2 bg-gray-900 text-white rounded-lg"
        >
          Retry
        </button>
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div className="flex gap-3 items-center">
          <BarChart3 className="text-gray-700" />
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">
              Financial Summary
            </h1>
            <p className="text-sm text-gray-500">
              Real-time overview of payment performance
            </p>
          </div>
        </div>
      </div>

      {/* Quick Access Reports - New Section */}
      <div className="mb-8">
        <h2 className="text-sm font-medium text-gray-700 mb-3">Quick Access Reports</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

          <Link href="/admin/financial/monthly-revenue" className="group">
            <div className="bg-white rounded-xl border border-black/10 p-4 hover:shadow-md transition-all hover:border-black/20">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-50 rounded-lg group-hover:scale-110 transition-transform">
                  <CalendarDays size={18} className="text-purple-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">Monthly Report</p>
                  <p className="text-xs text-gray-500">Detailed monthly breakdown</p>
                </div>
                <ChevronRight size={16} className="text-gray-400 group-hover:text-gray-600 group-hover:translate-x-0.5 transition-all" />
              </div>
            </div>
          </Link>

          <Link href="/admin/financial/yearly-revenue" className="group">
            <div className="bg-white rounded-xl border border-black/10 p-4 hover:shadow-md transition-all hover:border-black/20">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-50 rounded-lg group-hover:scale-110 transition-transform">
                  <BarChart3 size={18} className="text-purple-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">Yearly Report</p>
                  <p className="text-xs text-gray-500">Detailed yearly breakdown</p>
                </div>
                <ChevronRight size={16} className="text-gray-400 group-hover:text-gray-600 group-hover:translate-x-0.5 transition-all" />
              </div>
            </div>
          </Link>
          
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        {/* Today */}
        <div className="bg-white p-6 rounded-xl border shadow-sm">
          <div className="flex justify-between mb-3">
            <DollarSign className="text-blue-600" />
            <span className="text-xs text-gray-500">Today Revenue</span>
          </div>

          <p className="text-2xl text-gray-900 font-semibold">
            {dashboardData.today.revenue}
          </p>

          <p className="text-sm text-gray-500">
            {dashboardData.today.bookings} bookings
          </p>
        </div>

        {/* This Week */}
        <div className="bg-white p-6 rounded-xl border shadow-sm">
          <div className="flex justify-between mb-3">
            <TrendingUp className="text-green-600" />
            <span className="text-xs text-gray-500">This Week Revenue</span>
          </div>

          <p className="text-2xl text-gray-900 font-semibold">
            {dashboardData.this_week.revenue}
          </p>

          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span>{dashboardData.this_week.bookings} bookings</span>

            <span
              className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full ${
                change.positive
                  ? "bg-green-50 text-green-600"
                  : "bg-red-50 text-red-600"
              }`}
            >
              {change.positive ? (
                <ArrowUpRight size={12} />
              ) : (
                <ArrowDownRight size={12} />
              )}

              {change.value}%
            </span>
          </div>
        </div>

        {/* Needs Attention */}
        <div className="bg-white p-6 rounded-xl border shadow-sm">
          <div className="flex justify-between mb-3">
            <AlertCircle className="text-orange-600" />
            <span className="text-xs text-gray-500">
              Needs Attention
            </span>
          </div>

          <div className="flex justify-between text-sm text-gray-900">
            <span>Unresolved Alerts</span>
            <span className="font-semibold">
              {dashboardData.needs_attention.unresolved_alerts}
            </span>
          </div>

          <div className="flex justify-between text-sm mt-2 text-gray-900">
            <span>Recent Refunds</span>
            <span className="font-semibold">
              {dashboardData.needs_attention.recent_refunds}
            </span>
          </div>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Left side - Search by Booking ID and Amount */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search by Booking ID or Amount..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-11 w-full pl-10 pr-10 bg-white border border-black/15 rounded-lg text-sm outline-none focus:border-black/25 focus:ring-2 focus:ring-black/10 transition-all placeholder:text-gray-400"
            />
            {searchTerm && (
              <button
                onClick={clearSearch}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Right side - Filters */}
        <div className="flex flex-wrap items-center gap-3">

        <button
          onClick={fetchDashboardData}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 text-sm 
                     font-medium text-gray-700 bg-white border border-black/15 
                     rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 
                     disabled:cursor-not-allowed shadow-sm"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>

          {/* Start Date Input */}
          <input
            type="date"
            placeholder="Start Date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="h-11 px-4 text-gray-700 bg-white border border-black/15 rounded-lg text-sm outline-none focus:border-black/25 focus:ring-2 focus:ring-black/10"
          />

          {/* Status Filter Dropdown */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            className="h-11 px-4 rounded-lg border border-black/15 bg-white text-sm text-gray-700 outline-none focus:border-black/25 focus:ring-2 focus:ring-black/10 min-w-[140px]"
          >
            <option value="all">All Transactions</option>
            <option value="payment">Payments Only</option>
            <option value="refund">Refunds Only</option>
          </select>
          
          {/* Clear Filters Button */}
          {isFiltersApplied && (
            <button
              onClick={clearFilters}
              className="h-11 px-4 text-sm text-gray-600 hover:text-gray-900 flex items-center gap-2"
            >
              <RefreshCw size={14} />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl border shadow-sm">
        <div className="p-4 border-b flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText size={16} className="text-gray-400" />
            <span className="text-sm font-medium text-gray-900">Recent Transactions</span>
          </div>
          <div className="flex items-center gap-2">
            {isFiltersApplied && (
              <span className="text-xs text-purple-600 bg-purple-50 px-2 py-1 rounded-full">
                {filteredActivities.length} results
              </span>
            )}
            <span className="text-xs text-gray-400">Last 30 days</span>
          </div>
        </div>

        {filteredActivities.length === 0 ? (
          <div className="p-6 text-center text-gray-500 text-sm">
            {isFiltersApplied ? "No transactions match your search criteria" : "No recent transactions"}
          </div>
        ) : (
          <>
            <div className="divide-y divide-black/5">
              {paginatedActivities.map((a, i) => (
                <div
                  key={i}
                  className="flex justify-between p-4 hover:bg-gray-50/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${
                      a.type === "Payment" ? "bg-green-50" : "bg-orange-50"
                    }`}>
                      {a.type === "Payment" ? (
                        <TrendingUp size={14} className="text-green-600" />
                      ) : (
                        <TrendingDown size={14} className="text-orange-600" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{a.type}</p>
                      <p className="text-xs text-gray-500">{a.booking}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p
                      className={`text-sm font-medium ${
                        a.type === "Payment"
                          ? "text-green-600"
                          : "text-orange-600"
                      }`}
                    >
                      {a.amount}
                    </p>
                    <p className="text-xs text-gray-400">{a.date}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination Component */}
            {totalPages > 1 && (
              <div className="px-4 py-3 border-t flex items-center justify-between">
                <div className="text-sm text-gray-500">
                  Showing {startIndex + 1} to {Math.min(endIndex, filteredActivities.length)} of {filteredActivities.length} transactions
                </div>
                
                <div className="flex items-center gap-1">
                  {/* First Page Button */}
                  <button
                    onClick={goToFirstPage}
                    disabled={currentPage === 1}
                    className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronsLeft size={16} />
                  </button>
                  
                  {/* Previous Page Button */}
                  <button
                    onClick={goToPreviousPage}
                    disabled={currentPage === 1}
                    className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  
                  {/* Page Numbers */}
                  <div className="flex items-center gap-1 mx-1">
                    {getPageNumbers().map((page, index) => (
                      page === '...' ? (
                        <span key={`ellipsis-${index}`} className="px-2 text-gray-400">
                          ...
                        </span>
                      ) : (
                        <button
                          key={page}
                          onClick={() => setCurrentPage(page as number)}
                          className={`min-w-[32px] h-8 px-2 rounded-lg text-sm font-medium transition-colors ${
                            currentPage === page
                              ? 'bg-gray-900 text-white'
                              : 'text-gray-600 hover:bg-gray-100'
                          }`}
                        >
                          {page}
                        </button>
                      )
                    ))}
                  </div>
                  
                  {/* Next Page Button */}
                  <button
                    onClick={goToNextPage}
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronRight size={16} />
                  </button>
                  
                  {/* Last Page Button */}
                  <button
                    onClick={goToLastPage}
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronsRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Quick Stats Footer */}
      {dashboardData.this_week && (
        <div className="mt-4 flex items-center justify-end gap-4 text-xs">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg">
            <span className="text-gray-700 font-medium">This Week: {dashboardData.this_week.revenue}</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-lg">
            <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
            <span className="text-blue-700 font-medium">Alerts: {dashboardData.needs_attention.unresolved_alerts}</span>
          </div>
        </div>
      )}
    </div>
  )
}