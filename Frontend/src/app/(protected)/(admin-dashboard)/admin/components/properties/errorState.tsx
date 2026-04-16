"use client"

import { AlertCircle } from "lucide-react"

type ErrorStateProps = {
  error: string
  onRetry: () => void
}

export default function ErrorState({ error, onRetry }: ErrorStateProps) {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="flex flex-col items-center gap-3 text-center max-w-sm">
        <div className="p-3 bg-red-50 rounded-full">
          <AlertCircle size={24} className="text-red-500" />
        </div>
        <p className="text-sm text-red-600">{error}</p>
        <button 
          onClick={onRetry}
          className="mt-2 px-4 py-2 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors shadow-sm"
        >
          Try Again
        </button>
      </div>
    </div>
  )
}