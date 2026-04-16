"use client"

import { useEffect, useState } from "react"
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
  PieChart
} from "lucide-react"
import Link from "next/link"
import { useNotification } from "@/modules/ui/notificationProvider"

type MonthlyBreakdown = {
  month: number
  month_name: string
  collected: string
  refunded: string
  gross_revenue: string
  net_revenue: string
  cashflow: string
  fees: string
  bookings: number
  percentage_of_year: string
}

type YearlyReportData = {
  year: number
  summary: {
    total_collected: string
    total_refunded: string
    gross_revenue: string
    net_revenue: string
    cashflow: string
    fees: string
    total_bookings: number
    avg_monthly: string
    avg_per_booking: string
  }
  monthly_breakdown: MonthlyBreakdown[]
}

export default function YearlyReportPage() {
  const { firebaseUser } = useAuth()
  const { notify } = useNotification()

  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [reportData, setReportData] = useState<YearlyReportData | null>(null)
  const [exporting, setExporting] = useState(false)

  const today = new Date()
  const currentYear = today.getFullYear()
  const [selectedYear, setSelectedYear] = useState(currentYear)

  const years = Array.from({ length: 7 }, (_, i) => currentYear - 3 + i)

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
        `${process.env.NEXT_PUBLIC_PAYMENT_SERVICE_URL}/api/v1/pay/payments/reports/yearly/?year=${selectedYear}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      )

      if (!res.ok) {
        const err = await res.text()
        throw new Error(err || "Failed to fetch yearly report")
      }

      const data = await res.json()

      setReportData({
        year: data?.year ?? selectedYear,
        summary: {
          total_collected: data?.summary?.total_collected ?? "RM 0.00",
          total_refunded: data?.summary?.total_refunded ?? "RM 0.00",
          gross_revenue: data?.summary?.gross_revenue ?? "RM 0.00",
          net_revenue: data?.summary?.net_revenue ?? "RM 0.00",
          cashflow: data?.summary?.cashflow ?? "RM 0.00",
          fees: data?.summary?.fees ?? "RM 0.00",
          total_bookings: data?.summary?.total_bookings ?? 0,
          avg_monthly: data?.summary?.avg_monthly ?? "RM 0.00",
          avg_per_booking: data?.summary?.avg_per_booking ?? "RM 0.00",
        },
        monthly_breakdown: data?.monthly_breakdown ?? []
      })

    } catch (err: any) {
      console.error("Fetch yearly report error:", err)
      setError(err.message || "Unable to load report")
      notify(err.message || "Unable to load report", "error")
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
        `${process.env.NEXT_PUBLIC_PAYMENT_SERVICE_URL}/api/v1/pay/payments/reports/yearly/export-csv/?year=${selectedYear}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      )

      if (!res.ok) throw new Error("Failed to export")

      const blob = await res.blob()
      const url = window.URL.createObjectURL(blob)

      const a = document.createElement("a")
      a.href = url
      a.download = `homestay_revenue_${selectedYear}.csv`
      document.body.appendChild(a)
      a.click()

      a.remove()
      window.URL.revokeObjectURL(url)

      notify("Yearly report exported", "success")

    } catch (err: any) {
      notify(err.message || "Export failed", "error")
    } finally {
      setExporting(false)
    }
  }

  useEffect(() => {
    if (firebaseUser) fetchReport()
  }, [firebaseUser, selectedYear])

  const handlePreviousYear = () => {
    setSelectedYear(selectedYear - 1)
  }

  const handleNextYear = () => {
    if (selectedYear < currentYear + 1) {
      setSelectedYear(selectedYear + 1)
    }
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

  if (loading && !refreshing) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-gray-200 border-t-gray-900"></div>
          <p className="text-sm text-gray-500">Loading yearly report...</p>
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
              <BarChart3 size={24} className="text-gray-700" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Yearly Revenue Report</h1>
              <p className="text-sm text-gray-500 mt-1">
                Annual financial overview with monthly breakdown
              </p>
            </div>
          </div>
        </div>

        {/* Controls Bar */}
        <div className="flex items-center justify-between mb-5">

          {/* Left: Year Navigation */}
          <div className="flex items-center gap-3">

            <button
              onClick={handlePreviousYear}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              aria-label="Previous year"
            >
              <ChevronLeft size={20} className="text-gray-600" />
            </button>

            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="h-10 px-3 rounded-lg border border-black/10 bg-white text-sm font-medium
                        text-gray-900 outline-none focus:ring-2 focus:ring-black/10"
            >
              {years.map(year => (
                <option key={year} value={year}>
                  {year}
                  {year === currentYear
                    ? " (Current)"
                    : year === currentYear + 1
                    ? " (Forecast)"
                    : ""}
                </option>
              ))}
            </select>

            <button
              onClick={handleNextYear}
              disabled={selectedYear >= currentYear + 1}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors
                        disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Next year"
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
              href="/admin/financial/monthly-revenue"
              className="flex items-center gap-2 h-10 px-4 rounded-lg border border-black/10
                        bg-white text-gray-900 text-sm hover:bg-gray-50 transition-colors"
            >
              <Calendar size={14} className="text-gray-500" />
              View Monthly Report
            </Link>

          </div>
        </div>

      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card 
          title="Total Collected" 
          icon={<DollarSign className="text-green-600" />}
          iconBg="bg-green-50"
        >
          <p className="text-2xl font-semibold text-gray-900">{reportData.summary.total_collected}</p>
          <p className="text-xs text-gray-400 mt-2">All payments received</p>
        </Card>

        <Card 
          title="Total Refunded" 
          icon={<TrendingDown className="text-orange-600" />}
          iconBg="bg-orange-50"
        >
          <p className="text-2xl font-semibold text-gray-900">{reportData.summary.total_refunded}</p>
          <p className="text-xs text-gray-400 mt-2">Amount returned</p>
        </Card>

        <Card 
          title="Net Revenue" 
          icon={<TrendingUp className="text-blue-600" />}
          iconBg="bg-blue-50"
        >
          <p className="text-2xl font-semibold text-gray-900">{reportData.summary.net_revenue}</p>
          <p className="text-xs text-gray-400 mt-2">After refunds</p>
        </Card>

        <Card 
          title="Cashflow" 
          icon={<CreditCard className="text-purple-600" />}
          iconBg="bg-purple-50"
        >
          <p className="text-2xl font-semibold text-gray-900">{reportData.summary.cashflow}</p>
          <p className="text-xs text-gray-400 mt-2">Collected - Refunded</p>
        </Card>
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card 
          title="Gross Revenue" 
          icon={<DollarSign className="text-emerald-600" />}
          iconBg="bg-emerald-50"
        >
          <p className="text-2xl font-semibold text-gray-900">{reportData.summary.gross_revenue}</p>
          <p className="text-xs text-gray-400 mt-2">Before deposit refunds</p>
        </Card>

        <Card 
          title="Platform Fees" 
          icon={<CreditCard className="text-red-600" />}
          iconBg="bg-red-50"
        >
          <p className="text-2xl font-semibold text-gray-900">{reportData.summary.fees}</p>
          <p className="text-xs text-gray-400 mt-2">Processing Fees</p>
        </Card>

        <Card 
          title="Average Monthly" 
          icon={<Calendar className="text-blue-600" />}
          iconBg="bg-blue-50"
          gradient={true}
        >
          <p className="text-2xl font-semibold text-gray-900">{reportData.summary.avg_monthly}</p>
          <p className="text-xs text-gray-400 mt-2">Monthly net average</p>
        </Card>

        <Card 
          title="Per Booking Average" 
          icon={<PieChart className="text-indigo-600" />}
          iconBg="bg-indigo-50"
          gradient={true}
        >
          <p className="text-2xl font-semibold text-gray-900">{reportData.summary.avg_per_booking}</p>
          <p className="text-xs text-gray-400 mt-2">Average net per booking</p>
        </Card>
      </div>


      {/* Monthly Breakdown Table */}
      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <FileText size={18} className="text-gray-500" />
            <h2 className="text-lg font-medium text-gray-900">Monthly Breakdown</h2>
          </div>
          <div className="text-xs text-gray-400">
            {reportData.summary.total_bookings} total bookings for {reportData.year}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-black/10 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-black/10">
                <tr>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Month</th>
                  <th className="text-right py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Bookings</th>
                  <th className="text-right py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Collected</th>
                  <th className="text-right py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Refunded</th>
                  <th className="text-right py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Gross Revenue</th>
                  <th className="text-right py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Fees</th>
                  <th className="text-right py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">Net Revenue</th>
                  <th className="text-right py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">% of Year</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {reportData.monthly_breakdown.map((month, idx) => (
                  <tr key={month.month} className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-3 px-4 text-sm font-medium text-gray-900">
                      {month.month_name}
                    </td>
                    <td className="py-3 px-4 text-sm text-right text-gray-600">
                      {month.bookings}
                    </td>
                    <td className="py-3 px-4 text-sm text-right text-gray-600">
                      {month.collected}
                    </td>
                    <td className="py-3 px-4 text-sm text-right text-orange-600">
                      {month.refunded}
                    </td>
                    <td className="py-3 px-4 text-sm text-right text-gray-600">
                      {month.gross_revenue}
                    </td>
                    <td className="py-3 px-4 text-sm text-right text-red-600">
                      {month.fees}
                    </td>
                    <td className="py-3 px-4 text-sm text-right font-semibold text-gray-900">
                      {month.net_revenue}
                    </td>
                    <td className="py-3 px-4 text-sm text-right">
                      <span className="inline-flex items-center px-2 py-1 rounded-full bg-gray-100 text-gray-600 text-xs">
                        {month.percentage_of_year}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
              {/* Footer Summary Row */}
              <tfoot className="bg-gray-50 border-t border-black/10">
                <tr>
                  <td className="py-3 px-4 text-sm font-semibold text-gray-900">TOTAL</td>
                  <td className="py-3 px-4 text-sm text-right font-semibold text-gray-900">
                    {reportData.summary.total_bookings}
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
                  <td className="py-3 px-4 text-sm text-right font-semibold text-gray-900">
                    100%
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>

      {/* Summary Footer */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-black/5">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">
            Annual Report for {reportData.year}
            {selectedYear === currentYear && " (Year-to-Date)"}
            {selectedYear === currentYear + 1 && " (Forecast)"}
          </span>
          <span className="text-gray-400">
            {reportData.monthly_breakdown.filter(m => m.bookings > 0).length} active months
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
  children 
}: { 
  title: string
  icon: any
  iconBg?: string
  gradient?: boolean
  children: any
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
    </div>
  )
}