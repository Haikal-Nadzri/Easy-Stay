// app/(protected)/profile/page.tsx
"use client"

import React, { useState, useRef, useEffect } from "react"
import Image from "next/image"
import { useAuth } from "@/modules/auth/authProvider"
import { useNotification } from "@/modules/ui/notificationProvider"
import { auth, storage } from "@/lib/firebase/client"
import { 
  updateProfile, 
  updatePassword, 
  EmailAuthProvider, 
  reauthenticateWithCredential 
} from "firebase/auth"
import { ref, uploadBytes, getDownloadURL } from "firebase/storage"
import { Camera, Loader2, Eye, EyeOff, X, AlertCircle, Mail, User, RefreshCw } from "lucide-react"
import Cropper from "react-easy-crop"
import { getCroppedImg } from "@/lib/images/cropImage"

type TabType = "profile" | "security"

export default function ProfilePage() {
  const { profile, refreshProfile } = useAuth()
  const { notify } = useNotification()
  const [activeTab, setActiveTab] = useState<TabType>("profile")
  const [loading, setLoading] = useState(false)
  const [uploadLoading, setUploadLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  
  // Password visibility states
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  // Profile form state
  const [displayName, setDisplayName] = useState(profile?.full_name || "")
  const [photoURL, setPhotoURL] = useState(profile?.photo_url || "")
  
  // Password form state
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

  // Image cropping state
  const [imageSrc, setImageSrc] = useState<string | null>(null)
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null)
  const [showCropModal, setShowCropModal] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Re-authentication modal state
  const [showReauthModal, setShowReauthModal] = useState(false)
  const [reauthPassword, setReauthPassword] = useState("")

  // Update local state when profile changes
  useEffect(() => {
    if (profile) {
      setDisplayName(profile.full_name || "")
      setPhotoURL(profile.photo_url || "")
    }
  }, [profile])

  // Add this useEffect to debug
  useEffect(() => {
    console.log("Profile from auth:", profile)
    console.log("photoURL from profile:", profile?.photo_url)
    console.log("photoURL state:", photoURL)
  }, [profile, photoURL])

  // Manual refresh function
  const handleManualRefresh = async () => {
    setRefreshing(true)
    await refreshProfile()
    setRefreshing(false)
    notify("Profile refreshed", "success")
  }

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        notify("File too large. Maximum size is 5MB.", "error")
        return
      }

      if (!file.type.startsWith('image/')) {
        notify("Please select an image file.", "error")
        return
      }

      const reader = new FileReader()
      reader.onload = () => {
        setImageSrc(reader.result as string)
        setShowCropModal(true)
      }
      reader.readAsDataURL(file)
    }
  }

  const onCropComplete = (croppedArea: any, croppedAreaPixels: any) => {
    setCroppedAreaPixels(croppedAreaPixels)
  }

  const handleCropSave = async () => {
    try {
        if (!imageSrc || !croppedAreaPixels) return

        setUploadLoading(true)
        
        const croppedImage = await getCroppedImg(imageSrc, croppedAreaPixels)
        const response = await fetch(croppedImage)
        const blob = await response.blob()
        
        const user = auth.currentUser
        if (!user) throw new Error('No user logged in')
        
        const fileName = `profile_${user.uid}_${Date.now()}.jpg`
        const storageRef = ref(storage, `profile-photos/${user.uid}/${fileName}`)
        
        const metadata = {
        contentType: 'image/jpeg',
        customMetadata: {
            uploadedBy: user.uid,
            type: 'profile'
        }
        }
        
        await uploadBytes(storageRef, blob, metadata)
        const firebasePhotoURL = await getDownloadURL(storageRef)
        
        // Update Firebase Auth profile
        await updateProfile(user, { photoURL: firebasePhotoURL })
        
        // Save to Django DB
        const token = await user.getIdToken()
        const djangoRes = await fetch(
        `${process.env.NEXT_PUBLIC_AUTH_SERVICE_URL}/api/v1/auth/profile/photo`,
        {
            method: 'POST',
            headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
            },
            body: JSON.stringify({ photoURL: firebasePhotoURL })
        }
        )

        if (!djangoRes.ok) {
        const error = await djangoRes.json()
        throw new Error(error.detail || 'Failed to save to database')
        }
        
        // Update photoURL state immediately
        setPhotoURL(firebasePhotoURL)
        
        // Refresh profile from backend to ensure everything is in sync
        await refreshProfile()
        
        setShowCropModal(false)
        setImageSrc(null)
        
        notify("Profile photo updated successfully", "success")
    } catch (error: any) {
        console.error('Upload error:', error)
        notify(error.message || "Failed to update profile photo", "error")
    } finally {
        setUploadLoading(false)
    }
    }

  const handleUpdateProfile = async () => {
    if (!auth.currentUser) return
    if (displayName === profile?.full_name) return
    
    setLoading(true)
    try {
      const user = auth.currentUser
      
      await updateProfile(user, { displayName })
      
      const token = await user.getIdToken()
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_AUTH_SERVICE_URL}/api/v1/auth/profile`,
        {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ full_name: displayName })
        }
      )

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.detail || 'Update failed')
      }

      // Refresh profile to get updated data
      await refreshProfile()
      
      notify("Profile updated successfully", "success")
    } catch (error: any) {
      notify(error.message || "Failed to update profile", "error")
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordUpdate = async () => {
    if (newPassword !== confirmPassword) {
      notify("Passwords don't match", "error")
      return
    }
    if (newPassword.length < 6) {
      notify("Password must be at least 6 characters", "error")
      return
    }
    
    setShowReauthModal(true)
  }

  const handleReauthenticate = async () => {
    if (!auth.currentUser?.email || !reauthPassword) return

    setLoading(true)
    try {
      const user = auth.currentUser
      const credential = EmailAuthProvider.credential(
        user.email!,
        reauthPassword
      )

      await reauthenticateWithCredential(user, credential)

      // Update password after successful re-auth
      await updatePassword(user, newPassword)
      
      // Refresh profile (though password doesn't change profile data)
      await refreshProfile()
      
      notify("Password updated successfully", "success")
      
      // Clear fields
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
      setShowReauthModal(false)
      setReauthPassword("")

    } catch (error: any) {
      console.error('Reauth error:', error)
      if (error.code === 'auth/wrong-password') {
        notify("Incorrect password", "error")
      } else if (error.code === 'auth/too-many-requests') {
        notify("Too many attempts. Please try again later.", "error")
      } else {
        notify("Authentication failed. Please try again.", "error")
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#fafaf7] pt-10 pb-10">
      <main className="mx-auto max-w-[900px] px-6 py-10 font-dmSans pt-24">
        {/* Header with Refresh Button */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-canela text-black">Profile Settings</h1>
            <p className="mt-2 text-sm text-black/60">
              Manage your account settings and preferences
            </p>
          </div>
          
        </div>

        {/* User Info Card - Shows Email, Username, Photo */}
        <div className="mb-8 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200 p-6 shadow-sm">
          <div className="flex items-center gap-6">
            {/* Profile Photo */}
            <div className="relative">
              <div className="w-20 h-20 rounded-full overflow-hidden bg-white border-2 border-blue-300 shadow-md">
                {photoURL ? (
                  <img
                    src={photoURL}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-3xl text-blue-600 bg-blue-100">
                    {displayName?.charAt(0) || profile?.email?.charAt(0) || "U"}
                  </div>
                )}
              </div>
              {uploadLoading && (
                <div className="absolute -bottom-1 -right-1 bg-blue-500 rounded-full p-1">
                  <Loader2 size={14} className="animate-spin text-white" />
                </div>
              )}
            </div>

            {/* User Info */}
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <User size={16} className="text-blue-600" />
                <h2 className="text-xl font-medium text-gray-800">
                  {displayName || "No name set"}
                </h2>
              </div>
              
              <div className="flex items-center gap-2">
                <Mail size={16} className="text-blue-600" />
                <p className="text-sm text-gray-600">{profile?.email}</p>
              </div>
              
              <p className="text-xs text-blue-600 mt-2">
                Email cannot be changed. Contact support if you need to update your email.
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-8 border-b border-black/10">
          <button
            onClick={() => setActiveTab("profile")}
            className={`px-6 py-3 text-sm font-medium transition-all duration-300 relative ${
              activeTab === "profile"
                ? "text-black"
                : "text-black/40 hover:text-black/60"
            }`}
          >
            Profile Information
            {activeTab === "profile" && (
              <span className="absolute bottom-0 left-0 w-full h-0.5 bg-black" />
            )}
          </button>
          <button
            onClick={() => setActiveTab("security")}
            className={`px-6 py-3 text-sm font-medium transition-all duration-300 relative ${
              activeTab === "security"
                ? "text-black"
                : "text-black/40 hover:text-black/60"
            }`}
          >
            Security
            {activeTab === "security" && (
              <span className="absolute bottom-0 left-0 w-full h-0.5 bg-black" />
            )}
          </button>

          <button
            onClick={handleManualRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 mb-2 bg-white border border-gray-200 
                       rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-all 
                       duration-300 hover:shadow-md disabled:opacity-50 ml-auto font-dmSans"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            <span className="hidden sm:inline">{refreshing ? "Refreshing..." : "Refresh"}</span>
          </button>
        </div>

        {/* Profile Tab */}
        {activeTab === "profile" && (
          <div className="space-y-6">
            {/* Profile Photo */}
            <div className="rounded-md border border-black/10 bg-white p-6 shadow-md">
              <h2 className="text-lg font-medium text-black mb-4">Profile Photo</h2>
              
              <div className="flex items-center gap-6">
                <div className="relative group">
                  <div className="w-24 h-24 rounded-full overflow-hidden bg-black/5 border border-black/10">
                    {photoURL ? (
                      <img
                        src={photoURL}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl text-black/40">
                        {displayName?.charAt(0) || profile?.email?.charAt(0) || "U"}
                      </div>
                    )}
                  </div>
                  
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadLoading}
                    className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-black text-white flex items-center justify-center hover:bg-black/80 transition-all duration-300 hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {uploadLoading ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Camera size={14} />
                    )}
                  </button>
                  
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
                    className="hidden"
                    disabled={uploadLoading}
                  />
                </div>
                
                <div className="flex-1">
                  <p className="text-sm text-black/60 mb-2">
                    Click the camera icon to upload a new photo. Square images work best.
                  </p>
                  <p className="text-xs text-black/40">
                    Max size: 5MB • Formats: JPG, PNG, WebP
                  </p>
                </div>
              </div>
            </div>

            {/* Display Name */}
            <div className="rounded-md border border-black/10 bg-white p-6 shadow-md">
              <h2 className="text-lg font-medium text-black mb-4">Display Name</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm text-black/70">
                    Full name
                  </label>
                  <input
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    type="text"
                    placeholder="John Doe"
                    className="h-11 w-full max-w-md rounded-md border border-black/15 bg-black/5 px-4 text-sm text-black/80 outline-none
                               focus:border-black/25 focus:ring-2 focus:ring-black/10"
                  />
                </div>

                <button
                  onClick={handleUpdateProfile}
                  disabled={loading || displayName === profile?.full_name}
                  className="rounded-md px-6 py-2.5 text-sm text-white
                             bg-[linear-gradient(90deg,#c09b5a,#e6c981,#c09b5a)] bg-[length:200%_100%] 
                             transition-all duration-700 ease-in-out
                             shadow-md hover:shadow-lg
                             bg-right hover:bg-left
                             disabled:cursor-not-allowed"
                >
                  {loading ? "Updating..." : "Update Profile"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Security Tab */}
        {activeTab === "security" && (
          <div className="space-y-6">
            {/* Password Section */}
            <div className="rounded-md border border-black/10 bg-white p-6 shadow-md">
              <h2 className="text-lg font-medium text-black mb-4">Change Password</h2>
              
              <div className="space-y-4 max-w-md">
                <div>
                  <label className="mb-2 block text-sm text-black/70">
                    New password
                  </label>
                  <div className="relative">
                    <input
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      type={showNewPassword ? "text" : "password"}
                      placeholder="••••••••"
                      className="h-11 w-full rounded-md border border-black/15 bg-black/5 px-4 pr-12 text-sm text-black/80 outline-none
                                 focus:border-black/25 focus:ring-2 focus:ring-black/10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-black/40 hover:text-black/60"
                    >
                      {showNewPassword ? <Eye size={16} /> : <EyeOff size={16} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-black/70">
                    Confirm new password
                  </label>
                  <div className="relative">
                    <input
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="••••••••"
                      className="h-11 w-full rounded-md border border-black/15 bg-black/5 px-4 pr-12 text-sm text-black/80 outline-none
                                 focus:border-black/25 focus:ring-2 focus:ring-black/10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-black/40 hover:text-black/60"
                    >
                      {showConfirmPassword ? <Eye size={16} /> : <EyeOff size={16} />}
                    </button>
                  </div>
                </div>

                {newPassword && confirmPassword && newPassword !== confirmPassword && (
                  <p className="text-xs text-red-500 flex items-center gap-1">
                    <AlertCircle size={12} />
                    Passwords don't match
                  </p>
                )}

                {newPassword && newPassword.length < 6 && (
                  <p className="text-xs text-amber-500 flex items-center gap-1">
                    <AlertCircle size={12} />
                    Password must be at least 6 characters
                  </p>
                )}

                <button
                  onClick={handlePasswordUpdate}
                  disabled={loading || !newPassword || !confirmPassword || newPassword !== confirmPassword || newPassword.length < 6}
                  className="rounded-md px-6 py-2.5 text-sm text-white
                             bg-[linear-gradient(90deg,#c09b5a,#e6c981,#c09b5a)] bg-[length:200%_100%] 
                             transition-all duration-700 ease-in-out
                             shadow-md hover:shadow-lg
                             bg-right hover:bg-left
                             disabled:cursor-not-allowed"
                >
                  {loading ? "Updating..." : "Update Password"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Crop Modal */}
        {showCropModal && imageSrc && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div 
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowCropModal(false)}
            />
            
            <div className="relative bg-white rounded-xl shadow-xl max-w-2xl w-full p-6">
              <button
                onClick={() => setShowCropModal(false)}
                className="absolute right-4 top-4 p-1 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={18} className="text-gray-400" />
              </button>

              <h3 className="text-lg font-canela mb-4">Crop Image</h3>
              
              <div className="relative h-96 bg-black/5 rounded-lg overflow-hidden">
                <Cropper
                  image={imageSrc}
                  crop={crop}
                  zoom={zoom}
                  aspect={1}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={onCropComplete}
                />
              </div>

              <div className="mt-4">
                <label className="block text-sm text-black/70 mb-2">
                  Zoom
                </label>
                <input
                  type="range"
                  value={zoom}
                  min={1}
                  max={3}
                  step={0.1}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full accent-black"
                />
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => setShowCropModal(false)}
                  className="px-4 py-2 text-sm text-black/60 hover:text-black transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCropSave}
                  disabled={uploadLoading}
                  className="rounded-md border border-black/10 bg-black px-6 py-2 text-sm text-white hover:bg-black/90
                             disabled:opacity-50 disabled:cursor-not-allowed hover:translate-y-[-2px]
                             transition-all duration-500 flex items-center gap-2"
                >
                  {uploadLoading ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    'Save'
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Re-authentication Modal */}
        {showReauthModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div 
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => {
                setShowReauthModal(false)
                setReauthPassword("")
              }}
            />
            
            <div className="relative bg-white rounded-xl shadow-xl max-w-md w-full p-6">
              <button
                onClick={() => {
                  setShowReauthModal(false)
                  setReauthPassword("")
                }}
                className="absolute right-4 top-4 p-1 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={18} className="text-gray-400" />
              </button>

              <h3 className="text-2xl font-canela mb-2 text-gray-900">Confirm your password</h3>
              <p className="text-sm text-black/60 mb-6">
                For security, please enter your current password to continue.
              </p>

              <input
                type="password"
                value={reauthPassword}
                onChange={(e) => setReauthPassword(e.target.value)}
                placeholder="Current password"
                className="h-11 w-full rounded-md border border-black/15 bg-black/5 px-4 text-sm text-black/80 outline-none
                           focus:border-black/25 focus:ring-2 focus:ring-black/10 mb-6"
              />

              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowReauthModal(false)
                    setReauthPassword("")
                  }}
                  className="px-4 py-2 text-sm text-black/60 hover:text-black transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReauthenticate}
                  disabled={!reauthPassword || loading}
                  className="rounded-md border border-black/10 bg-black px-6 py-2 text-sm text-white hover:bg-black/90
                             disabled:opacity-50 disabled:cursor-not-allowed hover:translate-y-[-2px]
                             transition-all duration-500 flex items-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    'Confirm'
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}