export interface LogEntry {
  id: string
  trace_id: string
  actor: string
  action: string
  target: string
  ip: string
  created_at: string
  metadata: Record<string, any>
}

export interface LogsStats {
  total?: number  // Make it optional
  suspended?: number
  promoted?: number
  deleted?: number
  logins?: number
  payments?: number
  properties?: number
  views?: number
  [key: string]: number | undefined
}

export interface LogsFilters {
  action: string
  days: number
  search?: string
  userId?: string
}

export interface PaginationState {
  page: number
  totalPages: number
  total: number
  pageSize: number
}

export interface ActionIconConfig {
  icon: React.ComponentType<any>
  color: string
  bg: string
  label: string
}

export interface LogTableProps {
  logs: LogEntry[]
  onViewDetails: (log: LogEntry) => void
  actionIcons?: Record<string, ActionIconConfig>
  className?: string
}

export interface LogFiltersProps {
  filters: LogsFilters
  onFilterChange: (filters: LogsFilters) => void
  actionOptions: { value: string; label: string }[]
  className?: string
  logs?: LogEntry[]    
  isLoading?: boolean 
}

export interface LogStatsProps {
  stats: LogsStats
  className?: string
}

export interface LogDetailModalProps {
  log: LogEntry | null
  onClose: () => void
  actionIcons?: Record<string, ActionIconConfig>
}