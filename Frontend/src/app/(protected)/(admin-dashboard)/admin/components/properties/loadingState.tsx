"use client"

import { Loader2 } from "lucide-react"

type LoadingStateProps = {
  message?: string
}

export default function LoadingState({ message = "Loading..." }: LoadingStateProps) {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="flex flex-col items-center gap-3">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-gray-200 border-t-gray-900"></div>
        <p className="text-sm text-gray-500">{message}</p>
      </div>
    </div>
  )
}