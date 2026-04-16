"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"

interface LogPaginationProps {
  currentPage: number
  totalPages: number
  totalItems: number
  pageSize: number
  onPageChange: (page: number) => void
  variant?: "client" | "server" // Add variant prop
  className?: string
}

export function LogPagination({ 
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  variant = "server", // Default to server-side
  className = "" 
}: LogPaginationProps) {
  if (totalPages <= 1) return null

  const startItem = ((currentPage - 1) * pageSize) + 1
  const endItem = Math.min(currentPage * pageSize, totalItems)

  // Add indicator for client-side pagination
  const badgeColor = variant === "client" 
    ? "bg-green-50 text-green-600 border-green-200" 
    : "bg-blue-50 text-blue-600 border-blue-200"

  return (
    <div className={`px-4 sm:px-6 py-4 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4 ${className}`}>
      {/* Items counter with mode indicator */}
      <div className="flex items-center gap-3 order-2 sm:order-1">
        <div className="text-xs sm:text-sm text-gray-500">
          Showing <span className="font-medium">{startItem}</span> to{' '}
          <span className="font-medium">{endItem}</span> of{' '}
          <span className="font-medium">{totalItems}</span> logs
        </div>
      </div>
      
      {/* Pagination controls */}
      <div className="flex items-center gap-2 order-1 sm:order-2">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label="Previous page"
        >
          <ChevronLeft size={18} className="text-gray-600" />
        </button>
        
        <span className="text-xs sm:text-sm text-gray-600 min-w-[90px] sm:min-w-[100px] text-center font-medium">
          Page {currentPage} of {totalPages}
        </span>
        
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label="Next page"
        >
          <ChevronRight size={18} className="text-gray-600" />
        </button>
      </div>
    </div>
  )
}