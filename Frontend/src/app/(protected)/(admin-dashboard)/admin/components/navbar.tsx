"use client"

import { signOut } from "firebase/auth"
import { auth } from "@/lib/firebase/client"
import { Menu, LogOut, User } from "lucide-react"

type Props = {
  onToggleSidebar: () => void
  userName?: string
  collapsed: boolean
}

export default function Navbar({ onToggleSidebar, userName, collapsed }: Props) {
  async function handleLogout() {
    await signOut(auth)
    window.location.replace("/")
  }

  return (
    <header 
      className="h-16 bg-white border-b border-gray-200 fixed top-0 z-10"
      style={{ 
        left: collapsed ? '5rem' : '16rem',
        right: 0,
        transition: 'left 300ms cubic-bezier(0.4, 0, 0.2, 1)'
      }}
    >
      <div className="h-full flex items-center justify-between px-8">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
          aria-label="Toggle sidebar"
        >
          <Menu size={20} className="text-gray-600" />
        </button>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
              <User size={16} className="text-gray-600" />
            </div>
            <span className="text-sm font-medium text-gray-700">{userName}</span>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all duration-200"
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  )
}