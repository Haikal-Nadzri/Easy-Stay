"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/modules/auth/authProvider"
import { useRouter } from "next/navigation"
import Sidebar from "./admin/components/sidebar"
import Navbar from "./admin/components/navbar"
import Breadcrumb from "./admin/components/breadcrumb"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { profile, hasPermission, loading } = useAuth()
  const router = useRouter()
  const [collapsed, setCollapsed] = useState(false)
  const [isAuthorized, setIsAuthorized] = useState(false)

  useEffect(() => {
    if (loading) return

    // Check if user is logged in
    if (!profile) {
      router.replace("/signin")
      return
    }

    // Check if user has admin permission
    if (!hasPermission("user.manage")) {
      router.replace("/")
      return
    }

    setIsAuthorized(true)
  }, [profile, hasPermission, loading, router])

  // Show loading state while checking auth
  if (loading || !isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-gray-300 border-t-gray-900"></div>
          <p className="text-sm text-gray-500">
            {loading ? "Loading..." : "Checking permissions..."}
          </p>
        </div>
      </div>
    )
  }

  // Only render the layout if authorized
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar collapsed={collapsed} />
      
      <div 
        className="flex-1 flex flex-col transition-all duration-300 ease-in-out"
        style={{ 
          marginLeft: collapsed ? '5rem' : '16rem',
          transition: 'margin-left 300ms cubic-bezier(0.4, 0, 0.2, 1)'
        }}
      >
        <Navbar
          onToggleSidebar={() => setCollapsed(!collapsed)}
          userName={profile?.full_name || profile?.email || "User"}
          collapsed={collapsed}
        />
        
        <main className="flex-1 p-8 mt-16">
          <Breadcrumb />
          <div className="mt-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}