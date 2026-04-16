"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import React from "react"
import { 
  Building2, 
  ArrowLeft,
  Save,
  Loader2,
  X,
  Upload,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Image as ImageIcon,
  DollarSign,
  Users,
  Bed,
  Bath,
  Square,
  AlertCircle
} from "lucide-react"
import { useAuth } from "@/modules/auth/authProvider"
import { useNotification } from "@/modules/ui/notificationProvider"
import Image from "next/image"

type Category = {
  id: number
  name: string
}

type Amenity = {
  id: number
  name: string
}

type Facility = {
  id: number
  name: string
}

type PropertyImage = {
  id: number
  image_url: string
  order: number
  isExisting?: boolean
}

type NewImage = {
  file: File
  preview: string
  order: number
  isExisting: false
}

type ImageItem = PropertyImage | NewImage

export default function EditPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: propertyId } = React.use(params)
  const router = useRouter()
  const { firebaseUser } = useAuth()
  const { notify } = useNotification()
  
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [amenities, setAmenities] = useState<Amenity[]>([])
  const [facilities, setFacilities] = useState<Facility[]>([])
  
  // Form data
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    price_per_night: "",
    total_units: "",
    max_guests: "",
    bedrooms: "",
    bathrooms: "",
    sqft: "",
    description: "",
    is_active: true,
  })
  
  const [selectedAmenities, setSelectedAmenities] = useState<number[]>([])
  const [selectedFacilities, setSelectedFacilities] = useState<number[]>([])
  
  // Images with order - combine existing and new
  const [images, setImages] = useState<ImageItem[]>([])
  const [layoutPlan, setLayoutPlan] = useState<File | null>(null)
  const [layoutPreview, setLayoutPreview] = useState<string | null>(null)
  const [deletingImageId, setDeletingImageId] = useState<number | null>(null)

  // Fetch all data
  useEffect(() => {
    if (firebaseUser && propertyId) {
      fetchProperty()
      fetchCategories()
      fetchAmenities()
      fetchFacilities()
    }
  }, [firebaseUser, propertyId])

  const fetchProperty = async () => {
    try {
      setLoading(true)
      const token = await firebaseUser?.getIdToken(true)
      
      const url = `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/admin/properties/${propertyId}/`
      console.log("Fetching property:", url)
      
      const res = await fetch(url, {
        headers: { 
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
      })
      
      if (!res.ok) {
        if (res.status === 404) {
          throw new Error(`Property with ID ${propertyId} not found`)
        }
        throw new Error("Failed to fetch property")
      }
      
      const data = await res.json()
      console.log("Property data:", data)
      
      // Set form data
      setFormData({
        name: data.name || "",
        category: data.category?.toString() || "",
        price_per_night: data.price_per_night || "",
        total_units: data.total_units?.toString() || "0",
        max_guests: data.max_guests?.toString() || "0",
        bedrooms: data.bedrooms?.toString() || "0",
        bathrooms: data.bathrooms?.toString() || "0",
        sqft: data.sqft?.toString() || "0",
        description: data.description || "",
        is_active: data.is_active ?? true,
      })
      
      // Set images with order
      const existingImages = (data.images || []).map((img: any, index: number) => ({
        id: img.id,
        image_url: img.image_url,
        order: img.order ?? index, // Use existing order or index
        isExisting: true
      }))
      
      // Sort by order
      setImages(existingImages.sort((a: PropertyImage, b: PropertyImage) => a.order - b.order))
      
      // Set selected amenities and facilities
      setSelectedAmenities(data.amenities?.map((a: any) => a.id) || [])
      setSelectedFacilities(data.facilities?.map((f: any) => f.id) || [])
      
      // Set layout plan if exists
      if (data.layout_plan_image) {
        setLayoutPreview(data.layout_plan_image)
      }
      
    } catch (err) {
      console.error("Error fetching property:", err)
      setError(err instanceof Error ? err.message : "Failed to load property")
      notify("Failed to load property", "error")
    } finally {
      setLoading(false)
    }
  }

  const fetchCategories = async () => {
    try {
      const token = await firebaseUser?.getIdToken(true)
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/categories/`,
        {
          headers: { 
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
        }
      )
      if (res.ok) {
        const data = await res.json()
        setCategories(Array.isArray(data) ? data : data.results || [])
      }
    } catch (err) {
      console.error("Failed to fetch categories:", err)
    }
  }

  const fetchAmenities = async () => {
    try {
      const token = await firebaseUser?.getIdToken(true)
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/amenities/`,
        {
          headers: { 
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
        }
      )
      if (res.ok) {
        const data = await res.json()
        setAmenities(Array.isArray(data) ? data : data.results || [])
      }
    } catch (err) {
      console.error("Failed to fetch amenities:", err)
    }
  }

  const fetchFacilities = async () => {
    try {
      const token = await firebaseUser?.getIdToken(true)
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/facilities/`,
        {
          headers: { 
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
        }
      )
      if (res.ok) {
        const data = await res.json()
        setFacilities(Array.isArray(data) ? data : data.results || [])
      }
    } catch (err) {
      console.error("Failed to fetch facilities:", err)
    }
  }

  // Handle new image selection
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    
    const newImages: NewImage[] = files.map((file) => {
      const preview = URL.createObjectURL(file)
      return {
        file,
        preview,
        order: images.length, // Will be updated after adding
        isExisting: false
      }
    })
    
    setImages(prev => {
      const updated = [...prev, ...newImages]
      // Reassign orders
      return updated.map((img, idx) => ({
        ...img,
        order: idx
      }))
    })
  }

  // Remove image (existing or new)
  const removeImage = async (index: number) => {
    const imageToRemove = images[index]

    if ('isExisting' in imageToRemove && imageToRemove.isExisting && 'id' in imageToRemove) {
      const success = await deleteExistingImage(imageToRemove.id)

      if (!success) return 
    } 
    else if ('preview' in imageToRemove) {
      URL.revokeObjectURL(imageToRemove.preview)
    }

    setImages(prev => {
      const newImages = prev.filter((_, i) => i !== index)
      return newImages.map((img, idx) => ({
        ...img,
        order: idx
      }))
    })
  }

  // Delete existing image from server
  const deleteExistingImage = async (imageId: number) => {
    try {
      setDeletingImageId(imageId)

      const token = await firebaseUser?.getIdToken(true)

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/admin/properties/images/${imageId}/delete/`,
        {
          method: "DELETE",
          headers: { 
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
        }
      )

      if (!res.ok) throw new Error("Failed to delete image")

      notify("Image deleted successfully", "success")
      return true   
    } catch (err) {
      notify("Failed to delete image", "error")
      console.error(err)
      return false  
    } finally {
      setDeletingImageId(null)
    }
  }

  // Move image up in order
  const moveImageUp = (index: number) => {
    if (index === 0) return
    
    setImages(prev => {
      const newImages = [...prev]
      // Swap positions
      const temp = newImages[index - 1]
      newImages[index - 1] = newImages[index]
      newImages[index] = temp
      
      // Update orders
      return newImages.map((img, idx) => ({
        ...img,
        order: idx
      }))
    })
  }

  // Move image down in order
  const moveImageDown = (index: number) => {
    if (index === images.length - 1) return
    
    setImages(prev => {
      const newImages = [...prev]
      // Swap positions
      const temp = newImages[index]
      newImages[index] = newImages[index + 1]
      newImages[index + 1] = temp
      
      // Update orders
      return newImages.map((img, idx) => ({
        ...img,
        order: idx
      }))
    })
  }

  // Handle layout plan
  const handleLayoutSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setLayoutPlan(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setLayoutPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!firebaseUser || !propertyId) return
    
    try {
      setSaving(true)
      const token = await firebaseUser.getIdToken(true)
      
      const formDataToSend = new FormData()
      
      // Add basic fields
      formDataToSend.append("name", formData.name)
      formDataToSend.append("category", formData.category)
      formDataToSend.append("price_per_night", formData.price_per_night)
      formDataToSend.append("total_units", formData.total_units)
      formDataToSend.append("max_guests", formData.max_guests)
      formDataToSend.append("bedrooms", formData.bedrooms)
      formDataToSend.append("bathrooms", formData.bathrooms)
      formDataToSend.append("sqft", formData.sqft)
      formDataToSend.append("description", formData.description)
      formDataToSend.append("is_active", String(formData.is_active))
      
      // Add amenities
      selectedAmenities
        .filter(id => id !== undefined && id !== null)
        .forEach(id => {
          formDataToSend.append("amenities", id.toString())
        })
      
      // Add facilities
      selectedFacilities
        .filter(id => id !== undefined && id !== null)
        .forEach(id => {
          formDataToSend.append("facilities", id.toString())
        })
      
      // Add layout plan if changed
      if (layoutPlan) {
        formDataToSend.append("layout_plan_image", layoutPlan)
      }
      
      // Add existing image orders
      const sortedImages = [...images].sort((a, b) => a.order - b.order)
      
      sortedImages.forEach((img, idx) => {
        if ('isExisting' in img && img.isExisting && 'id' in img) {
          // Send order for existing images
          formDataToSend.append("existing_image_orders", JSON.stringify({
            id: img.id,
            order: idx
          }))
        } else if ('file' in img) {
          // Send new images
          formDataToSend.append("images", img.file)
          formDataToSend.append("new_image_orders", idx.toString())
        }
      })
      
      const url = `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/admin/properties/${propertyId}/update/`
      console.log("Submitting to:", url)
      
      const res = await fetch(url, {
        method: "PUT",
        headers: { 
          Authorization: `Bearer ${token}`,
        },
        body: formDataToSend,
      })
      
      if (!res.ok) {
        const error = await res.json().catch(() => ({ detail: "Failed to update property" }))
        throw new Error(error.detail || "Failed to update property")
      }
      
      notify("Property updated successfully", "success")
      router.push("/admin/properties")
      router.refresh()
      
    } catch (err: any) {
      notify(err.message || "Failed to update property", "error")
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  if (!propertyId) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 size={32} className="animate-spin text-gray-400 mx-auto mb-4" />
          <p className="text-sm text-gray-500">Loading...</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 size={32} className="animate-spin text-gray-400 mx-auto mb-4" />
          <p className="text-sm text-gray-500">Loading property...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <AlertCircle size={32} className="text-red-400 mx-auto mb-4" />
          <p className="text-sm text-red-600 mb-4">{error}</p>
          <button
            onClick={() => router.push("/admin/properties")}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
          >
            Back to Properties
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft size={20} className="text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Edit Property</h1>
            <p className="text-sm text-gray-500 mt-1">{formData.name}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-4 py-2 border border-black/15 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}
            <span className="text-sm font-medium">Save Changes</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="bg-white rounded-xl border border-black/10 shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Name */}
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Property Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full h-11 px-4 bg-white border text-black placeholder:text-gray-400
                           border-black/15 rounded-lg text-sm outline-none focus:border-black/25 focus:ring-2 focus:ring-black/10"
                placeholder="e.g., Beachfront Villa"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category *
              </label>
              <select
                required
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className={`w-full h-11 px-4 bg-white border border-black/15 rounded-lg text-sm outline-none focus:border-black/25 focus:ring-2 focus:ring-black/10 ${
                  !formData.category ? 'text-gray-400' : 'text-gray-900'
                }`}
              >
                <option value="" className="text-gray-400">Select a category</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id} className="text-gray-900">
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Price */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Price per Night (RM) *
              </label>
              <div className="relative">
                <DollarSign size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={formData.price_per_night}
                  onChange={(e) => setFormData({ ...formData, price_per_night: e.target.value })}
                  className="w-full h-11 pl-9 pr-4 bg-white border text-black placeholder:text-gray-400
                             border-black/15 rounded-lg text-sm outline-none focus:border-black/25 focus:ring-2 focus:ring-black/10"
                  placeholder="250.00"
                />
              </div>
            </div>

            {/* Total Units */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Total Units *
              </label>
              <input
                type="number"
                required
                min="1"
                value={formData.total_units}
                onChange={(e) => setFormData({ ...formData, total_units: e.target.value })}
                className="w-full h-11 px-4 bg-white border border-black/15 text-black placeholder:text-gray-400
                           rounded-lg text-sm outline-none focus:border-black/25 focus:ring-2 focus:ring-black/10"
                placeholder="5"
              />
            </div>
          </div>
        </div>

        {/* Capacity & Dimensions */}
        <div className="bg-white rounded-xl border border-black/10 shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Capacity & Dimensions</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Max Guests *
              </label>
              <div className="relative">
                <Users size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="number"
                  required
                  min="1"
                  value={formData.max_guests}
                  onChange={(e) => setFormData({ ...formData, max_guests: e.target.value })}
                  className="w-full h-11 pl-9 pr-4 bg-white border text-black placeholder:text-gray-400
                             border-black/15 rounded-lg text-sm outline-none focus:border-black/25 focus:ring-2 focus:ring-black/10"
                  placeholder="6"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bedrooms
              </label>
              <div className="relative">
                <Bed size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="number"
                  min="0"
                  value={formData.bedrooms}
                  onChange={(e) => setFormData({ ...formData, bedrooms: e.target.value })}
                  className="w-full h-11 pl-9 pr-4 bg-white border text-black placeholder:text-gray-400
                             border-black/15 rounded-lg text-sm outline-none focus:border-black/25 focus:ring-2 focus:ring-black/10"
                  placeholder="3"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bathrooms
              </label>
              <div className="relative">
                <Bath size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="number"
                  min="0"
                  value={formData.bathrooms}
                  onChange={(e) => setFormData({ ...formData, bathrooms: e.target.value })}
                  className="w-full h-11 pl-9 pr-4 bg-white border border-black/15 rounded-lg text-black placeholder:text-gray-400
                             text-sm outline-none focus:border-black/25 focus:ring-2 focus:ring-black/10"
                  placeholder="2"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Square Feet
              </label>
              <div className="relative">
                <Square size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="number"
                  min="0"
                  value={formData.sqft}
                  onChange={(e) => setFormData({ ...formData, sqft: e.target.value })}
                  className="w-full h-11 pl-9 pr-4 bg-white border border-black/15 text-black placeholder:text-gray-400
                             rounded-lg text-sm outline-none focus:border-black/25 focus:ring-2 focus:ring-black/10"
                  placeholder="2500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="bg-white rounded-xl border border-black/10 shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Description</h2>
          
          <textarea
            rows={5}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-4 py-3 bg-white border border-black/15 text-black placeholder:text-gray-400
                       rounded-lg text-sm outline-none focus:border-black/25 focus:ring-2 focus:ring-black/10 resize-none"
            placeholder="Describe your property..."
          />
        </div>

        {/* Active Status Toggle */}
        <div className="bg-white rounded-xl border border-black/10 shadow-md p-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, is_active: !formData.is_active })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                formData.is_active ? 'bg-green-500' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  formData.is_active ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
            <span className="text-sm text-gray-700">
              {formData.is_active ? 'Property is active' : 'Property is inactive'}
            </span>
          </div>
        </div>

        {/* Amenities & Facilities */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Amenities */}
          <div className="bg-white rounded-xl border border-black/10 shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Amenities</h2>
            <p className="text-xs text-gray-500 mb-4">Select amenities available inside the property</p>
            
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {amenities.map((amenity) => (
                <label
                  key={amenity.id}
                  className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedAmenities.includes(amenity.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedAmenities([...selectedAmenities, amenity.id])
                      } else {
                        setSelectedAmenities(selectedAmenities.filter(id => id !== amenity.id))
                      }
                    }}
                    className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{amenity.name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Facilities */}
          <div className="bg-white rounded-xl border border-black/10 shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Facilities</h2>
            <p className="text-xs text-gray-500 mb-4">Select shared facilities available</p>
            
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {facilities.map((facility) => (
                <label
                  key={facility.id}
                  className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedFacilities.includes(facility.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedFacilities([...selectedFacilities, facility.id])
                      } else {
                        setSelectedFacilities(selectedFacilities.filter(id => id !== facility.id))
                      }
                    }}
                    className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{facility.name}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Images Section with Arrow Reordering */}
        <div className="bg-white rounded-xl border border-black/10 shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Property Images</h2>
          
          {/* Layout Plan */}
          <div className="mb-8">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Layout Plan Image (Optional)
            </label>
            <div className="flex items-start gap-4">
              <div className="flex-1">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLayoutSelect}
                  className="hidden"
                  id="layout-upload"
                />
                <label
                  htmlFor="layout-upload"
                  className="flex items-center justify-center gap-2 h-11 px-4 bg-gray-50 border border-black/15 rounded-lg text-sm text-gray-600 hover:bg-gray-100 cursor-pointer transition-colors w-full"
                >
                  <Upload size={16} />
                  {layoutPreview ? 'Change Layout Plan' : 'Choose Layout Plan'}
                </label>
              </div>
              {layoutPreview && (
                <div className="relative w-32 h-32 rounded-lg overflow-hidden border border-black/10">
                  <Image
                    src={layoutPreview}
                    alt="Layout preview"
                    fill
                    sizes="128px"
                    className="object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setLayoutPlan(null)
                      setLayoutPreview(null)
                    }}
                    className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Gallery Images */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <label className="block text-sm font-medium text-gray-700">
                Gallery Images
              </label>
              {images.length > 0 && (
                <span className="text-sm text-amber-500">
                  Use ↑ ↓ arrows to set display order
                </span>
              )}
            </div>

            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageSelect}
              className="hidden"
              id="gallery-upload"
            />
            <label
              htmlFor="gallery-upload"
              className="flex items-center justify-center gap-2 h-11 px-4 bg-gray-50 border border-black/15 rounded-lg text-sm text-gray-600 hover:bg-gray-100 cursor-pointer transition-colors w-full mb-4"
            >
              <Plus size={16} />
              Add More Images
            </label>

            {/* Image List with Arrow Reordering */}
            {images.length > 0 && (
              <div className="space-y-3">
                {images
                  .sort((a, b) => a.order - b.order)
                  .map((image, index) => (
                    <div
                      key={'id' in image ? `existing-${image.id}` : `new-${image.preview}`}
                      className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-black/10"
                    >
                      {/* Order Number Badge */}
                      <div className="w-8 h-8 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-semibold text-sm">
                        {index + 1}
                      </div>

                      {/* Thumbnail */}
                      <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-black/10 flex-shrink-0">
                        <Image
                          src={'image_url' in image ? image.image_url : image.preview}
                          alt={`Property image ${index + 1}`}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>

                      {/* Image Info */}
                      <div className="flex-1 min-w-0">
                        {'isExisting' in image && image.isExisting ? (
                          <p className="text-sm font-medium text-gray-900">
                            Image {index + 1}
                          </p>
                        ) : (
                          <>
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {'file' in image ? image.file.name : `Image ${index + 1}`}
                            </p>
                            <p className="text-xs text-gray-500">
                              {'file' in image ? `${(image.file.size / 1024).toFixed(2)} KB` : 'Existing image'}
                            </p>
                          </>
                        )}
                      </div>

                      {/* Arrow Controls */}
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveImageUp(index)}
                          disabled={index === 0}
                          className="p-2 text-gray-600 hover:bg-gray-200 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                          title="Move up"
                        >
                          <ChevronUp size={18} />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveImageDown(index)}
                          disabled={index === images.length - 1}
                          className="p-2 text-gray-600 hover:bg-gray-200 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                          title="Move down"
                        >
                          <ChevronDown size={18} />
                        </button>
                      </div>

                      {/* Delete Button */}
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        disabled={deletingImageId === ('id' in image ? image.id : null)}
                        className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors disabled:opacity-50"
                        title="Remove image"
                      >
                        {deletingImageId === ('id' in image ? image.id : null) ? (
                          <Loader2 size={18} className="animate-spin" />
                        ) : (
                          <Trash2 size={18} />
                        )}
                      </button>
                    </div>
                  ))}
              </div>
            )}

            {/* Empty State */}
            {images.length === 0 && (
              <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-black/10">
                <ImageIcon size={32} className="mx-auto text-gray-400 mb-2" />
                <p className="text-sm text-gray-500">No images</p>
                <p className="text-xs text-gray-400 mt-1">
                  Click "Add More Images" to upload
                </p>
              </div>
            )}
          </div>
        </div>
      </form>
    </div>
  )
}