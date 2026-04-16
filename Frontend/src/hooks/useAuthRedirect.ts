// hooks/useAuthRedirect.ts
import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/modules/auth/authProvider"

export function useAuthRedirect() {
  const { profile, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    // Don't do anything while still loading
    if (loading) return

    // If user is logged in, redirect to appropriate page
    if (profile) {
      router.replace("/")
    }
    
  }, [profile, loading, router])

  return { isRedirecting: loading }
}