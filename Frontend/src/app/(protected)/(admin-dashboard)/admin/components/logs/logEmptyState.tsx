"use client"

import { History } from "lucide-react"

interface LogEmptyStateProps {
  hasFilters: boolean
  onClearFilters: () => void
  message?: string
}

export function LogEmptyState({ 
  hasFilters, 
  onClearFilters, 
  message = "No logs found" 
}: LogEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4">
      <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center mb-4">
        <History size={32} className="text-gray-300" />
      </div>
      <p className="text-sm text-gray-500 mb-2">{message}</p>
      <p className="text-xs text-gray-400 text-center max-w-sm">
        {hasFilters 
          ? "Try adjusting your filters to see more results" 
          : "Logs will appear here when events are recorded"}
      </p>
      {hasFilters && (
        <button
          onClick={onClearFilters}
          className="mt-4 text-sm text-purple-600 hover:text-purple-700 font-medium"
        >
          Clear all filters
        </button>
      )}
    </div>
  )
}