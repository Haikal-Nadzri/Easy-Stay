import { LogEntry, ActionIconConfig } from "./types"

export const formatDate = (dateString: string): string => {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(dateString))
}

export const getRelativeTime = (dateString: string): string => {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffMins < 1) return 'just now'
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`
  return formatDate(dateString)
}

export const getActionDisplay = (
  action: string, 
  actionIcons: Record<string, ActionIconConfig>
): string => {
  return actionIcons[action]?.label || 
    action.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())
}

export const calculateStats = (logs: LogEntry[]): Record<string, number> => {
  const stats: Record<string, number> = {
    total: logs.length
  }

  logs.forEach(log => {
    const action = log.action.toLowerCase()
    if (action.includes('suspend')) stats.suspended = (stats.suspended || 0) + 1
    if (action.includes('promote')) stats.promoted = (stats.promoted || 0) + 1
    if (action.includes('delete')) stats.deleted = (stats.deleted || 0) + 1
    if (action.includes('login')) stats.logins = (stats.logins || 0) + 1
    if (action.includes('payment')) stats.payments = (stats.payments || 0) + 1
    if (action.includes('property')) stats.properties = (stats.properties || 0) + 1
    if (action.includes('view')) stats.views = (stats.views || 0) + 1
  })

  return stats
}