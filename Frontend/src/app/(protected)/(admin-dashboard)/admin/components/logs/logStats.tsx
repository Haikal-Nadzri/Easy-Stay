"use client"

import { Calendar, UserX, Star, Trash2, Eye, LogIn, CreditCard, Home } from "lucide-react"
import { LogStatsProps } from "./types"

const statLabels: Record<string, string> = {
  total: "Total Logs",
  suspended: "User Suspended",
  promoted: "User Promoted",
  deleted: "User Deleted",
  views: "User Views",
}

const statValueColors: Record<string, string> = {
  total: "text-gray-900",
  suspended: "text-orange-600",
  promoted: "text-purple-600",
  deleted: "text-red-600",
  views: "text-blue-600",
}

export function LogStats({ stats, className = "" }: LogStatsProps) {
  return (
    <div className={`grid grid-cols-2 sm:grid-cols-2 md:grid-cols-5 gap-4 ${className}`}>
      {Object.entries(stats).map(([key, value]) => {
        const valueColor = statValueColors[key] || "text-gray-900"
        const label = statLabels[key] || key.charAt(0).toUpperCase() + key.slice(1)
        
        return (
          <div
            key={key}
            className="bg-white rounded-xl border border-black/10 p-4 shadow-sm hover:shadow-md transition-shadow duration-200"
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-gray-500 tracking-wide">{label}</p>
            </div>
            <p className={`text-2xl font-semibold ${valueColor}`}>
              {value}
            </p>
          </div>
        )
      })}
    </div>
  )
}