"use client"

import { Loader2 } from "lucide-react"

interface LogLoadingStateProps {
  message?: string
}

export function LogLoadingState({ message = "Loading logs..." }: LogLoadingStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <Loader2 size={36} className="animate-spin text-purple-600 mb-4" />
      <p className="text-sm text-gray-500">{message}</p>
    </div>
  )
}