"use client"

import { Building2 } from "lucide-react"

type EmptyStateProps = {
  title?: string
  message?: string
  onClear?: () => void
  icon?: React.ReactNode
}

export default function EmptyState({ 
  title = "No properties found", 
  message,
  onClear,
  icon = <Building2 size={32} className="text-gray-300" />
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="p-4 bg-gray-50 rounded-full mb-4">
        {icon}
      </div>
      <p className="text-sm text-gray-500 mb-2">{title}</p>
      {message && <p className="text-xs text-gray-400 mb-4">{message}</p>}
      {onClear && (
        <button 
          onClick={onClear}
          className="text-sm text-gray-600 hover:text-gray-900 underline underline-offset-2"
        >
          Clear search
        </button>
      )}
    </div>
  )
}