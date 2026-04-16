"use client"

import { Clock, Globe, Eye } from "lucide-react"
import { LogEntry, LogTableProps } from "./types"
import { defaultActionIcons } from "./actionIcons"
import { formatDate, getRelativeTime, getActionDisplay } from "./utils"

export function LogTable({ 
  logs, 
  onViewDetails, 
  actionIcons = defaultActionIcons,
  className = "" 
}: LogTableProps) {
  return (
    <>
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50/80">
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actor</th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Target</th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">IP Address</th>
              <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {logs.map((log) => {
              const actionConfig = actionIcons[log.action] || actionIcons.DEFAULT
              const Icon = actionConfig.icon

              return (
                <tr key={log.id} className="hover:bg-gray-50/50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600" title={formatDate(log.created_at)}>
                      <Clock size={14} className="text-gray-400 flex-shrink-0" />
                      <span className="truncate">{getRelativeTime(log.created_at)}</span>
                    </div>
                  </td>
                  
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-md ${actionConfig.bg} group-hover:scale-110 transition-transform`}>
                        <Icon size={14} className={actionConfig.color} />
                      </div>
                      <span className="text-sm font-medium text-gray-700">
                        {getActionDisplay(log.action, actionIcons)}
                      </span>
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-600">{log.actor}</span>
                  </td>

                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-600">{log.target || '-'}</span>
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <Globe size={12} className="text-gray-400 flex-shrink-0" />
                      <span>{log.ip}</span>
                    </div>
                  </td>

                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => onViewDetails(log)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-purple-700 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors"
                    >
                      <Eye size={12} />
                      View Details
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden divide-y divide-gray-100">
        {logs.map((log) => {
          const actionConfig = actionIcons[log.action] || actionIcons.DEFAULT
          const Icon = actionConfig.icon

          return (
            <div key={log.id} className="p-4 hover:bg-gray-50/50 transition-colors">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className={`p-1.5 rounded-md ${actionConfig.bg}`}>
                    <Icon size={16} className={actionConfig.color} />
                  </div>
                  <span className="text-sm font-medium text-gray-900">
                    {getActionDisplay(log.action, actionIcons)}
                  </span>
                </div>
                <button
                  onClick={() => onViewDetails(log)}
                  className="text-xs text-purple-600 font-medium"
                >
                  View
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-xs text-gray-400 block mb-1">Actor</span>
                  <span className="text-gray-700">{log.actor}</span>
                </div>
                <div>
                  <span className="text-xs text-gray-400 block mb-1">Target</span>
                  <span className="text-gray-700">{log.target || '-'}</span>
                </div>
                <div>
                  <span className="text-xs text-gray-400 block mb-1">Time</span>
                  <div className="flex items-center gap-1 text-gray-600">
                    <Clock size={12} className="text-gray-400" />
                    <span>{getRelativeTime(log.created_at)}</span>
                  </div>
                </div>
                <div>
                  <span className="text-xs text-gray-400 block mb-1">IP</span>
                  <div className="flex items-center gap-1 text-gray-600">
                    <Globe size={12} className="text-gray-400" />
                    <span>{log.ip}</span>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}