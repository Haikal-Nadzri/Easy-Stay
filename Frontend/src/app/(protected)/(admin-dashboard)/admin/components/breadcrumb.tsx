"use client"

import { usePathname } from "next/navigation"
import Link from "next/link"
import { Home, ChevronRight } from "lucide-react"

const routeConfig = {
  "admin": { name: "Dashboard", parent: null },
  "user": { name: "Users", parent: "admin" },
  "bookings": { name: "Bookings", parent: "admin" },
  "homestay": { name: "Homestays", parent: "admin" },
  "financial": { name: "Financial", parent: "admin" },
  "security": { name: "Security", parent: "admin" },
  "monthly-revenue": { name: "Monthly Revenue", parent: "financial" },
  "yearly-revenue": { name: "Yearly Revenue", parent: "financial" },
}

export default function Breadcrumb() {
  const pathname = usePathname()
  const segments = pathname.split("/").filter(Boolean)

  if (segments.length === 0) return null

  // Build breadcrumb items with proper names
  const breadcrumbs = segments.map((seg, index) => {
    const path = "/" + segments.slice(0, index + 1).join("/")
    const config = routeConfig[seg as keyof typeof routeConfig]
    const name = config?.name || seg.charAt(0).toUpperCase() + seg.slice(1)
    
    return {
      path,
      name,
      isLast: index === segments.length - 1
    }
  })

  return (
    <nav className="flex items-center gap-2 text-sm">
      <Link 
        href="/admin" 
        className="flex items-center text-gray-500 hover:text-gray-900 transition-colors"
      >
        <Home size={16} />
      </Link>
      
      {breadcrumbs.map((item, index) => (
        <div key={item.path} className="flex items-center gap-2">
          <ChevronRight size={14} className="text-gray-400" />
          
          {!item.isLast ? (
            <Link 
              href={item.path}
              className="text-gray-500 hover:text-gray-900 transition-colors"
            >
              {item.name}
            </Link>
          ) : (
            <span className="text-gray-900 font-medium">
              {item.name}
            </span>
          )}
        </div>
      ))}
    </nav>
  )
}
