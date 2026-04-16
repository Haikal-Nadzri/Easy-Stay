"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  Home, 
  DollarSign, 
  Shield
} from "lucide-react"
import Image from "next/image"

type Props = {
  collapsed: boolean
}

const links = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/user", label: "Users", icon: Users },
  { href: "/admin/bookings", label: "Bookings", icon: Calendar },
  { href: "/admin/properties", label: "Properties", icon: Home },
  { href: "/admin/financial", label: "Financial", icon: DollarSign },
  { href: "/admin/security", label: "Security", icon: Shield },
]

export default function Sidebar({ collapsed }: Props) {
  const pathname = usePathname()

  return (
    <aside 
      className="fixed left-0 top-0 h-full bg-white border-r border-gray-200 z-20"
      style={{ 
        width: collapsed ? '5rem' : '16rem',
        transition: 'width 300ms cubic-bezier(0.4, 0, 0.2, 1)'
      }}
    >
      {/* Logo Section - Perfectly centered */}
      <div 
        className="h-16 flex items-center justify-center border-b border-gray-200 px-4"
      >
        
        <div className="relative w-full h-8 flex items-center justify-center">
          <Link href="/" className="flex items-center justify-center">
            <Image
              src="/images/ilham-penarek-logo.svg"
              alt="Easy Stay"
              width={collapsed ? 60 : 90}
              height={32}
              className="object-contain"
              priority
              style={{
                maxWidth: "100%",
                height: "auto",
                transition: "width 300ms cubic-bezier(0.4, 0, 0.2, 1)",
              }}
            />
          </Link>
        </div>

      </div>

      <nav className="p-4 space-y-1">
        {links.map(link => {
          const Icon = link.icon
          const active = pathname === link.href || 
            (link.href !== "/admin" && pathname.startsWith(link.href))

          return (
            <Link
              key={link.href}
              href={link.href}
              className={`
                flex items-center gap-3 rounded-lg px-3 py-2.5
                transition-all duration-200
                ${active 
                  ? "bg-gray-900 text-white" 
                  : "text-gray-600 hover:bg-gray-100"
                }
              `}
              style={{
                justifyContent: collapsed ? 'center' : 'flex-start',
              }}
              title={collapsed ? link.label : undefined}
            >
              <Icon size={20} strokeWidth={1.5} className="flex-shrink-0" />
              
              <span 
                className="text-sm font-medium whitespace-nowrap overflow-hidden"
                style={{
                  width: collapsed ? '0' : 'auto',
                  opacity: collapsed ? 0 : 1,
                  transition: 'width 200ms ease-in-out, opacity 200ms ease-in-out'
                }}
              >
                {link.label}
              </span>
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}