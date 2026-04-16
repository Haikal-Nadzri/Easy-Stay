"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/modules/auth/authProvider"
import { useNotification } from "@/modules/ui/notificationProvider"
import { History, Download } from "lucide-react" // Added Download import
import { useClientPagination } from "../hooks/useClientPagination"

// Import components
import { 
  LogTable, 
  LogFilters, 
  LogStats, 
  LogDetailModal,
  LogEmptyState,
  LogLoadingState,
  LogPagination
} from "../components/logs"
import { defaultActionIcons } from "../components/logs/actionIcons"
import { calculateStats } from "../components/logs/utils"
import type { LogEntry, LogsFilters as FilterType } from "../components/logs/types"

const PAGE_SIZE = 5 // Smaller size for demo, adjust as needed

const actionOptions = [
  { value: "USER_SUSPENDED", label: "User Suspended" },
  { value: "USER_UNSUSPENDED", label: "User Unsuspended" },
  { value: "USER_PROMOTED", label: "Promoted to Admin" },
  { value: "USER_DEMOTED", label: "Demoted from Admin" },
  { value: "USER_DELETED", label: "User Deleted" },
]

export default function AuditLogsPage() {
  const { firebaseUser } = useAuth()
  const { notify } = useNotification()

  const [allLogs, setAllLogs] = useState<LogEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedLog, setSelectedLog] = useState<LogEntry | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  
  const [filters, setFilters] = useState<FilterType>({
    action: "",
    days: 7,
  })

  // Fetch ALL logs once (client-side pagination)
  const fetchAllLogs = async () => {
    try {
      setLoading(true)

      if (!firebaseUser) return

      const token = await firebaseUser.getIdToken()

      // Fetch more data for client-side pagination
      const params = new URLSearchParams({
        days: filters.days.toString(),
        // Remove page params to get all data, or increase limit
        limit: "1000" // Get up to 1000 records
      })

      if (filters.action) {
        params.append("action", filters.action)
      }

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_AUTH_SERVICE_URL}/api/v1/auth/admin/audit?${params}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      )

      if (!res.ok) {
        if (res.status === 403) {
          notify("You do not have permission to view audit logs.", "error")
          return
        }
        throw new Error("Failed to fetch logs")
      }

      const data = await res.json()
      
      // Handle response - extract all logs
      const logsData = Array.isArray(data) ? data : data.results || []
      setAllLogs(logsData)
      console.log("Fetched logs:", logsData)
      
    } catch (err) {
      notify("Failed to load audit logs.", "error")
    } finally {
      setLoading(false)
    }
  }

  const filteredLogs = allLogs.filter(log => {
    if (filters.action && log.action !== filters.action) return false
    if (searchQuery) {
      const searchLower = searchQuery.toLowerCase()
      return (
        log.actor?.toLowerCase().includes(searchLower)  ||
        log.target?.toLowerCase().includes(searchLower) ||
        log.ip?.toLowerCase().includes(searchLower)
      )
    }
    return true
  })

  // Use client-side pagination hook
  const {
    currentData: currentLogs,
    currentPage,
    totalPages,
    totalItems,
    pageSize,
    setCurrentPage
  } = useClientPagination({
    data: filteredLogs, // Use filtered logs instead of allLogs
    pageSize: PAGE_SIZE,
    initialPage: 1
  })

  // Filtered logs for stats (apply filters to all logs)
  const filteredForStats = allLogs.filter(log => {
    if (filters.action && log.action !== filters.action) return false
    
    // Apply search filter
    if (searchQuery) {
      const searchLower = searchQuery.toLowerCase()
      return (
        log.actor?.toLowerCase().includes(searchLower)  ||
        log.target?.toLowerCase().includes(searchLower) ||
        log.ip?.toLowerCase().includes(searchLower)
      )
    }
    
    return true
  })

  // Calculate stats from filtered logs
  const stats = calculateStats(filteredForStats)

  useEffect(() => {
    if (!firebaseUser) return
    fetchAllLogs()
  }, [firebaseUser, filters.action, filters.days]) // Refetch when filters change

  const handleFilterChange = (newFilters: FilterType) => {
    setFilters(newFilters)
    setCurrentPage(1) // Reset to first page when filters change
  }

  const handleRefresh = async () => {
    await fetchAllLogs()  // Re-fetch the logs
  }

    // Add search handler
  const handleSearch = (searchTerm: string) => {
    setSearchQuery(searchTerm)
    setCurrentPage(1) // Reset to first page when searching
  }
  


  return (
    <div className="min-h-screen bg-[#fafaf7]">
      <main className="mx-auto max-w-[1400px]">

        {/* Header with Export Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
          <div className="flex items-center gap-3">
            <div className="p-2 sm:p-2.5 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl shadow-sm">
              <History size={20} className="sm:w-[22px] sm:h-[22px] text-gray-700" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">
                Audit Logs
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5 sm:mt-1">
                Track all administrative actions and changes
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 mb-6">
          {/* Stats - takes remaining width */}
          {!loading && allLogs.length > 0 && (
            <div className="flex-1 min-w-0">
              <LogStats stats={stats} />
            </div>
          )}

        </div>

        {/* Filters */}
        <LogFilters
          filters={filters}
          onFilterChange={handleFilterChange}
          actionOptions={actionOptions}
          logs={allLogs}        
          isLoading={loading}   
          onRefresh={handleRefresh}
          onSearch={handleSearch}
        />

        {/* Table Card */}
        <div className="bg-white rounded-xl border border-black/10 shadow-sm overflow-hidden">
          {loading && <LogLoadingState />}

          {!loading && allLogs.length === 0 && (
            <LogEmptyState
              hasFilters={!!filters.action || filters.days !== 7}
              onClearFilters={() => handleFilterChange({ action: "", days: 7 })}
            />
          )}

          {!loading && allLogs.length > 0 && (
            <>
              <LogTable
                logs={currentLogs} // Use paginated data
                onViewDetails={setSelectedLog}
                actionIcons={defaultActionIcons}
              />

              <LogPagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={totalItems}
                pageSize={pageSize}
                onPageChange={setCurrentPage}
              />

            </>
          )}
        </div>

        {/* Detail Modal */}
        <LogDetailModal
          log={selectedLog}
          onClose={() => setSelectedLog(null)}
          actionIcons={defaultActionIcons}
        />
      </main>
    </div>
  )
}