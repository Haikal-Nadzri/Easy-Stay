"use client"

import { useEffect, useState, useRef } from "react"
import { useAuth } from "@/modules/auth/authProvider"
import { 
  Users, 
  Search, 
  MoreVertical, 
  Shield, 
  AlertCircle, 
  CheckCircle, 
  XCircle,
  Star,
  Trash2,
  Loader2,
  UserX,
  UserCheck,
  ChevronLeft,
  ChevronRight,
  Key,
  X,
  RefreshCw
} from "lucide-react"
import Portal from "../components/portal"
import { EmailAuthProvider, reauthenticateWithCredential } from "firebase/auth"
import { useNotification } from "@/modules/ui/notificationProvider"

type AdminUser = {
  user_id: string
  email: string
  full_name: string
  is_suspended: boolean
  roles: string[]
}

type StatusFilter = "all" | "active" | "suspended"
type RoleFilter = "all" | "admin" | "user"

type Filters = {
  status: StatusFilter
  role: RoleFilter
}

function ConfirmationModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message, 
  confirmText = "Confirm", 
  cancelText = "Cancel",
  type = "danger" 
}: { 
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  type?: "danger" | "warning" | "info"
}) {
  if (!isOpen) return null

  const colors = {
    danger: {
      bg: "bg-red-50",
      text: "text-red-600",
      button: "bg-red-600 hover:bg-red-700",
      icon: "text-red-600"
    },
    warning: {
      bg: "bg-orange-50",
      text: "text-orange-600",
      button: "bg-orange-600 hover:bg-orange-700",
      icon: "text-orange-600"
    },
    info: {
      bg: "bg-blue-50",
      text: "text-blue-600",
      button: "bg-blue-600 hover:bg-blue-700",
      icon: "text-blue-600"
    }
  }

  const colorScheme = colors[type]

  return (
    <Portal>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <div 
          className="absolute inset-0 bg-black/20 backdrop-blur-sm"
          onClick={onClose}
        />
        
        {/* Modal */}
        <div className="relative bg-white rounded-xl shadow-xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={18} className="text-gray-400" />
          </button>

          <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
          <p className="text-sm text-gray-500 mb-6">{message}</p>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              {cancelText}
            </button>
            <button
              onClick={() => {
                onConfirm()
                onClose()
              }}
              className={`flex-1 px-4 py-2 text-sm font-medium text-white ${colorScheme.button} rounded-lg transition-colors`}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </Portal>
  )
}

function PasswordAuthModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  userEmail,
  action
}: { 
  isOpen: boolean
  onClose: () => void
  onConfirm: (password: string) => void
  userEmail: string
  action: string
}) {
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)
    
    try {
      await onConfirm(password)
      setPassword("")
      onClose()
    } catch (err) {
      setError("Authentication failed")
    } finally {
      setIsLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <Portal>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <div 
          className="absolute inset-0 bg-black/20 backdrop-blur-sm"
          onClick={onClose}
        />
        
        {/* Modal */}
        <div className="relative bg-white rounded-xl shadow-xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={18} className="text-gray-400" />
          </button>

          <div className="w-12 h-12 rounded-full bg-purple-50 flex items-center justify-center mb-4">
            <Key size={24} className="text-purple-600" />
          </div>

          <h3 className="text-lg font-semibold text-gray-900 mb-2">Authentication Required</h3>
          <p className="text-sm text-gray-500 mb-4">
            Please enter your password to {action} for <span className="font-medium text-gray-700">{userEmail}</span>
          </p>

          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <input
                ref={inputRef}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="h-11 w-full rounded-md border border-black/15 bg-black/5 px-4 text-sm text-black/80 outline-none focus:border-black/25 focus:ring-2 focus:ring-black/10"
                disabled={isLoading}
              />
              {error && (
                <p className="mt-2 text-xs text-red-600">{error}</p>
              )}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50"
                disabled={isLoading}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 px-4 py-2 text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    Verifying...
                  </>
                ) : (
                  'Confirm'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Portal>
  )
}

export default function AdminUsersPage() {
  const { firebaseUser, profile } = useAuth()
  const { notify } = useNotification()
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filters, setFilters] = useState<Filters>({
    status: "all",
    role: "all"
  })
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)
  const buttonRefs = useRef<{ [key: string]: HTMLButtonElement | null }>({})
  
  // Modal states
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; userId: string | null }>({
    isOpen: false,
    userId: null
  })
  const [passwordModal, setPasswordModal] = useState<{ 
    isOpen: boolean; 
    userId: string | null;
    userEmail: string;
    action: string;
  }>({
    isOpen: false,
    userId: null,
    userEmail: '',
    action: ''
  })
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(5)

  async function fetchUsers(showRefreshAnimation = false) {
    try {
      if (showRefreshAnimation) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }
      setError(null)
      
      if (!firebaseUser) {
        throw new Error("No authenticated user")
      }
      
      const token = await firebaseUser.getIdToken(true)
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_AUTH_SERVICE_URL}/api/v1/auth/admin/users`,
        {
          headers: { 
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
        }
      )
      
      if (!res.ok) {
        if (res.status === 403) {
          throw new Error("You don't have permission to view users")
        }
        const errorData = await res.json().catch(() => ({}))
        throw new Error(errorData.detail || "Failed to fetch users")
      }
      
      const data = await res.json()
      // Handle both array response and paginated response
      const usersData = Array.isArray(data) ? data : data.results || []
      setUsers(usersData)
      setCurrentPage(1)
    } catch (err: any) {
      setError(err.message || "Unable to load users.")
      notify(err.message || "Unable to load users.", "error")
      console.error("Fetch users error:", err)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    if (firebaseUser) {
      fetchUsers()
    }
  }, [firebaseUser])

  // Apply filters
  const filteredByStatus = users.filter(user => {
    if (filters.status === "active") return !user.is_suspended
    if (filters.status === "suspended") return user.is_suspended
    return true
  })

  const filteredByRole = filteredByStatus.filter(user => {
    if (filters.role === "admin") return user.roles?.some(r => r.toLowerCase() === "admin")
    if (filters.role === "user") return !user.roles?.some(r => r.toLowerCase() === "admin")
    return true
  })

  const term = searchTerm.trim().toLowerCase()
  
  const filteredUsers = filteredByRole.filter(user => {
    if (!term) return true

    return (
      user.full_name?.toLowerCase().includes(term) ||
      user.email?.toLowerCase().includes(term)
    )
  })

  // Statistics
  const totalUsers = users.length
  const activeUsers = users.filter(u => !u.is_suspended).length
  const suspendedUsers = users.filter(u => u.is_suspended).length

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage)
  const indexOfLastItem = currentPage * itemsPerPage
  const indexOfFirstItem = indexOfLastItem - itemsPerPage
  const currentUsers = filteredUsers.slice(indexOfFirstItem, indexOfLastItem)

  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, filters])

  const handleFilterChange = (newFilters: Partial<Filters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }))
  }

  const clearFilters = () => {
    setFilters({
      status: "all",
      role: "all"
    })
    setSearchTerm("")
  }

  const isFiltersApplied = filters.status !== "all" || filters.role !== "all" || searchTerm !== ""

  async function toggleSuspend(userId: string) {
    try {
      setActionLoading(userId)
      setOpenDropdown(null)

      if (!firebaseUser) throw new Error("Not authenticated")

      const token = await firebaseUser.getIdToken(true)
      const user = users.find(u => u.user_id === userId)

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_AUTH_SERVICE_URL}/api/v1/auth/admin/users/${userId}/toggle-suspend`,
        {
          method: "PATCH",
          headers: { 
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
        }
      )

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}))
        throw new Error(errorData.detail || "Failed to update suspension")
      }

      await fetchUsers()
      notify(
        user ? `${user.email} has been ${user.is_suspended ? 'unsuspended' : 'suspended'}` : "User status updated",
        "success"
      )
    } catch (err: any) {
      notify(err.message || "Failed to update suspension status.", "error")
      console.error("Toggle suspend error:", err)
    } finally {
      setActionLoading(null)
    }
  }

  async function toggleAdmin(userId: string) {
    try {
      setActionLoading(userId)
      setOpenDropdown(null)

      if (!firebaseUser) throw new Error("Not authenticated")

      const token = await firebaseUser.getIdToken(true)
      const user = users.find(u => u.user_id === userId)

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_AUTH_SERVICE_URL}/api/v1/auth/admin/users/${userId}/toggle-admin`,
        {
          method: "PATCH",
          headers: { 
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
        }
      )

      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        if (res.status === 401 && data.detail?.toLowerCase().includes("re-authenticate")) {
          if (user) {
            setPasswordModal({
              isOpen: true,
              userId,
              userEmail: user.email,
              action: user.roles?.includes("Admin") ? "remove admin privileges" : "promote to admin"
            })
          }
          return
        }
        throw new Error(data.detail || "Failed to update role")
      }

      await fetchUsers()
      notify(
        user ? `${user.email} is now ${user.roles?.includes("Admin") ? 'no longer an admin' : 'an admin'}` : "User role updated",
        "success"
      )
    } catch (err: any) {
      notify(err.message || "Failed to update role.", "error")
      console.error("Toggle admin error:", err)
    } finally {
      setActionLoading(null)
    }
  }

  async function deleteUser(userId: string) {
    try {
      setActionLoading(userId)
      setOpenDropdown(null)

      if (!firebaseUser) throw new Error("Not authenticated")

      const token = await firebaseUser.getIdToken(true)
      const user = users.find(u => u.user_id === userId)
      const userEmail = user?.email

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_AUTH_SERVICE_URL}/api/v1/auth/admin/users/${userId}/delete`,
        {
          method: "DELETE",
          headers: { 
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
        }
      )

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}))
        throw new Error(errorData.detail || "Failed to delete user")
      }

      await fetchUsers()
      notify(`${userEmail || 'User'} has been deleted`, "success")
    } catch (err: any) {
      notify(err.message || "Failed to delete user.", "error")
      console.error("Delete user error:", err)
    } finally {
      setActionLoading(null)
    }
  }

  const handleDeleteClick = (userId: string) => {
    setDeleteModal({ isOpen: true, userId })
  }

  const handleDeleteConfirm = async () => {
    if (deleteModal.userId) {
      await deleteUser(deleteModal.userId)
    }
  }

  const handlePromoteClick = (userId: string, userEmail: string, isAdmin: boolean) => {
    // Check if user has email/password provider
    const hasEmailProvider = firebaseUser?.providerData?.some(
      provider => provider.providerId === "password"
    )

    if (!hasEmailProvider) {
      notify("You need to have email/password authentication to perform this action. Try logging in with email and password first.", "error")
      return
    }

    setPasswordModal({
      isOpen: true,
      userId,
      userEmail,
      action: isAdmin ? "remove admin privileges" : "promote to admin"
    })
  }

  const handlePasswordConfirm = async (password: string) => {
    if (!firebaseUser || !firebaseUser.email) {
      notify("No authenticated user found", "error")
      return
    }

    try {
      const credential = EmailAuthProvider.credential(
        firebaseUser.email,
        password
      )

      await reauthenticateWithCredential(firebaseUser, credential)
      
      // Close modal first
      setPasswordModal({ isOpen: false, userId: null, userEmail: '', action: '' })
      
      // Then perform the admin toggle
      if (passwordModal.userId) {
        await toggleAdmin(passwordModal.userId)
      }
    } catch (error: any) {
      console.error("Reauthentication error:", error)
      if (error.code === 'auth/wrong-password') {
        notify("Incorrect password", "error")
      } else if (error.code === 'auth/too-many-requests') {
        notify("Too many failed attempts. Please try again later.", "error")
      } else if (error.code === 'auth/user-mismatch') {
        notify("User mismatch. Please log in again.", "error")
      } else {
        notify("Authentication failed: " + (error.message || "Invalid password"), "error")
      }
      throw error // Re-throw to trigger error state in modal
    }
  }
    
  const isAdmin = (user: AdminUser) => {
    return user.roles?.some(r => r.toLowerCase() === "admin") || false
  }

  const getPageNumbers = () => {
    const delta = 2
    const range: number[] = []
    const rangeWithDots: (number | string)[] = []
    let l: number | undefined

    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= currentPage - delta && i <= currentPage + delta)) {
        range.push(i)
      }
    }

    range.forEach((i) => {
      if (l) {
        if (i - l === 2) {
          rangeWithDots.push(l + 1)
        } else if (i - l !== 1) {
          rangeWithDots.push('...')
        }
      }
      rangeWithDots.push(i)
      l = i
    })

    return rangeWithDots
  }

  // Status options for dropdown
  const statusOptions = [
    { value: "all", label: "All Status" },
    { value: "active", label: "Active" },
    { value: "suspended", label: "Suspended" }
  ]

  // Role options for dropdown
  const roleOptions = [
    { value: "all", label: "All Roles" },
    { value: "admin", label: "Admin" },
    { value: "user", label: "Guest" }
  ]

  // If no firebase user, show loading or redirect
  if (!firebaseUser) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 size={32} className="animate-spin text-gray-400 mx-auto mb-4" />
          <p className="text-sm text-gray-500">Authenticating...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[650px]">
      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, userId: null })}
        onConfirm={handleDeleteConfirm}
        title="Delete User"
        message="Are you sure you want to delete this user? This action cannot be undone and all user data will be permanently removed."
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />

      {/* Password Authentication Modal */}
      <PasswordAuthModal
        isOpen={passwordModal.isOpen}
        onClose={() => setPasswordModal({ isOpen: false, userId: null, userEmail: '', action: '' })}
        onConfirm={handlePasswordConfirm}
        userEmail={passwordModal.userEmail}
        action={passwordModal.action}
      />

      {/* Header Section */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl shadow-sm">
            <Users size={24} className="text-gray-700" />
          </div>
          <h1 className="text-2xl font-semibold text-gray-900">User Management</h1>
        </div>
        <p className="text-sm text-gray-500 ml-14">
          Manage all registered users of Easy Stay
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {/* Total Users Card */}
        <div className="bg-white rounded-xl border border-black/10 p-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium">Total Users</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{totalUsers}</p>
            </div>
          </div>
        </div>

        {/* Active Users Card */}
        <div className="bg-white rounded-xl border border-black/10 p-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium">Active Users</p>
              <p className="text-2xl font-bold text-green-600 mt-1">{activeUsers}</p>
            </div>
          </div>
        </div>

        {/* Suspended Users Card */}
        <div className="bg-white rounded-xl border border-black/10 p-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium">Suspended Users</p>
              <p className="text-2xl font-bold text-orange-600 mt-1">{suspendedUsers}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">

        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search users by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-11 w-full pl-10 pr-4 bg-white border border-gray-200 rounded-lg text-sm outline-none focus:border-purple-300 focus:ring-2 focus:ring-purple-100 transition-all placeholder:text-gray-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">

          <button
            onClick={() => fetchUsers(true)}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 text-sm 
                       font-medium text-gray-700 bg-white border border-black/15 
                       rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 
                       disabled:cursor-not-allowed shadow-sm"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>

          <select
            value={filters.status}
            onChange={(e) => handleFilterChange({ status: e.target.value as StatusFilter })}
            className="h-10 px-3 rounded-lg border border-gray-200 bg-white text-sm text-gray-700 outline-none focus:border-purple-300 focus:ring-2 focus:ring-purple-100 min-w-[160px]"
          >
            {statusOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <select
            value={filters.role}
            onChange={(e) => handleFilterChange({ role: e.target.value as RoleFilter })}
            className="h-10 px-3 rounded-lg border border-gray-200 bg-white text-sm text-gray-700 outline-none focus:border-purple-300 focus:ring-2 focus:ring-purple-100 min-w-[160px]"
          >
            {roleOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          {isFiltersApplied && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1 px-3 py-2 text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X size={16} />
              <span>Clear</span>
            </button>
          )}
        </div>


      </div>

      {/* Main Content */}
      <div className="bg-white rounded-xl border border-black/10 shadow-md">
        {loading && (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-3">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-gray-200 border-t-gray-900"></div>
              <p className="text-sm text-gray-500">Loading users...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-3 text-center max-w-sm">
              <div className="p-3 bg-red-50 rounded-full">
                <AlertCircle size={24} className="text-red-500" />
              </div>
              <p className="text-sm text-red-600">{error}</p>
              <button 
                onClick={() => fetchUsers()}
                className="mt-2 px-4 py-2 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors shadow-sm"
              >
                Try Again
              </button>
            </div>
          </div>
        )}

        {!loading && !error && (
          <>
            {filteredUsers.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20">
                <div className="p-4 bg-gray-50 rounded-full mb-4">
                  <Users size={32} className="text-gray-300" />
                </div>
                <p className="text-sm text-gray-500 mb-2">No users found</p>
                {isFiltersApplied && (
                  <button 
                    onClick={clearFilters}
                    className="text-sm text-gray-600 hover:text-gray-900 underline underline-offset-2"
                  >
                    Clear all filters
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Table */}
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-black/10 bg-gray-50/50">
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Roles</th>
                        <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/5">
                      {currentUsers.map((user) => {
                        const userIsAdmin = isAdmin(user)
                        const isCurrentUser = user.user_id === profile?.user_id
                        
                        return (
                          <tr 
                            key={user.user_id} 
                            className={`group transition-colors ${
                              isCurrentUser 
                                ? 'bg-blue-50/30 hover:bg-blue-50/50' 
                                : 'hover:bg-gray-50/50'
                            }`}
                          >
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className={`w-9 h-9 rounded-full flex items-center justify-center shadow-sm ${
                                  isCurrentUser
                                    ? 'bg-blue-100'
                                    : 'bg-gradient-to-br from-gray-100 to-gray-200'
                                }`}>
                                  <span className={`text-sm font-medium ${
                                    isCurrentUser ? 'text-blue-700' : 'text-gray-600'
                                  }`}>
                                    {user.full_name?.charAt(0) || 'U'}
                                  </span>
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className={`text-sm font-medium block ${
                                      isCurrentUser ? 'text-blue-700' : 'text-gray-900'
                                    }`}>
                                      {user.full_name || 'No name'}
                                    </span>
                                    {isCurrentUser && (
                                      <span className="text-xs font-medium text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">
                                        You
                                      </span>
                                    )}
                                  </div>
                                  {user.user_id === profile?.user_id && (
                                    <span className="text-xs text-blue-500">(Current User)</span>
                                  )}
                                </div>
                              </div>
                            </td>
                            
                            <td className="px-6 py-4">
                              <span className={`text-sm ${isCurrentUser ? 'text-blue-700' : 'text-gray-600'}`}>
                                {user.email}
                              </span>
                            </td>

                            <td className="px-6 py-4">
                              {user.is_suspended ? (
                                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-red-50 rounded-full">
                                  <XCircle size={12} className="text-red-500" />
                                  <span className="text-xs font-medium text-red-600">Suspended</span>
                                </div>
                              ) : (
                                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-green-50 rounded-full">
                                  <CheckCircle size={12} className="text-green-500" />
                                  <span className="text-xs font-medium text-green-600">Active</span>
                                </div>
                              )}
                            </td>

                            <td className="px-6 py-4">
                              <div className="flex flex-wrap gap-1.5">
                                {user.roles && user.roles.length > 0 ? (
                                  user.roles.map(role => (
                                    <span 
                                      key={role}
                                      className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 rounded-md text-xs font-medium"
                                    >
                                      <Shield size={10} className="text-gray-500" />
                                      {role}
                                    </span>
                                  ))
                                ) : (
                                  <span className="text-xs text-gray-400">No roles</span>
                                )}
                              </div>
                            </td>

                            <td className="px-6 py-4 text-right relative">
                              {actionLoading === user.user_id ? (
                                <div className="flex justify-end">
                                  <Loader2 size={18} className="text-gray-400 animate-spin" />
                                </div>
                              ) : (
                                <div className="relative">
                                  <button 
                                    ref={el => { buttonRefs.current[user.user_id] = el }}
                                    onClick={() => setOpenDropdown(openDropdown === user.user_id ? null : user.user_id)}
                                    className={`p-2 rounded-lg transition-colors ${
                                      user.user_id === profile?.user_id
                                        ? 'opacity-50 cursor-not-allowed hover:bg-transparent'
                                        : 'hover:bg-gray-100 group-hover:bg-gray-100 cursor-pointer'
                                    }`}
                                    disabled={user.user_id === profile?.user_id}
                                    title={user.user_id === profile?.user_id ? "You cannot perform actions on your own account" : ""}
                                  >
                                    <MoreVertical size={16} className="text-gray-400" />
                                  </button>
                                  
                                  {openDropdown === user.user_id && !(user.user_id === profile?.user_id) && (
                                    <Portal>
                                      <div 
                                        className="fixed inset-0 z-40"
                                        onClick={() => setOpenDropdown(null)}
                                      />
                                      
                                      <div 
                                        className="fixed z-50"
                                        style={{
                                          top: (buttonRefs.current[user.user_id]?.getBoundingClientRect().bottom || 0) + 4,
                                          right: window.innerWidth - (buttonRefs.current[user.user_id]?.getBoundingClientRect().right || 0),
                                        }}
                                      >
                                        <div className="w-56 bg-white rounded-xl border border-black/10 shadow-lg py-1.5 animate-in fade-in slide-in-from-top-2 duration-200">
                                          <button
                                            onClick={() => toggleSuspend(user.user_id)}
                                            className="w-full px-4 py-2.5 text-left text-sm hover:bg-gray-50 flex items-center gap-3 group"
                                          >
                                            <div className={`p-1 rounded-md ${user.is_suspended ? 'bg-green-50' : 'bg-orange-50'} group-hover:scale-110 transition-transform`}>
                                              {user.is_suspended ? (
                                                <UserCheck size={14} className="text-green-600" />
                                              ) : (
                                                <UserX size={14} className="text-orange-600" />
                                              )}
                                            </div>
                                            <span className="flex-1 text-gray-700">
                                              {user.is_suspended ? "Unsuspend User" : "Suspend User"}
                                            </span>
                                          </button>
                                          
                                          <button
                                            onClick={() => handlePromoteClick(user.user_id, user.email, userIsAdmin)}
                                            className="w-full px-4 py-2.5 text-left text-sm hover:bg-gray-50 flex items-center gap-3 group"
                                          >
                                            <div className={`p-1 rounded-md ${userIsAdmin ? 'bg-purple-50' : 'bg-blue-50'} group-hover:scale-110 transition-transform`}>
                                              <Star size={14} className={userIsAdmin ? "text-purple-600" : "text-blue-600"} />
                                            </div>
                                            <span className="flex-1 text-gray-700">
                                              {userIsAdmin ? "Remove Admin" : "Promote to Admin"}
                                            </span>
                                          </button>
                                          
                                          <div className="border-t border-black/5 my-1.5"></div>
                                          
                                          <button
                                            onClick={() => handleDeleteClick(user.user_id)}
                                            className="w-full px-4 py-2.5 text-left text-sm hover:bg-red-50 flex items-center gap-3 group"
                                          >
                                            <div className="p-1 rounded-md bg-red-50 group-hover:bg-red-100 group-hover:scale-110 transition-transform">
                                              <Trash2 size={14} className="text-red-500" />
                                            </div>
                                            <span className="flex-1 text-red-600 font-medium">Delete User</span>
                                          </button>
                                        </div>
                                      </div>
                                    </Portal>
                                  )}
                                </div>
                              )}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="px-6 py-4 border-t border-black/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="text-sm text-gray-500 order-2 sm:order-1">
                      Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredUsers.length)} of {filteredUsers.length} users
                    </div>
                    
                    <div className="flex items-center gap-2 order-1 sm:order-2">
                      <button
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <ChevronLeft size={18} className="text-gray-600" />
                      </button>
                      
                      <div className="flex items-center gap-1">
                        {getPageNumbers().map((page, index) => (
                          page === '...' ? (
                            <span key={`dots-${index}`} className="w-8 h-8 flex items-center justify-center text-sm text-gray-400">
                              ...
                            </span>
                          ) : (
                            <button
                              key={page}
                              onClick={() => setCurrentPage(page as number)}
                              className={`w-8 h-8 text-sm rounded-lg transition-colors ${
                                currentPage === page
                                  ? 'bg-gray-900 text-white'
                                  : 'hover:bg-gray-100 text-gray-600'
                              }`}
                            >
                              {page}
                            </button>
                          )
                        ))}
                      </div>
                      
                      <button
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <ChevronRight size={18} className="text-gray-600" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}