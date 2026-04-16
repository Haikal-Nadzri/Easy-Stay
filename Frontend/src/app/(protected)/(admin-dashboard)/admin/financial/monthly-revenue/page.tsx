"use client"

import { useEffect, useState, useMemo } from "react"
import { useAuth } from "@/modules/auth/authProvider"
import {
  Calendar,
  Download,
  ArrowLeft,
  Loader2,
  AlertCircle,
  DollarSign,
  TrendingUp,
  TrendingDown,
  CreditCard,
  RefreshCw,
  FileText,
  ChevronLeft,
  ChevronRight,
  BarChart3,
  PieChart,
  Clock,
  ShoppingBag,
  Repeat,
  ChevronsLeft,
  ChevronsRight
} from "lucide-react"
import Link from "next/link"
import { useNotification } from "@/modules/ui/notificationProvider"

type DailyBreakdown = {
  day: number
  date: string
  day_name: string
  collected: string
  refunded: string
  gross_revenue: string
  net_revenue: string
  cashflow: string
  fees: string
  bookings: number
  has_data: boolean
}

type MonthlyReportData = {
  year: number
  month: number
  month_name: string
  summary: {
    total_collected: string
    total_refunded: string
    gross_revenue: string
    net_revenue: string
    cashflow: string
    fees: string
    payment_transactions: number
    refund_transactions: number
    successful_bookings: number
  }
  averages: {
    avg_daily: string
    avg_per_booking: string
  }
  daily_breakdown: DailyBreakdown[]
  note: string
}

const ITEMS_PER_PAGE_OPTIONS = [7, 14, 21, 31]

export default function MonthlyReportPage() {
  const { firebaseUser } = useAuth()
  const { notify } = useNotification()

  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [reportData, setReportData] = useState<MonthlyReportData | null>(null)
  const [exporting, setExporting] = useState(false)
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(14)

  const today = new Date()
  const currentYear = today.getFullYear()
  const currentMonth = today.getMonth() + 1
  
  const [selectedYear, setSelectedYear] = useState(currentYear)
  const [selectedMonth, setSelectedMonth] = useState(currentMonth)

  // Reset pagination when month/year changes
  useEffect(() => {
    setCurrentPage(1)
  }, [selectedYear, selectedMonth])

  // Generate last 12 months for selector
  const monthOptions = useMemo(() => {
    const options = []
    const now = new Date()
    for (let i = 0; i < 12; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      options.push({
        year: date.getFullYear(),
        month: date.getMonth() + 1,
        label: date.toLocaleString('default', { month: 'long', year: 'numeric' })
      })
    }
    return options
  }, [])

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ]

  async function fetchReport() {
    try {
      setLoading(true)
      setError(null)

      if (!firebaseUser) throw new Error("User not authenticated")

      const token = await firebaseUser.getIdToken()

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYMENT_SERVICE_URL}/api/v1/pay/payments/reports/monthly/?year=${selectedYear}&month=${selectedMonth}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      )

      if (!res.ok) {
        let errorMessage = `Failed to fetch (${res.status})`
        try {
          const err = await res.json()
          errorMessage = err.message || err.detail || errorMessage
        } catch {
          errorMessage = await res.text() || errorMessage
        }
        throw new Error(errorMessage)
      }

      const data = await res.json()
      setReportData(data)

    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Unknown error"
      console.error("Fetch monthly report error:", err)
      setError(message)
      notify(message, "error")
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  async function handleRefresh() {
    setRefreshing(true)
    await fetchReport()
  }

  async function handleExport() {
    try {
      setExporting(true)

      if (!firebaseUser) throw new Error("User not authenticated")

      const token = await firebaseUser.getIdToken()

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYMENT_SERVICE_URL}/api/v1/pay/payments/reports/monthly/export-csv/?year=${selectedYear}&month=${selectedMonth}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      )

      if (!res.ok) throw new Error("Failed to export")

      const blob = await res.blob()
      const url = window.URL.createObjectURL(blob)

      const a = document.createElement("a")
      a.href = url
      a.download = `homestay_revenue_${selectedYear}_${String(selectedMonth).padStart(2, '0')}.csv`
      document.body.appendChild(a)
      a.click()

      a.remove()
      window.URL.revokeObjectURL(url)

      notify("Monthly report exported successfully", "success")

    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Export failed"
      notify(message, "error")
    } finally {
      setExporting(false)
    }
  }

  function handlePreviousMonth() {
    let newYear = selectedYear
    let newMonth = selectedMonth - 1
    
    if (newMonth < 1) {
      newMonth = 12
      newYear = selectedYear - 1
    }
    
    setSelectedYear(newYear)
    setSelectedMonth(newMonth)
  }

  function handleNextMonth() {
    let newYear = selectedYear
    let newMonth = selectedMonth + 1
    
    if (newMonth > 12) {
      newMonth = 1
      newYear = selectedYear + 1
    }
    
    // Don't allow future months beyond current month
    const isFuture = newYear > currentYear || (newYear === currentYear && newMonth > currentMonth)
    if (!isFuture) {
      setSelectedYear(newYear)
      setSelectedMonth(newMonth)
    }
  }

  // Pagination calculations
  const dailyData = reportData?.daily_breakdown || []
  const totalItems = dailyData.length
  const totalPages = Math.ceil(totalItems / itemsPerPage)
  
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedData = dailyData.slice(startIndex, endIndex)

  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)))
  }

  const goToFirstPage = () => goToPage(1)
  const goToLastPage = () => goToPage(totalPages)
  const goToPreviousPage = () => goToPage(currentPage - 1)
  const goToNextPage = () => goToPage(currentPage + 1)

  // Generate page numbers to display
  const getPageNumbers = () => {
    const pages = []
    const maxVisible = 5
    
    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i)
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i)
        pages.push('...')
        pages.push(totalPages)
      } else if (currentPage >= totalPages - 2) {
        pages.push(1)
        pages.push('...')
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i)
      } else {
        pages.push(1)
        pages.push('...')
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i)
        pages.push('...')
        pages.push(totalPages)
      }
    }
    return pages
  }

  useEffect(() => {
    if (firebaseUser) fetchReport()
  }, [firebaseUser, selectedYear, selectedMonth])

  const isFutureMonth = selectedYear > currentYear || 
    (selectedYear === currentYear && selectedMonth > currentMonth)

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

  if (loading && !refreshing) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-gray-200 border-t-gray-900"></div>
          <p className="text-sm text-gray-500">Loading monthly report...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <div className="p-3 bg-red-50 rounded-full">
          <AlertCircle size={24} className="text-red-500" />
        </div>
        <p className="text-sm text-red-600">{error}</p>
        <button 
          onClick={fetchReport} 
          className="px-4 py-2 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors shadow-sm"
        >
          Try Again
        </button>
      </div>
    )
  }

  if (!reportData) return null

  const daysInMonth = reportData.daily_breakdown.length
  const activeDays = reportData.daily_breakdown.filter(d => d.has_data).length

  return (
    <div>
      {/* Header */}
      <div className="mb-0">
        <div className="flex items-center gap-4 mb-10">
          <Link 
            href="/admin/reports" 
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft size={20} className="text-gray-600" />
          </Link>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl shadow-sm">
              <Calendar size={24} className="text-gray-700" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Monthly Revenue Report</h1>
              <p className="text-sm text-gray-500 mt-1">
                Daily financial breakdown with transaction details
              </p>
            </div>
          </div>
        </div>

        {/* Controls Bar */}
        <div className="flex items-center justify-between mb-5">

          {/* Left: Month Navigation */}
          <div className="flex items-center gap-3">
            
            <button
              onClick={handlePreviousMonth}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              aria-label="Previous month"
            >
              <ChevronLeft size={20} className="text-gray-600" />
            </button>

            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="h-10 px-3 rounded-lg border border-black/10 bg-white text-sm font-medium
                        text-gray-900 outline-none focus:ring-2 focus:ring-black/10"
            >
              {Array.from({ length: 5 }, (_, i) => currentYear - 2 + i).map(year => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>

            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              className="h-10 px-3 rounded-lg border border-black/10 bg-white text-sm font-medium
                        text-gray-900 outline-none focus:ring-2 focus:ring-black/10"
            >
              {months.map((month, idx) => (
                <option key={idx} value={idx + 1}>
                  {month}
                </option>
              ))}
            </select>

            <button
              onClick={handleNextMonth}
              disabled={isFutureMonth}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors
                        disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Next month"
            >
              <ChevronRight size={20} className="text-gray-600" />
            </button>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-3">

            <button
              onClick={handleExport}
              disabled={exporting || !reportData}
              className="flex items-center gap-2 h-10 px-4 rounded-lg bg-blue-600 text-white text-sm
                        hover:bg-blue-700 transition-colors shadow-sm
                        disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download size={16} className={exporting ? "animate-bounce" : ""} />
              {exporting ? "Exporting..." : "Export CSV"}
            </button>

            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-2 h-10 px-4 rounded-lg border border-black/10 bg-white
                        text-gray-700 text-sm hover:bg-gray-50 transition-colors shadow-sm
                        disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw
                size={16}
                className={`text-gray-500 ${refreshing ? "animate-spin" : ""}`}
              />
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>

            <Link
              href="/admin/financial/yearly-revenue"
              className="flex items-center gap-2 h-10 px-4 rounded-lg border border-black/10
                        bg-white text-gray-900 text-sm hover:bg-gray-50 transition-colors"
            >
              <BarChart3 size={14} className="text-gray-500" />
              View Yearly Report
            </Link>

          </div>
        </div>

      </div>

      {/* Summary Cards - Primary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card 
          title="Total Collected" 
          icon={<DollarSign className="text-green-600" />}
          iconBg="bg-green-50"
          subtitle="All payments received"
        >
          <p className="text-2xl font-semibold text-gray-900">{reportData.summary.total_collected}</p>
        </Card>

        <Card 
          title="Total Refunded" 
          icon={<TrendingDown className="text-orange-600" />}
          iconBg="bg-orange-50"
          subtitle="Amount returned"
        >
          <p className="text-2xl font-semibold text-gray-900">{reportData.summary.total_refunded}</p>
        </Card>

        <Card 
          title="Net Revenue" 
          icon={<TrendingUp className="text-blue-600" />}
          iconBg="bg-blue-50"
          subtitle="After refunds"
        >
          <p className="text-2xl font-semibold text-gray-900">{reportData.summary.net_revenue}</p>
        </Card>

        <Card 
          title="Cashflow" 
          icon={<CreditCard className="text-purple-600" />}
          iconBg="bg-purple-50"
          subtitle="Collected - Refunded"
        >
          <p className="text-2xl font-semibold text-gray-900">{reportData.summary.cashflow}</p>
        </Card>
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card 
          title="Gross Revenue" 
          icon={<DollarSign className="text-emerald-600" />}
          iconBg="bg-emerald-50"
          subtitle="Before refunds"
        >
          <p className="text-2xl font-semibold text-gray-900">{reportData.summary.gross_revenue}</p>
        </Card>

        <Card 
          title="Platform Fees" 
          icon={<CreditCard className="text-red-600" />}
          iconBg="bg-red-50"
          subtitle="Processing fees"
        >
          <p className="text-2xl font-semibold text-gray-900">{reportData.summary.fees}</p>
        </Card>

        <Card 
          title="Average Daily" 
          icon={<Clock className="text-blue-600" />}
          iconBg="bg-blue-50"
          gradient={true}
          subtitle="Net revenue per day"
        >
          <p className="text-2xl font-semibold text-gray-900">{reportData.averages.avg_daily}</p>
        </Card>

        <Card 
          title="Per Booking Average" 
          icon={<PieChart className="text-indigo-600" />}
          iconBg="bg-indigo-50"
          gradient={true}
          subtitle="Average net per booking"
        >
          <p className="text-2xl font-semibold text-gray-900">{reportData.averages.avg_per_booking}</p>
        </Card>
      </div>

      {/* Daily Breakdown Table with Pagination */}
      <div className="mt-8">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <FileText size={18} className="text-gray-500" />
            <h2 className="text-lg font-medium text-gray-900">Daily Breakdown</h2>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Items per page selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">Show:</span>
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value))
                  setCurrentPage(1)
                }}
                className="h-8 px-2 bg-white border border-black/10 rounded-lg text-gray-900 text-sm
                           outline-none focus:border-black/25 focus:ring-2 focus:ring-black/10"
                aria-label="Items per page"
              >
                {ITEMS_PER_PAGE_OPTIONS.map(option => (
                  <option key={option} value={option}>
                    {option} days
                  </option>
                ))}
              </select>
            </div>
            
            {/* Summary stats */}
            <div className="flex items-center gap-3 text-xs text-gray-400">
              <span className="flex items-center gap-1">
                <ShoppingBag size={12} />
                {reportData.summary.successful_bookings} bookings
              </span>
              <span className="flex items-center gap-1">
                <Repeat size={12} />
                {daysInMonth} days in month
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-black/10 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-black/10">
                <tr>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Day</th>
                  <th className="text-right py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Bookings</th>
                  <th className="text-right py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Collected</th>
                  <th className="text-right py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Refunded</th>
                  <th className="text-right py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Gross Revenue</th>
                  <th className="text-right py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Fees</th>
                  <th className="text-right py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Net Revenue</th>
                  <th className="text-right py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Cashflow</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {paginatedData.map((day) => (
                  <tr 
                    key={day.day} 
                    className={`hover:bg-gray-50/50 transition-colors ${!day.has_data ? 'bg-gray-50/30' : ''}`}
                  >
                    <td className="py-3 px-4 text-sm font-medium text-gray-900">
                      {day.date}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {day.day_name}
                    </td>
                    <td className="py-3 px-4 text-sm text-right">
                      {day.bookings > 0 ? (
                        <span className="font-semibold text-gray-900">{day.bookings}</span>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-sm text-right text-gray-600">
                      {day.collected !== "RM 0.00" ? day.collected : "—"}
                    </td>
                    <td className="py-3 px-4 text-sm text-right text-orange-600">
                      {day.refunded !== "RM 0.00" ? day.refunded : "—"}
                    </td>
                    <td className="py-3 px-4 text-sm text-right text-gray-600">
                      {day.gross_revenue !== "RM 0.00" ? day.gross_revenue : "—"}
                    </td>
                    <td className="py-3 px-4 text-sm text-right text-red-600">
                      {day.fees !== "RM 0.00" ? day.fees : "—"}
                    </td>
                    <td className="py-3 px-4 text-sm text-right font-semibold text-gray-900">
                      {day.net_revenue !== "RM 0.00" ? day.net_revenue : "—"}
                    </td>
                    <td className="py-3 px-4 text-sm text-right font-medium text-purple-600">
                      {day.cashflow !== "RM 0.00" ? day.cashflow : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
              {/* Footer Summary Row */}
              <tfoot className="bg-gray-50 border-t border-black/10">
                <tr>
                  <td colSpan={2} className="py-3 px-4 text-sm font-semibold text-gray-900">TOTAL</td>
                  <td className="py-3 px-4 text-sm text-right font-semibold text-gray-900">
                    {reportData.summary.successful_bookings}
                  </td>
                  <td className="py-3 px-4 text-sm text-right font-semibold text-gray-900">
                    {reportData.summary.total_collected}
                  </td>
                  <td className="py-3 px-4 text-sm text-right font-semibold text-orange-600">
                    {reportData.summary.total_refunded}
                  </td>
                  <td className="py-3 px-4 text-sm text-right font-semibold text-gray-900">
                    {reportData.summary.gross_revenue}
                  </td>
                  <td className="py-3 px-4 text-sm text-right font-semibold text-red-600">
                    {reportData.summary.fees}
                  </td>
                  <td className="py-3 px-4 text-sm text-right font-semibold text-gray-900">
                    {reportData.summary.net_revenue}
                  </td>
                  <td className="py-3 px-4 text-sm text-right font-semibold text-purple-600">
                    {reportData.summary.cashflow}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4 flex-wrap gap-4">
            <div className="text-xs text-gray-500">
              Showing {startIndex + 1} to {Math.min(endIndex, totalItems)} of {totalItems} days
            </div>
            
            <div className="flex items-center gap-1">
              {/* First page button */}
              <button
                onClick={goToFirstPage}
                disabled={currentPage === 1}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="First page"
              >
                <ChevronsLeft size={16} className="text-gray-600" />
              </button>
              
              {/* Previous page button */}
              <button
                onClick={goToPreviousPage}
                disabled={currentPage === 1}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Previous page"
              >
                <ChevronLeft size={16} className="text-gray-600" />
              </button>
              
              {/* Page numbers */}
              <div className="flex items-center gap-1 mx-1">
                {getPageNumbers().map((page, idx) => (
                  page === '...' ? (
                    <span key={`ellipsis-${idx}`} className="px-2 py-1 text-sm text-gray-400">
                      ...
                    </span>
                  ) : (
                    <button
                      key={page}
                      onClick={() => goToPage(page as number)}
                      className={`min-w-[32px] h-8 px-2 rounded-lg text-sm font-medium transition-colors
                        ${currentPage === page 
                          ? 'bg-gray-900 text-white' 
                          : 'text-gray-600 hover:bg-gray-100'
                        }`}
                    >
                      {page}
                    </button>
                  )
                ))}
              </div>
              
              {/* Next page button */}
              <button
                onClick={goToNextPage}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Next page"
              >
                <ChevronRight size={16} className="text-gray-600" />
              </button>
              
              {/* Last page button */}
              <button
                onClick={goToLastPage}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Last page"
              >
                <ChevronsRight size={16} className="text-gray-600" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Summary Footer */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-black/5">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">
            Monthly Report for {months[reportData.month - 1]} {reportData.year}
            {selectedMonth === currentMonth && " (Month-to-Date)"}
            {selectedMonth === currentMonth + 1 && " (Forecast)"}
          </span>
          <span className="text-gray-400">
            {reportData.daily_breakdown.filter(m => m.bookings > 0).length} active days
          </span>
        </div>
      </div>

    </div>
  )
}

// Enhanced Card Component
function Card({ 
  title, 
  icon, 
  iconBg = "bg-gray-50", 
  gradient = false,
  subtitle,
  children 
}: { 
  title: string
  icon: React.ReactNode
  iconBg?: string
  gradient?: boolean
  subtitle?: string
  children: React.ReactNode
}) {
  return (
    <div className={`
      bg-white rounded-xl border border-black/10 p-6 shadow-sm hover:shadow-md transition-shadow
      ${gradient ? 'bg-gradient-to-br from-gray-50 to-white' : ''}
    `}>
      <div className="flex items-start justify-between mb-4">
        <div className={`p-2 ${iconBg} rounded-lg`}>
          {icon}
        </div>
      </div>
      <p className="text-sm text-gray-500 mb-1">{title}</p>
      {children}
      {subtitle && (
        <p className="text-xs text-gray-400 mt-2">{subtitle}</p>
      )}
    </div>
  )
}