"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/modules/auth/authProvider"
import { Loader2 } from "lucide-react"

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredPermission?: string
  redirectTo?: string
  fallbackUrl?: string // For role-based redirects (e.g., admin to /, user to /admin)
}

export default function ProtectedRoute({ 
  children, 
  requiredPermission,
  redirectTo = "/signin",
  fallbackUrl
}: ProtectedRouteProps) {
  const { firebaseUser, profile, loading, hasPermission } = useAuth()
  const router = useRouter()
  const [isAuthorized, setIsAuthorized] = useState(false)

  useEffect(() => {
    // Wait for auth to load
    if (loading) return

    // Check if user is logged in
    if (!firebaseUser || !profile) {
      router.replace(redirectTo)
      return
    }

    // Check permission if required
    if (requiredPermission && !hasPermission(requiredPermission)) {
      // If user doesn't have permission, redirect to appropriate page
      if (fallbackUrl) {
        router.replace(fallbackUrl)
      } else if (hasPermission("user.manage")) {
        // If user is admin but trying to access user page, go to admin
        router.replace("/admin")
      } else {
        // Normal user trying to access admin page, go to home
        router.replace("/")
      }
      return
    }

    // User is authorized
    setIsAuthorized(true)
  }, [firebaseUser, profile, loading, hasPermission, requiredPermission, redirectTo, fallbackUrl, router])

  // Show loading state
  if (loading || !isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 size={32} className="animate-spin text-gray-400 mx-auto mb-4" />
          <p className="text-sm text-gray-500">
            {loading ? "Loading..." : "Checking permissions..."}
          </p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}