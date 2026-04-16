"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { 
  Building2, 
  Save, 
  X,
  Loader2,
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
  Square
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

type ImageWithOrder = {
  file: File
  preview: string
  order: number
}

export default function CreatePropertyPage() {
  const router = useRouter()
  const { firebaseUser } = useAuth()
  const { notify } = useNotification()
  
  const [loading, setLoading] = useState(false)
  const [fetchingData, setFetchingData] = useState(true)
  const [categories, setCategories] = useState<Category[]>([])
  const [amenities, setAmenities] = useState<Amenity[]>([])
  const [facilities, setFacilities] = useState<Facility[]>([])
  
  // Form state
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    price_per_night: "",
    total_units: "1",
    max_guests: "",
    bedrooms: "",
    bathrooms: "",
    sqft: "",
    description: "",
    amenities: [] as number[],
    facilities: [] as number[],
  })
  
  // Images with order
  const [images, setImages] = useState<ImageWithOrder[]>([])
  const [layoutPlan, setLayoutPlan] = useState<File | null>(null)
  const [layoutPreview, setLayoutPreview] = useState<string | null>(null)

  // Fetch form data
  useEffect(() => {
    const fetchFormData = async () => {
      if (!firebaseUser) return
      
      try {
        setFetchingData(true)
        const token = await firebaseUser.getIdToken(true)
        
        // Fetch categories
        const categoriesRes = await fetch(
          `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/categories/`,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        
        // Fetch amenities
        const amenitiesRes = await fetch(
          `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/amenities/`,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        
        // Fetch facilities
        const facilitiesRes = await fetch(
          `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/facilities/`,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        
        if (categoriesRes.ok) {
          const data = await categoriesRes.json()
          setCategories(Array.isArray(data) ? data : data.results || [])
        }
        
        if (amenitiesRes.ok) {
          const data = await amenitiesRes.json()
          setAmenities(Array.isArray(data) ? data : data.results || [])
        }
        
        if (facilitiesRes.ok) {
          const data = await facilitiesRes.json()
          setFacilities(Array.isArray(data) ? data : data.results || [])
        }
      } catch (err) {
        console.error("Failed to fetch form data:", err)
        notify("Failed to load form data", "error")
      } finally {
        setFetchingData(false)
      }
    }
    
    fetchFormData()
  }, [firebaseUser])

  // Handle image selection
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    
    const newImages: ImageWithOrder[] = files.map((file) => {
      const preview = URL.createObjectURL(file)
      return {
        file,
        preview,
        order: images.length // Temporary order, will be reassigned
      }
    })
    
    setImages(prev => {
      const updated = [...prev, ...newImages]
      // Reassign orders based on position
      return updated.map((img, idx) => ({
        ...img,
        order: idx
      }))
    })
  }

  const removeImage = (index: number) => {
    setImages(prev => {
      // Revoke object URL to prevent memory leaks
      URL.revokeObjectURL(prev[index].preview)
      
      const newImages = prev.filter((_, i) => i !== index)
      // Reassign orders
      return newImages.map((img, idx) => ({
        ...img,
        order: idx
      }))
    })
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
    
    if (!firebaseUser) {
      notify("You must be logged in", "error")
      return
    }

    if (images.length === 0) {
      notify("Please upload at least one image", "error")
      return
    }
    
    setLoading(true)
    
    try {
      const token = await firebaseUser.getIdToken(true)
      
      // Create FormData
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
      
      // Add amenities
      formData.amenities.forEach(id => {
        formDataToSend.append("amenities", id.toString())
      })

      // Add facilities
      formData.facilities.forEach(id => {
        formDataToSend.append("facilities", id.toString())
      })
      
      // Add layout plan if exists
      if (layoutPlan) {
        formDataToSend.append("layout_plan_image", layoutPlan)
      }
      
      // Sort images by order and add them with their order values
      const sortedImages = [...images].sort((a, b) => a.order - b.order)
      
      // Add images in correct order
      sortedImages.forEach(image => {
        formDataToSend.append("images", image.file)
      })
      
      // Add image orders to tell backend the sequence
      sortedImages.forEach((_, index) => {
        formDataToSend.append("image_orders", index.toString())
      })
      
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/admin/properties/create`,
        {
          method: "POST",
          headers: { 
            Authorization: `Bearer ${token}`
          },
          body: formDataToSend
        }
      )
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}))
        throw new Error(errorData.detail || "Failed to create property")
      }
      
      // Clean up preview URLs
      images.forEach(img => URL.revokeObjectURL(img.preview))
      
      notify("Property created successfully", "success")
      router.push("/admin/properties")
    } catch (err: any) {
      notify(err.message || "Failed to create property", "error")
      console.error("Create property error:", err)
    } finally {
      setLoading(false)
    }
  }

  if (fetchingData) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 size={32} className="animate-spin text-gray-400 mx-auto mb-4" />
          <p className="text-sm text-gray-500">Loading form data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl shadow-sm">
            <Building2 size={24} className="text-blue-700" />
          </div>
          <h1 className="text-2xl font-semibold text-gray-900">Add New Property</h1>
        </div>
        <p className="text-sm text-gray-500 ml-14">
          Create a new property listing
        </p>
      </div>

      {/* Form */}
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
                className="h-11 w-full px-4 bg-white border border-black/15 rounded-lg text-sm text-black
                           outline-none focus:border-black/25 focus:ring-2 focus:ring-black/10"
                placeholder="e.g., Luxury Beach Villa"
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
                className={`h-11 w-full px-4 bg-white border border-black/15 rounded-lg text-sm 
                           outline-none focus:border-black/25 focus:ring-2 focus:ring-black/10 ${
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
                  className="w-full h-11 pl-9 pr-4 bg-white border border-black/15 text-black
                            rounded-lg text-sm outline-none focus:border-black/25 focus:ring-2 focus:ring-black/10"
                  placeholder="250.00"
                />
              </div>
            </div>

            {/* Total Units */}
            <div>
              <input
                type="hidden"
                readOnly
                value={formData.total_units}
                onChange={(e) => setFormData({ ...formData, total_units: e.target.value })}
                className="w-full h-11 px-4 bg-white border border-black/15 text-gray-400 cursor-disabled
                           rounded-lg text-sm outline-none focus:border-black/25 focus:ring-2 focus:ring-black/10"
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
                  className="w-full h-11 pl-9 pr-4 bg-white border border-black/15 text-black
                             rounded-lg text-sm outline-none focus:border-black/25 focus:ring-2 focus:ring-black/10"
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
                  className="w-full h-11 pl-9 pr-4 bg-white border border-black/15 text-black
                             rounded-lg text-sm outline-none focus:border-black/25 focus:ring-2 focus:ring-black/10"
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
                  className="w-full h-11 pl-9 pr-4 bg-white border border-black/15 text-black
                             rounded-lg text-sm outline-none focus:border-black/25 focus:ring-2 focus:ring-black/10"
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
                  className="w-full h-11 pl-9 pr-4 bg-white border border-black/15 rounded-lg text-black
                             text-sm outline-none focus:border-black/25 focus:ring-2 focus:ring-black/10"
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
            required
            rows={5}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-4 py-3 bg-white border border-black/15 rounded-lg text-black
                       text-sm outline-none focus:border-black/25 focus:ring-2 focus:ring-black/10 resize-none"
            placeholder="Describe your property..."
          />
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
                    checked={formData.amenities.includes(amenity.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setFormData({
                          ...formData,
                          amenities: [...formData.amenities, amenity.id]
                        })
                      } else {
                        setFormData({
                          ...formData,
                          amenities: formData.amenities.filter(id => id !== amenity.id)
                        })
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
                    checked={formData.facilities.includes(facility.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setFormData({
                          ...formData,
                          facilities: [...formData.facilities, facility.id]
                        })
                      } else {
                        setFormData({
                          ...formData,
                          facilities: formData.facilities.filter(id => id !== facility.id)
                        })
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
                  Choose Layout Plan
                </label>
              </div>
              {layoutPreview && (
                <div className="relative w-32 h-32 rounded-lg overflow-hidden border border-black/10">
                  <img
                    src={layoutPreview}
                    alt="Layout preview"
                    className="w-full h-full object-cover"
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
                Gallery Images *
              </label>
              {images.length > 0 && (
                <span className="text-sm text-amber-500">
                  Use ↑ ↓ arrows to set display order (Image 1 will be main)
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
              Add Images
            </label>

            {/* Image List with Arrow Reordering */}
            {images.length > 0 && (
              <div className="space-y-3">
                {images
                  .sort((a, b) => a.order - b.order)
                  .map((image, index) => (
                    <div
                      key={image.preview}
                      className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-black/10"
                    >
                      {/* Order Number Badge */}
                      <div className="w-8 h-8 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-semibold text-sm">
                        {index + 1}
                      </div>

                      {/* Thumbnail */}
                      <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-black/10 flex-shrink-0">
                        <img
                          src={image.preview}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Image Info */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {image.file.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {(image.file.size / 1024).toFixed(2)} KB
                        </p>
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
                        className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                        title="Remove image"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))}
              </div>
            )}

            {/* Empty State */}
            {images.length === 0 && (
              <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-black/10">
                <ImageIcon size={32} className="mx-auto text-gray-400 mb-2" />
                <p className="text-sm text-gray-500">No images selected</p>
                <p className="text-xs text-gray-400 mt-1">
                  Click "Add Images" to upload property photos
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex items-center justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-6 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors flex items-center gap-2"
          >
            <X size={16} />
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading || images.length === 0}
            className="px-6 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Save size={16} />
                Create Property
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}