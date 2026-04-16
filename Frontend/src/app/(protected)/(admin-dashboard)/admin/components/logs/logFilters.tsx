"use client"
import { useAuth } from "@/modules/auth/authProvider"
import { useNotification } from "@/modules/ui/notificationProvider"
import { Filter, X, Download, RefreshCw, Search } from "lucide-react"
import { LogEntry, LogFiltersProps } from "./types"
import { useState } from "react"

export function LogFilters({ 
  filters, 
  onFilterChange, 
  actionOptions,
  className = "",
  logs = [],
  isLoading = false,
  onRefresh,
  onSearch  // Add search callback
}: LogFiltersProps & { 
  onRefresh?: () => Promise<void> | void;
  onSearch?: (searchTerm: string) => void;
}) {

  const { firebaseUser } = useAuth()
  const { notify } = useNotification()
  const [exporting, setExporting] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")

  const handleExport = async () => {
    try {
      setExporting(true)
      
      if (!firebaseUser) {
        notify("You must be logged in to export", "error")
        return
      }

      const token = await firebaseUser.getIdToken()
      
      // Build export URL with current filters
      const params = new URLSearchParams({
        days: filters.days.toString(),
      })
      
      if (filters.action) {
        params.append('action', filters.action)
      }

      notify("Preparing your export...", "info")

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_AUTH_SERVICE_URL}/api/v1/auth/admin/audit/export?${params}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      )

      if (!res.ok) {
        const error = await res.json().catch(() => ({}))
        throw new Error(error.detail || 'Export failed')
      }

      // Get filename from Content-Disposition header or create one
      const contentDisposition = res.headers.get('Content-Disposition')
      const filenameMatch = contentDisposition?.match(/filename="(.+)"/)
      const filename = filenameMatch ? filenameMatch[1] : `audit-logs-${new Date().toISOString().split('T')[0]}.csv`

      // Download the file
      const blob = await res.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
      
      notify(`Export completed: ${filename}`, "success")
    } catch (error: any) {
      notify(error.message || "Failed to export logs", "error")
      console.error("Export error:", error)
    } finally {
      setExporting(false)
    }
  }

  const handleRefresh = async () => {
    if (!onRefresh) return
    
    try {
      setRefreshing(true)
      await onRefresh()
      notify("Logs refreshed successfully", "success")
    } catch (error: any) {
      notify(error.message || "Failed to refresh logs", "error")
    } finally {
      setRefreshing(false)
    }
  }

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setSearchTerm(value)
    if (onSearch) {
      onSearch(value)
    }
  }

  const handleClearSearch = () => {
    setSearchTerm("")
    if (onSearch) {
      onSearch("")
    }
  }

  return (
    <div className="mb-5">
      {/* Desktop Layout: Search on left, filters/buttons on right */}
      <div className="hidden lg:flex lg:items-center lg:justify-between gap-4">
        {/* Search Bar - Left Side */}
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={handleSearchChange}
              placeholder="Search by actor, target or ip address..."
              className="w-full h-10 pl-9 pr-8 rounded-lg border border-gray-200 bg-white text-sm text-gray-700 outline-none focus:border-purple-300 focus:ring-2 focus:ring-purple-100"
            />
            {searchTerm && (
              <button
                onClick={handleClearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Filters and Buttons - Right Side */}
        <div className="flex items-center gap-3">
          
          {/* Export Button */}
          <button
            onClick={handleExport}
            disabled={isLoading || logs.length === 0 || exporting}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-sm cursor-pointer
                       text-white rounded-lg hover:bg-blue-700 transition-colors 
                       shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download size={16} className={exporting ? "animate-bounce" : ""} />
            <span className="hidden sm:inline">
              {exporting ? "Exporting..." : "Export CSV"}
            </span>
            <span className="sm:hidden">
              {exporting ? "..." : "Export"}
            </span>
          </button>

          {/* Refresh Button */}
          {onRefresh && (
            <button
              onClick={handleRefresh}
              disabled={refreshing || isLoading}
              className="flex items-center gap-2 px-4 py-2 text-sm 
                        font-medium text-gray-700 bg-white border border-black/15 
                        rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 
                        disabled:cursor-not-allowed shadow-sm"
            >
              <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
              <span className="hidden sm:inline">
                {refreshing ? "Refreshing..." : "Refresh"}
              </span>
              <span className="sm:hidden">
                {refreshing ? "..." : "Refresh"}
              </span>
            </button>
          )}

          <select
            value={filters.action}
            onChange={(e) => onFilterChange({ ...filters, action: e.target.value })}
            className="h-10 px-3 rounded-lg border border-gray-200 bg-white text-sm text-gray-700 outline-none focus:border-purple-300 focus:ring-2 focus:ring-purple-100 min-w-[160px]"
          >
            <option value="">All Actions</option>
            {actionOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          {(filters.action || filters.days !== 7) && (
            <button
              onClick={() => onFilterChange({ action: "", days: 7 })}
              className="flex items-center gap-1 px-3 py-2 text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X size={16} />
              <span>Clear</span>
            </button>
          )}

        </div>
      </div>

      {/* Mobile/Tablet Layout: Stacked */}
      <div className="lg:hidden space-y-4">
        {/* Search Bar - Full Width on Mobile */}
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search by user, action, or details..."
            className="w-full h-10 pl-9 pr-8 rounded-lg border border-gray-200 bg-white text-sm text-gray-700 outline-none focus:border-purple-300 focus:ring-2 focus:ring-purple-100"
          />
          {searchTerm && (
            <button
              onClick={handleClearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Filters and Buttons - Wrap on Mobile */}
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={filters.action}
            onChange={(e) => onFilterChange({ ...filters, action: e.target.value })}
            className="flex-1 min-w-[140px] h-10 px-3 rounded-lg border border-gray-200 bg-white text-sm text-gray-700 outline-none focus:border-purple-300 focus:ring-2 focus:ring-purple-100"
          >
            <option value="">All Actions</option>
            {actionOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <select
            value={filters.days}
            onChange={(e) => onFilterChange({ ...filters, days: Number(e.target.value) })}
            className="flex-1 min-w-[120px] h-10 px-3 rounded-lg border border-gray-200 bg-white text-sm text-gray-700 outline-none focus:border-purple-300 focus:ring-2 focus:ring-purple-100"
          >
            <option value="1">Last 24h</option>
            <option value="7">Last 7d</option>
            <option value="30">Last 30d</option>
            <option value="90">Last 90d</option>
          </select>

          {(filters.action || filters.days !== 7) && (
            <button
              onClick={() => onFilterChange({ action: "", days: 7 })}
              className="flex items-center gap-1 px-3 py-2 text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X size={16} />
              <span>Clear</span>
            </button>
          )}

          <div className="flex gap-2 ml-auto">
            {/* Refresh Button */}
            {onRefresh && (
              <button
                onClick={handleRefresh}
                disabled={refreshing || isLoading}
                className="flex items-center justify-center w-10 h-10 text-sm 
                          font-medium text-gray-700 bg-white border border-black/15 
                          rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 
                          disabled:cursor-not-allowed shadow-sm"
              >
                <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
              </button>
            )}

            {/* Export Button */}
            <button
              onClick={handleExport}
              disabled={isLoading || logs.length === 0 || exporting}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-sm cursor-pointer
                         text-white rounded-lg hover:bg-blue-700 transition-colors 
                         shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download size={16} className={exporting ? "animate-bounce" : ""} />
              <span>{exporting ? "..." : "Export"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}