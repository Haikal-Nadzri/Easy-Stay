"use client"

import { TrendingUp, TrendingDown, Minus } from "lucide-react"

interface DashboardWidgetProps {
  title: string
  value: string | number
  icon?: React.ReactNode
  trend?: number
  loading?: boolean
}

export default function DashboardWidget({ title, value, icon, trend = 0, loading = false }: DashboardWidgetProps) {
  const isPositive = trend > 0
  const isNegative = trend < 0
  
  return (
    <div className="bg-white rounded-xl border border-black/10 p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <p className="text-sm text-gray-500 font-medium">{title}</p>
        {icon && (
          <div className="p-2 bg-gray-50 rounded-lg">
            {icon}
          </div>
        )}
      </div>
      
      <div className="flex items-baseline gap-2">
        <p className="text-2xl font-semibold text-gray-900">
          {loading ? "..." : value}
        </p>
        
        {trend !== 0 && !loading && (
          <div className={`flex items-center gap-0.5 text-xs font-medium px-1.5 py-0.5 rounded-full ${
            isPositive ? "text-green-700 bg-green-50" : 
            isNegative ? "text-red-700 bg-red-50" : 
            "text-gray-500 bg-gray-50"
          }`}>
            {isPositive && <TrendingUp size={12} />}
            {isNegative && <TrendingDown size={12} />}
            {!isPositive && !isNegative && <Minus size={12} />}
            <span>{Math.abs(trend).toFixed(1)}%</span>
          </div>
        )}
      </div>
      
      {trend !== 0 && !loading && (
        <p className="text-xs text-gray-400 mt-2">
          {isPositive ? "vs last month" : isNegative ? "vs last month" : "no change"}
        </p>
      )}
    </div>
  )
}