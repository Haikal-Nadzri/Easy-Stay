// components/UserMenu.tsx
"use client"

import Link from "next/link"
import { 
  signOut, 
  deleteUser, 
  EmailAuthProvider, 
  reauthenticateWithCredential,
  GoogleAuthProvider,
  FacebookAuthProvider,
  reauthenticateWithPopup
} from "firebase/auth"
import { auth } from "@/lib/firebase/client"
import { useRouter } from "next/navigation"
import { useAuth } from "@/modules/auth/authProvider"
import { useNotification } from "@/modules/ui/notificationProvider"
import { useMemo, useState } from "react"
import { 
  User, 
  Calendar, 
  Shield, 
  LogOut, 
  History,
  Settings,
  ChevronDown,
  Trash2,
  AlertTriangle,
  X,
  Loader2,
  Clock
} from "lucide-react"
import Portal from "./portal"

function initialsFromName(name: string) {
  const cleaned = name.trim()
  if (!cleaned) return "U"
  const parts = cleaned.split(/\s+/).slice(0, 2)
  return parts.map(p => p[0]?.toUpperCase()).join("") || "U"
}

// Re-authentication Modal (for when recent auth is required)
function ReauthModal({ 
  isOpen, 
  onClose,
  onReauthSuccess,
  userEmail 
}: { 
  isOpen: boolean
  onClose: () => void
  onReauthSuccess: () => void
  userEmail: string
}) {
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const { notify } = useNotification()

  const handleReauth = async () => {
    if (!password) {
      notify("Please enter your password", "error")
      return
    }

    setLoading(true)
    try {
      const user = auth.currentUser
      if (!user) throw new Error("No user logged in")

      const credential = EmailAuthProvider.credential(user.email!, password)
      await reauthenticateWithCredential(user, credential)
      
      notify("Authentication successful", "success")
      onReauthSuccess()
      onClose()
      setPassword("")
      
    } catch (error: any) {
      console.error('Reauth error:', error)
      if (error.code === 'auth/wrong-password') {
        notify("Incorrect password", "error")
      } else {
        notify("Authentication failed", "error")
      }
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <Portal>
      <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
        
        <div className="relative bg-white rounded-xl shadow-xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={18} className="text-gray-400" />
          </button>

          <div className="w-16 h-16 rounded-full bg-amber-50 flex items-center justify-center mx-auto mb-4">
            <Clock size={32} className="text-amber-500" />
          </div>

          <h3 className="text-xl font-canela text-center mb-2">Authentication Required</h3>
          
          <p className="text-sm text-gray-600 text-center mb-6">
            For security, please sign in again to continue deleting your account.
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Email</label>
              <p className="text-sm bg-gray-50 px-4 py-2.5 rounded-md border border-gray-200">
                {userEmail}
              </p>
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="h-11 w-full rounded-md border border-gray-300 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400"
                disabled={loading}
              />
            </div>

            <div className="p-3 bg-amber-50 rounded-md border border-amber-200">
              <p className="text-xs text-amber-700 flex items-start gap-2">
                <Clock size={14} className="shrink-0 mt-0.5" />
                <span>
                  This is required because you haven't signed in recently. 
                  Your password will not be stored.
                </span>
              </p>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                onClick={handleReauth}
                disabled={loading || !password}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    Verifying...
                  </>
                ) : (
                  'Sign In Again'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Portal>
  )
}

// Delete Account Confirmation Modal
function DeleteAccountModal({ 
  isOpen, 
  onClose,
  onReauthRequired,
  userEmail 
}: { 
  isOpen: boolean
  onClose: () => void
  onReauthRequired: () => void
  userEmail: string
}) {
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [confirmText, setConfirmText] = useState("")
  const { notify } = useNotification()
  const router = useRouter()

  const user = auth.currentUser
  const providerId = user?.providerData[0]?.providerId

  const handleDeleteAccount = async () => {
    if (confirmText !== "DELETE") {
      notify("Please type DELETE to confirm", "error")
      return
    }

    setLoading(true)
    try {
      const user = auth.currentUser
      if (!user) throw new Error("No user logged in")

      // Get fresh token
      const token = await user.getIdToken(true)

      const providerId = user.providerData[0]?.providerId

      if (providerId === "password") {
        if (!password) {
          notify("Please enter your password", "error")
          return
        }

        const credential = EmailAuthProvider.credential(user.email!, password)
        await reauthenticateWithCredential(user, credential)

      } else if (providerId === "google.com") {
        const provider = new GoogleAuthProvider()
        await reauthenticateWithPopup(user, provider)

      } else if (providerId === "facebook.com") {
        const provider = new FacebookAuthProvider()
        await reauthenticateWithPopup(user, provider)
      }

      // Call backend to delete user data
      const backendRes = await fetch(
        `${process.env.NEXT_PUBLIC_AUTH_SERVICE_URL}/api/v1/auth/profile/delete`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      )

      // Handle 401 - Recent authentication required
      if (backendRes.status === 401) {
        const data = await backendRes.json()
        if (data.detail === "Recent authentication required. Please sign in again.") {
          // Close delete modal and open reauth modal
          onClose()
          onReauthRequired()
          return
        }
        throw new Error(data.detail || 'Authentication failed')
      }

      if (!backendRes.ok) {
        const errorData = await backendRes.json().catch(() => ({}))
        throw new Error(errorData.detail || 'Failed to delete user data')
      }

      // Delete from Firebase Auth
      await deleteUser(user)

      notify("Your account has been permanently deleted", "success")

      onClose()

      // Small delay to ensure notification shows
      await new Promise(resolve => setTimeout(resolve, 500))

      // Sign out from Firebase (though user is already deleted, this is safe)
      try {
        await signOut(auth)
      } catch (e) {
        console.warn("SignOut after delete failed (expected)", e)
      }

      // Clear any local storage
      localStorage.clear()
      sessionStorage.clear()

      window.location.href = '/'
      
    } catch (error: any) {
      if (error.code === "auth/user-token-expired") {
        return
      }

      if (error.code === 'auth/wrong-password') {
        notify("Incorrect password", "error")
      } else {
        notify(error.message || "Failed to delete account", "error")
      }
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <Portal>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        {/* Backdrop */}
        <div 
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        />
        
        {/* Modal */}
        <div className="relative bg-white rounded-xl shadow-xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200">
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute right-4 top-4 p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={18} className="text-gray-400" />
          </button>

          {/* Warning Icon */}
          <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
            <AlertTriangle size={32} className="text-red-500" />
          </div>

          <h3 className="text-2xl text-gray-900 font-canela text-center mb-2">Delete Account</h3>
          
          <p className="text-sm text-gray-600 text-center mb-6 font-dmSans">
            This action is <span className="font-semibold text-red-600">permanent</span>. 
            All your data will be deleted and cannot be recovered.
          </p>

          <div className="space-y-4 font-dmSans">
            {/* Email */}
            <div>
              <label className="block text-sm text-gray-600 mb-1">Email</label>
              <p className="text-sm text-gray-600 bg-gray-50 px-4 py-2.5 rounded-md border border-gray-200">
                {userEmail}
              </p>
            </div>

            {/* Password */}
            {auth.currentUser?.providerData[0]?.providerId === "password" ? (
              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  Confirm your password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-11 w-full rounded-md border border-gray-300 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-red-200 focus:border-red-400"
                  disabled={loading}
                />
              </div>
            ) : (
              <div className="p-3 bg-gray-50 rounded-md border border-gray-200 text-sm text-gray-600">
                You will be asked to re-authenticate with{" "}
                <strong>
                  {auth.currentUser?.providerData[0]?.providerId === "google.com"
                    ? "Google"
                    : "Facebook"}
                </strong>{" "}
                to confirm account deletion.
              </div>
            )}

            {/* Confirmation text */}
            <div>
              <label className="block text-sm text-gray-600 mb-1">
                Type <span className="font-mono font-bold">DELETE</span> to confirm
              </label>
              <input
                type="text"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder="DELETE"
                className="h-11 w-full rounded-md border border-gray-300 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-red-200 focus:border-red-400"
                disabled={loading}
              />
            </div>

            {/* Warning note */}
            <div className="p-3 bg-red-50 rounded-md border border-red-200">
              <p className="text-xs text-red-700 flex items-start gap-2">
                <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                <span>
                  This will permanently delete your account, profile data, booking history, 
                  and all associated information. This action cannot be undone.
                </span>
              </p>
            </div>

            {/* Buttons */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={
                  loading ||
                  confirmText !== "DELETE" ||
                  (auth.currentUser?.providerData[0]?.providerId === "password" && !password)
                }
                className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={14} />
                    Delete Account
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Portal>
  )
}

export default function UserMenu() {
  const router = useRouter()
  const { firebaseUser, profile, loading, hasPermission } = useAuth()
  const { notify } = useNotification()
  const [isOpen, setIsOpen] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showReauthModal, setShowReauthModal] = useState(false)
    const [imgError, setImgError] = useState(false)

  const displayName = useMemo(() => {
    return profile?.full_name || firebaseUser?.displayName || firebaseUser?.email || "User"
  }, [profile?.full_name, firebaseUser?.displayName, firebaseUser?.email])

  const avatarUrl = profile?.photo_url || firebaseUser?.photoURL || ""
  const initials = initialsFromName(displayName)

  async function handleLogout() {
    try {
      await signOut(auth)
    } catch (error) {
      console.error("Logout failed:", error)
      notify("Failed to sign out", "error")
    }
  }

  const handleReauthSuccess = () => {
    // After successful re-authentication, open delete modal again
    setShowDeleteModal(true)
  }

  // Loading state
  if (loading) {
    return (
      <div className="hidden md:flex flex-1 justify-end items-center">
        <div className="h-9 w-9 rounded-full bg-white/10 animate-pulse" />
      </div>
    )
  }

  // Guest view (not logged in)
  if (!firebaseUser || !profile) {
    return (
      <div className="hidden md:flex flex-1 justify-end items-center space-x-4 font-medium font-dmSans">
        <Link
          href="/signin"
          className="text-sm uppercase tracking-wider text-white hover:text-primary transition-colors"
        >
          Sign In
        </Link>

        <Link
          href="/signup"
          className="px-5 py-2 border border-[#e6c981] text-[#e6c981] text-sm
                     uppercase tracking-wider hover:bg-primary hover:text-black
                     transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
        >
          Sign Up
        </Link>
      </div>
    )
  }

  // Logged-in user view
  return (
    <>
      <div className="hidden md:flex flex-1 justify-end items-center relative ml-12 font-dmSans">
        <div className="relative">
          {/* Avatar Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="
              inline-flex items-center gap-3
              rounded-full border border-white/15 bg-white/5
              px-2 py-1.5
              text-white/85
              backdrop-blur-md
              transition-all duration-500
              hover:bg-white/10 hover:border-white/25
              focus:outline-none focus:ring-2 focus:ring-primary/50
            "
            aria-expanded={isOpen}
            aria-haspopup="true"
          >
            <div className="relative h-9 w-9 overflow-hidden rounded-full bg-white/10 border border-white/15">
              {avatarUrl && !imgError ? (
                <img 
                  src={avatarUrl} 
                  alt={displayName}
                  onError={() => setImgError(true)}   // 🔥 key fix
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-[#e6c981] bg-white/10">
                  {initialsFromName(displayName)}
                </div>
              )}
            </div>

            <span className="max-w-[160px] truncate text-md hidden lg:block">
              {displayName}
            </span>

            <ChevronDown 
              size={16} 
              className={`text-white/50 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
            />
          </button>

          {/* Dropdown */}
          {isOpen && (
            <>
              <div 
                className="fixed inset-0 z-40 md:hidden"
                onClick={() => setIsOpen(false)}
              />
              
              <div
                className="
                  absolute right-0 top-full pt-4 z-50
                  animate-in fade-in slide-in-from-top-2 duration-200
                "
              >
                <div className="relative">
                  {/* Bubble Tip */}
                  <div
                    className="
                      absolute -top-2 right-8
                      h-4 w-4 rotate-45
                      bg-[#0f1f18]/95
                      border-l border-t border-white/10
                      backdrop-blur-xl
                    "
                  />

                  {/* Dropdown Box */}
                  <div
                    className="
                      w-[270px] overflow-hidden rounded-md
                      border-l border-r border-b border-white/10 bg-[#0f1f18]/95
                      backdrop-blur-xl
                      shadow-[0_20px_60px_rgba(0,0,0,0.35)]
                    "
                  >
                    {/* User Info */}
                    <div className="px-4 py-3">
                      <p className="text-sm font-medium text-white">
                        {profile.full_name || "Account"}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-white/60">
                        {profile.email}
                      </p>
                    </div>

                    <div className="h-px bg-white/10" />

                    {/* Menu Items */}
                    <div className="p-2">
                      <Link
                        href="/profile"
                        className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-white/75 hover:bg-white/10 hover:text-white transition-colors"
                        onClick={() => setIsOpen(false)}
                      >
                        <User size={16} className="text-white/50" />
                        Profile
                      </Link>

                      <Link
                        href="/2FA"
                        className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-white/75 hover:bg-white/10 hover:text-white transition-colors"
                        onClick={() => setIsOpen(false)}
                      >
                        <Shield size={16} className="text-white/50" />
                        Two-factor authentication
                      </Link>

                      <Link
                        href="/bookings"
                        className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-white/75 hover:bg-white/10 hover:text-white transition-colors"
                        onClick={() => setIsOpen(false)}
                      >
                        <Calendar size={16} className="text-white/50" />
                        Your bookings
                      </Link>

                      {/* Admin link - only for admins */}
                      {hasPermission("user.manage") && (
                        <>
                          <div className="my-2 h-px bg-white/10" />
                          <Link
                            href="/admin"
                            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-purple-300 hover:bg-purple-500/20 hover:text-purple-200 transition-colors"
                            onClick={() => setIsOpen(false)}
                          >
                            <Settings size={16} className="text-purple-300/70" />
                            Admin Dashboard
                          </Link>
                        </>
                      )}

                      <div className="my-2 h-px bg-white/10" />

                      {/* Delete Account Button */}
                      <button
                        onClick={() => {
                          setIsOpen(false)
                          setShowDeleteModal(true)
                        }}
                        className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm text-red-300 hover:bg-red-500/20 hover:text-red-200 transition-colors"
                      >
                        <Trash2 size={16} className="text-red-300/70" />
                        Delete Account
                      </button>

                      <button
                        onClick={() => {
                          setIsOpen(false)
                          handleLogout()
                        }}
                        className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm text-white/75 hover:bg-white/10 hover:text-white transition-colors"
                      >
                        <LogOut size={16} className="text-white/50" />
                        Log out
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Delete Account Modal */}
      <DeleteAccountModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onReauthRequired={() => setShowReauthModal(true)}
        userEmail={profile.email}
      />

      {/* Re-authentication Modal */}
      <ReauthModal
        isOpen={showReauthModal}
        onClose={() => setShowReauthModal(false)}
        onReauthSuccess={handleReauthSuccess}
        userEmail={profile.email}
      />
    </>
  )
}