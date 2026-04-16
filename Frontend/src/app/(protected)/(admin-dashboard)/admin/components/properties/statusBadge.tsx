"use client"

import { CheckCircle, XCircle } from "lucide-react"

type StatusBadgeProps = {
  isActive: boolean
  activeText?: string
  inactiveText?: string
}

export default function StatusBadge({ 
  isActive, 
  activeText = "Active", 
  inactiveText = "Inactive" 
}: StatusBadgeProps) {
  return isActive ? (
    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-green-50 rounded-full">
      <CheckCircle size={12} className="text-green-500" />
      <span className="text-xs font-medium text-green-600">{activeText}</span>
    </div>
  ) : (
    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-gray-50 rounded-full">
      <XCircle size={12} className="text-gray-400" />
      <span className="text-xs font-medium text-gray-500">{inactiveText}</span>
    </div>
  )
}