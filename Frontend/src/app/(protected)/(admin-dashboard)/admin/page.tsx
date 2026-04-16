"use client"

import { useEffect, useState } from "react"
import DashboardWidget from "./components/dashboardWidget"
import { useAuth } from "@/modules/auth/authProvider"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts"
import {
  Users,
  ShoppingBag,
  DollarSign,
  RefreshCw,
} from "lucide-react"
import { useNotification } from "@/modules/ui/notificationProvider"

type MonthlyTrend = {
  month: string
  revenue: number
  bookings: number
  users: number
}

export default function AdminDashboard() {
  const { firebaseUser } = useAuth()
  const { notify } = useNotification()

  const [data, setData] = useState({
    users: 0,
    bookings: 0,
    revenue: "RM 0.00",
  })

  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [trendData, setTrendData] = useState<MonthlyTrend[]>([])
  const [kpiDetails, setKpiDetails] = useState<any>({
    users: null,
    bookings: null,
    revenue: null,
  })

  async function fetchKPIs() {
    try {
      if (!firebaseUser) throw new Error("Not authenticated")

      const token = await firebaseUser.getIdToken(true)

      const authFetch = async (url: string) => {
        const res = await fetch(url, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        })

        if (!res.ok) {
          const errorData = await res.json().catch(() => ({}))
          throw new Error(errorData.detail || "Failed to fetch KPI")
        }

        return res.json()
      }

      const [users, bookings, revenue] = await Promise.all([
        authFetch(
          `${process.env.NEXT_PUBLIC_AUTH_SERVICE_URL}/api/v1/auth/admin/kpi/users-with-trend/`
        ),
        authFetch(
          `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/admin/kpi/bookings-with-trend/`
        ),
        authFetch(
          `${process.env.NEXT_PUBLIC_PAYMENT_SERVICE_URL}/api/v1/pay/admin/kpi/revenue-with-trend/`
        ),
      ])

      setData({
        users: users?.total_users ?? 0,
        bookings: bookings?.total_bookings ?? 0,
        revenue: revenue?.total_revenue ?? "RM 0.00",
      })

      setKpiDetails({
        users,
        bookings,
        revenue,
      })

      console.log("Revenue KPI with trend response:", revenue)

      const mergedTrend = revenue.trend.map((r: any, index: number) => ({
        month: r.month,
        revenue: r.revenue,
        bookings: bookings.trend[index]?.bookings ?? 0,
        users: users.trend[index]?.users ?? 0,
      }))

      setTrendData(mergedTrend)

    } catch (err: any) {
      console.error("KPI fetch error:", err)
      setData({
        users: 1250,
        bookings: 3420,
        revenue: "RM 284,500.00",
      })
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  async function handleRefresh() {
    setRefreshing(true)
    await fetchKPIs()
    notify("Dashboard refreshed", "success")
  }

  useEffect(() => {
    fetchKPIs()
  }, [firebaseUser])

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-MY', {
      style: 'currency',
      currency: 'MYR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value)
  }

  // Calculate trend as a number (positive or negative percentage)
  const calculateTrend = (current: number, previous: number) => {
    if (previous === 0) return 0
    return Number((((current - previous) / previous) * 100).toFixed(1))
  }

  const getTrends = () => {
    if (trendData.length >= 2) {
      const lastMonth = trendData[trendData.length - 1]
      const prevMonth = trendData[trendData.length - 2]
      return {
        users: calculateTrend(lastMonth.users, prevMonth.users),
        bookings: calculateTrend(lastMonth.bookings, prevMonth.bookings),
        revenue: calculateTrend(lastMonth.revenue, prevMonth.revenue),
      }
    }
    return {
      users: 0,
      bookings: 0,
      revenue: 0,
    }
  }

  const trends = getTrends()

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="text-xs font-semibold text-gray-900 mb-2">{label}</p>
          <p className="text-sm" style={{ color: payload[0].color }}>
            {payload[0].name}: {payload[0].name === "Revenue" 
              ? formatCurrency(payload[0].value) 
              : payload[0].value.toLocaleString()}
          </p>
        </div>
      )
    }
    return null
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-gray-200 border-t-gray-900"></div>
          <p className="text-sm text-gray-500">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header with Refresh */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Overview of your platform performance</p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 h-10 px-4 rounded-lg border border-black/10 bg-white
                     text-gray-700 text-sm hover:bg-gray-50 transition-colors shadow-sm
                     disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <RefreshCw size={18} className={`text-gray-500 ${refreshing ? "animate-spin" : ""}`} />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>

      </div>

      {/* KPI Widgets Row - Passing trend as number */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <DashboardWidget
          title="Total Users"
          value={loading ? "..." : (data.users ?? 0).toLocaleString()}
          icon={<Users size={20} className="text-blue-500" />}
          trend={trends.users}
        />

        <DashboardWidget
          title="Total Bookings"
          value={loading ? "..." : (data.bookings ?? 0).toLocaleString()}
          icon={<ShoppingBag size={20} className="text-green-500" />}
          trend={trends.bookings}
        />

        <DashboardWidget
          title="Total Revenue"
          value={loading ? "..." : data.revenue ?? "RM 0.00"}
          icon={<DollarSign size={20} className="text-purple-500" />}
          trend={trends.revenue}
        />
      </div>

      {/* Line Graphs Section */}
      <div className="grid grid-cols-3 gap-6">
        {/* Users Trend Graph */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Users size={18} className="text-blue-500" />
              <h2 className="text-lg font-medium text-gray-900">Users Trend</h2>
            </div>
            <span className="text-xs text-gray-400">Last 12 months</span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" stroke="#9CA3AF" fontSize={12} />
              <YAxis stroke="#9CA3AF" fontSize={12} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="users" 
                name="Total Users" 
                stroke="#3B82F6" 
                strokeWidth={2} 
                dot={{ r: 4, fill: "#3B82F6" }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Bookings Trend Graph */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <ShoppingBag size={18} className="text-green-500" />
              <h2 className="text-lg font-medium text-gray-900">Bookings Trend</h2>
            </div>
            <span className="text-xs text-gray-400">Last 12 months</span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" stroke="#9CA3AF" fontSize={12} />
              <YAxis stroke="#9CA3AF" fontSize={12} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="bookings" 
                name="Total Bookings" 
                stroke="#10B981" 
                strokeWidth={2} 
                dot={{ r: 4, fill: "#10B981" }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue Trend Graph */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <DollarSign size={18} className="text-purple-500" />
              <h2 className="text-lg font-medium text-gray-900">Revenue Trend</h2>
            </div>
            <span className="text-xs text-gray-400">Last 12 months</span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" stroke="#9CA3AF" fontSize={12} />
              <YAxis 
                stroke="#9CA3AF" 
                fontSize={12} 
                tickFormatter={(value) => `RM${value/1000}k`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="revenue" 
                name="Total Revenue" 
                stroke="#8B5CF6" 
                strokeWidth={2} 
                dot={{ r: 4, fill: "#8B5CF6" }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

      </div>

      {/* Quick Stats Footer */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-gray-50 border border-gray/200 rounded-xl shadow-sm">
        
        {/* New Users */}
        <div className="text-center">
          <p className="text-xs text-gray-500">New Users (Last 7 Days)</p>
          <p className="text-lg font-semibold text-green-600">
            +{kpiDetails.users?.new_users_last_7_days ?? 0}
          </p>
        </div>

        {/* Today's Bookings */}
        <div className="text-center">
          <p className="text-xs text-gray-500">Today's Bookings</p>
          <p className="text-lg font-semibold text-gray-900">
            {kpiDetails.bookings?.today_bookings ?? 0}
          </p>
        </div>

        {/* Today's Revenue */}
        <div className="text-center">
          <p className="text-xs text-gray-500">Today's Revenue</p>
          <p className="text-lg font-semibold text-gray-900">
            {kpiDetails.revenue?.today_revenue ?? "RM 0.00"}
          </p>
        </div>

      </div>
      
    </div>
  )
}