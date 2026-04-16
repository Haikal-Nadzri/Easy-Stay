"use client"

import { X, Clock, Globe, History } from "lucide-react"
import { LogDetailModalProps } from "./types"
import { defaultActionIcons } from "./actionIcons"
import { formatDate, getActionDisplay } from "./utils"

export function LogDetailModal({ 
  log, 
  onClose, 
  actionIcons = defaultActionIcons 
}: LogDetailModalProps) {
  if (!log) return null

  const actionConfig = actionIcons[log.action] || actionIcons.DEFAULT
  const Icon = actionConfig.icon

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200">
        {/* Modal Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 ${actionConfig.bg} rounded-lg`}>
              <Icon size={18} className={actionConfig.color} />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">
              {getActionDisplay(log.action, actionIcons)} Details
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={18} className="text-gray-500" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-6">
          {/* Basic Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400 block mb-1">Log ID</label>
              <p className="text-sm text-gray-900 font-mono bg-gray-50 p-2 rounded-lg">
                {log.id}
              </p>
            </div>
            <div>
              <label className="text-xs text-gray-400 block mb-1">Trace ID</label>
              <p className="text-sm text-gray-900 font-mono bg-gray-50 p-2 rounded-lg truncate">
                {log.trace_id}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400 block mb-1">Timestamp</label>
              <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-lg">
                <Clock size={16} className="text-gray-400" />
                <span className="text-sm text-gray-900">
                  {formatDate(log.created_at)}
                </span>
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-400 block mb-1">IP Address</label>
              <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-lg">
                <Globe size={16} className="text-gray-400" />
                <span className="text-sm text-gray-900">{log.ip}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400 block mb-1">Actor</label>
              <div className="bg-gray-50 p-2 rounded-lg">
                <p className="text-sm text-gray-900 font-medium">{log.actor}</p>
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-400 block mb-1">Target User</label>
              <div className="bg-gray-50 p-2 rounded-lg">
                <p className="text-sm text-gray-900">{log.target || '-'}</p>
              </div>
            </div>
          </div>

          {/* Metadata */}
          <div>
            <label className="text-xs text-gray-400 block mb-2">Metadata</label>
            <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
              <pre className="text-xs text-gray-700 whitespace-pre-wrap font-mono overflow-x-auto">
                {JSON.stringify(log.metadata, null, 2)}
              </pre>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}