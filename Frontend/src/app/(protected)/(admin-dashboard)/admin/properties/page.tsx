"use client"

import { useEffect, useState, useRef, useCallback, useMemo } from "react"
import { useRouter } from "next/navigation"
import { 
  Building2, 
  MoreVertical, 
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Image as ImageIcon,
  Home,
  DollarSign,
  Users,
  Bed,
  Bath,
  Square,
  Filter,
  RefreshCw,
  ChevronDown,
  X
} from "lucide-react"
import { useAuth } from "@/modules/auth/authProvider"
import { useNotification } from "@/modules/ui/notificationProvider"
import ConfirmationModal from "../components/properties/confirmationModal"
import Pagination from "../components/properties/pagination"
import SearchBar from "../components/properties/searchBar"
import StatusBadge from "../components/properties/statusBadge"
import LoadingState from "../components/properties/loadingState"
import ErrorState from "../components/properties/errorState"
import EmptyState from "../components/properties/emptyState"
import PropertyImage from "../components/properties/propertyImage"
import Portal from "../components/portal"

type PropertyImage = {
  id: number
  image: string
  order: number
}

type Property = {
  id: number
  name: string
  slug: string
  category: number
  category_name: string
  price_per_night: string
  total_units: number
  max_guests: number
  bedrooms: number
  bathrooms: number
  sqft: number
  description: string
  is_active: boolean
  created_at: string
  image_count: number
  images: PropertyImage[]  // Now this exists!
  main_image: string       // This also exists!
}

type Category = {
  id: number
  name: string
  slug: string
  is_active: boolean
}

type FilterState = {
  category: string
  status: 'all' | 'active' | 'inactive'
}

type DeleteModalState = {
  isOpen: boolean
  propertyId: number | null
  propertyName: string
}

export default function AdminPropertiesPage() {
  const router = useRouter()
  const { firebaseUser } = useAuth()
  const { notify } = useNotification()
  
  // State
  const [properties, setProperties] = useState<Property[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filters, setFilters] = useState<FilterState>({
    category: "",
    status: 'all'
  })
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [openDropdown, setOpenDropdown] = useState<number | null>(null)
  const [deleteModal, setDeleteModal] = useState<DeleteModalState>({
    isOpen: false,
    propertyId: null,
    propertyName: ''
  })
  const [refreshing, setIsRefreshing] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(10)
  
  // Refs
  const buttonRefs = useRef<{ [key: number]: HTMLButtonElement | null }>({})
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Memoized stats
  const stats = useMemo(() => ({
    total: properties.length,
    active: properties.filter(p => p.is_active).length,
    inactive: properties.filter(p => !p.is_active).length
  }), [properties])

  // Fetch categories
  const fetchCategories = useCallback(async () => {
    if (!firebaseUser) return
    
    try {
      const token = await firebaseUser.getIdToken(true)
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
  }, [firebaseUser])

  // Fetch properties
  const fetchProperties = useCallback(async (showRefreshing = false) => {
    if (!firebaseUser) return
    
    try {
      if (showRefreshing) {
        setIsRefreshing(true)
      } else {
        setLoading(true)
      }
      setError(null)
      
      const token = await firebaseUser.getIdToken(true)
      
      // Build query params
      const params = new URLSearchParams()
      if (searchTerm) params.append("search", searchTerm)
      if (filters.category) params.append("category", filters.category)
      if (filters.status !== 'all') {
        params.append("is_active", (filters.status === 'active').toString())
      }
      
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/admin/properties/?${params.toString()}`,
        {
          headers: { 
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
        }
      )
      
      if (!res.ok) {
        if (res.status === 403) {
          throw new Error("You don't have permission to view properties")
        }
        const errorData = await res.json().catch(() => ({}))
        throw new Error(errorData.detail || "Failed to fetch properties")
      }
      
      const data = await res.json()
      const propertiesData = (Array.isArray(data) ? data : data.results || [])
      
      // Fetch images for each property
      const propertiesWithImages = await Promise.all(
        propertiesData.map(async (property: any) => {
          try {
            // Fetch images for this property
            const imagesRes = await fetch(
              `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/properties/${property.id}/images/`,
              {
                headers: { 
                  Authorization: `Bearer ${token}`,
                  "Content-Type": "application/json"
                },
              }
            )
            
            if (imagesRes.ok) {
              const images = await imagesRes.json()
              return {
                ...property,
                bedrooms: property.bedrooms ?? 2,
                bathrooms: property.bathrooms ?? 2,
                sqft: property.sqft ?? 1500,
                images: Array.isArray(images) ? images : images.results || []
              }
            }
          } catch (error) {
            console.error(`Failed to fetch images for property ${property.id}:`, error)
          }
          
          // Return property with empty images array if fetch fails
          return {
            ...property,
            bedrooms: property.bedrooms ?? 2,
            bathrooms: property.bathrooms ?? 2,
            sqft: property.sqft ?? 1500,
            images: []
          }
        })
      )
      
      console.log("Properties with images:", propertiesWithImages)
      setProperties(propertiesWithImages)
      setCurrentPage(1)
    } catch (err: any) {
      setError(err.message || "Unable to load properties.")
      notify(err.message || "Unable to load properties.", "error")
      console.error("Fetch properties error:", err)
    } finally {
      setLoading(false)
      setIsRefreshing(false)
    }
  }, [firebaseUser, searchTerm, filters, notify])

  // Initial fetch
  useEffect(() => {
    if (firebaseUser) {
      fetchCategories()
      fetchProperties()
    }
  }, [firebaseUser, fetchCategories, fetchProperties])

  // Debounced search
  useEffect(() => {
    if (!firebaseUser) return
    
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current)
    }
    
    searchTimeoutRef.current = setTimeout(() => {
      fetchProperties()
    }, 500)

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current)
      }
    }
  }, [searchTerm, fetchProperties, firebaseUser])

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [filters, searchTerm])

  // Filter and pagination
  const paginatedProperties = useMemo(() => {
    const indexOfLastItem = currentPage * itemsPerPage
    const indexOfFirstItem = indexOfLastItem - itemsPerPage
    return properties.slice(indexOfFirstItem, indexOfLastItem)
  }, [properties, currentPage, itemsPerPage])

  const totalPages = Math.ceil(properties.length / itemsPerPage)

  const handleToggleActive = async (property: Property) => {
    try {
      setActionLoading(property.id.toString())
      setOpenDropdown(null)
      
      if (!firebaseUser) throw new Error("Not authenticated")

      const token = await firebaseUser.getIdToken(true)
      
      // Call the toggle endpoint
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/admin/properties/${property.id}/toggle-active/`,
        {
          method: "PATCH",
          headers: { 
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
          // Send the new status or let backend toggle
          body: JSON.stringify({ is_active: !property.is_active })
        }
      )

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}))
        throw new Error(errorData.detail || "Failed to update property status")
      }

      // Refresh the properties list
      await fetchProperties()
      
      // Show success notification
      notify(
        `${property.name} is now ${!property.is_active ? 'active' : 'inactive'}`,
        "success"
      )
    } catch (err: any) {
      notify(err.message || "Failed to update property status.", "error")
      console.error("Toggle active error:", err)
    } finally {
      setActionLoading(null)
    }
  }

  const clearFilters = useCallback(() => {
    setSearchTerm("")
    setFilters({ category: "", status: 'all' })
    setShowFilters(false)
  }, [])

  const hasActiveFilters = searchTerm || filters.category || filters.status !== 'all'

  // If no firebase user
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
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl shadow-sm">
              <Building2 size={24} className="text-blue-700" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Property Management</h1>
              <p className="text-sm text-gray-500 mt-0.5">
                Manage all properties and listings
              </p>
            </div>
          </div>
        </div>
        
      </div>

      {/* Stats Cards */}
      {!loading && !error && properties.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white rounded-xl border border-black/10 p-4">
            <p className="text-xs text-gray-500 mb-1">Total Properties</p>
            <p className="text-2xl font-semibold text-gray-900">{stats.total}</p>
          </div>
          <div className="bg-white rounded-xl border border-black/10 p-4">
            <p className="text-xs text-gray-500 mb-1">Active</p>
            <p className="text-2xl font-semibold text-green-600">{stats.active}</p>
          </div>
          <div className="bg-white rounded-xl border border-black/10  p-4">
            <p className="text-xs text-gray-500 mb-1">Inactive</p>
            <p className="text-2xl font-semibold text-gray-600">{stats.inactive}</p>
          </div>
        </div>
      )}

          {/* Filters Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            <div className="flex-1">
              <SearchBar
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="Search properties by name..."
              />
            </div>
            
            <div className="flex items-center gap-3">

              <button
                onClick={() => router.push("/admin/properties/creates")}
                className="flex items-center gap-2 px-4 py-3 bg-blue-600 
                           text-white rounded-lg hover:bg-blue-700 transition-colors 
                           shadow-sm"
              >
                <Plus size={18} />
                <span className="text-sm font-medium">Add Property</span>
              </button>

              <button
                onClick={() => fetchProperties(true)}
                disabled={refreshing}
                className="flex items-center gap-2 px-4 py-3 text-sm 
                           font-medium text-gray-700 bg-white border border-black/15 
                           rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 
                           disabled:cursor-not-allowed shadow-sm"
              >
                <RefreshCw size={18} className={refreshing ? "animate-spin" : ""} />
                {refreshing ? "Refreshing..." : "Refresh"}
              </button>

              {/* Mobile Filter Toggle */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="lg:hidden flex items-center gap-2 px-4 py-2 border border-black/15 rounded-lg hover:bg-gray-50"
              >
                <Filter size={16} />
                <span className="text-sm">Filters</span>
                {hasActiveFilters && (
                  <span className="w-5 h-5 bg-blue-100 text-blue-600 rounded-full text-xs flex items-center justify-center font-medium">
                    {Object.entries({search: searchTerm, ...filters}).filter(([_, v]) => v && v !== 'all').length}
                  </span>
                )}
              </button>

              {/* Desktop Filters */}
              <div className="hidden lg:flex items-center gap-3">
                <select
                  value={filters.category}
                  onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
                  className={`h-11 px-4 bg-white border border-black/15 
                            rounded-lg text-sm outline-none focus:border-blue-500 focus:ring-2 
                            focus:ring-blue-100 transition-all min-w-[180px]
                            ${!filters.category ? 'text-gray-700' : 'text-gray-700'}`}
                >
                  <option value="" className="text-gray-700">All Categories</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id} className="text-gray-700">
                      {cat.name}
                    </option>
                  ))}
                </select>
                
                <select
                  value={filters.status}
                  onChange={(e) => setFilters(prev => ({ 
                    ...prev, 
                    status: e.target.value as FilterState['status']
                  }))}
                  className="h-11 px-4 bg-white border border-black/15
                            rounded-lg text-sm outline-none focus:border-blue-500 
                            focus:ring-2 focus:ring-blue-100 transition-all min-w-[140px]
                            text-gray-700"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active Only</option>
                  <option value="inactive">Inactive Only</option>
                </select>
              </div>

              {/* Clear Filters */}
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="hidden lg:flex items-center gap-1 px-3 py-2 text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X size={16} />
                  <span>Clear</span>
                </button>
              )}


            </div>
          </div>

          {/* Mobile Filters Panel */}
          {showFilters && (
            <div className="lg:hidden mt-4 pt-4 border-t border-black/10">
              <div className="space-y-3">
                <select
                  value={filters.category}
                  onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full h-11 px-4 bg-white border border-black/15 rounded-lg text-sm"
                >
                  <option value="">All Categories</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
                
                <select
                  value={filters.status}
                  onChange={(e) => setFilters(prev => ({ 
                    ...prev, 
                    status: e.target.value as FilterState['status']
                  }))}
                  className="w-full h-11 px-4 bg-white border border-black/15 rounded-lg text-sm"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active Only</option>
                  <option value="inactive">Inactive Only</option>
                </select>

                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    className="w-full px-4 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    Clear all filters
                  </button>
                )}
              </div>
            </div>
          )}

      {/* Main Content */}
      <div className="bg-white rounded-xl border border-black/10 shadow-sm overflow-hidden">
        {loading && <LoadingState message="Loading properties..." />}

        {error && <ErrorState error={error} onRetry={() => fetchProperties()} />}

        {!loading && !error && (
          <>
            {properties.length === 0 ? (
              <EmptyState 
                title="No properties found"
                message={hasActiveFilters ? "Try adjusting your filters" : "Get started by adding your first property"}
                onClear={hasActiveFilters ? clearFilters : undefined}
              />
            ) : (
              <>
                {/* Table */}
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-black/10 bg-gray-50/50">
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Property</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Details</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/5">
                      {paginatedProperties.map((property) => (
                        <tr 
                          key={property.id} 
                          className="group hover:bg-gray-50/50 transition-colors"
                        >

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <PropertyImage
                            src={property.main_image || property.images?.[0]?.image}
                            alt={property.name}
                            className="w-10 h-10 rounded-lg shadow-sm shrink-0"
                          />
                          <div className="min-w-0">
                            <span className="text-sm font-medium text-gray-900 block truncate max-w-[200px]">
                              {property.name}
                            </span>
                            <span className="text-xs text-gray-400">
                              ID: {property.id} • {property.images?.length || 0} images
                            </span>
                          </div>
                        </div>
                      </td>
                          
                          <td className="px-6 py-4">
                            <span className="inline-flex px-2 py-1 bg-gray-100 text-gray-700 rounded-md text-xs font-medium">
                              {property.category_name}
                            </span>
                          </td>

                          <td className="px-6 py-4">
                            <div className="flex items-center gap-1">
                              <DollarSign size={14} className="text-gray-400 shrink-0" />
                              <span className="text-sm font-medium text-gray-900">
                                RM {parseFloat(property.price_per_night).toLocaleString()}
                              </span>
                              <span className="text-xs text-gray-400">/night</span>
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            <div className="flex flex-wrap gap-2">
                              <div className="flex items-center gap-1 text-xs text-gray-600 bg-gray-50 px-2 py-1 rounded-md">
                                <Users size={12} className="text-gray-400" />
                                <span>{property.max_guests}</span>
                              </div>
                              <div className="flex items-center gap-1 text-xs text-gray-600 bg-gray-50 px-2 py-1 rounded-md">
                                <Bed size={12} className="text-gray-400" />
                                <span>{property.bedrooms}</span>
                              </div>
                              <div className="flex items-center gap-1 text-xs text-gray-600 bg-gray-50 px-2 py-1 rounded-md">
                                <Bath size={12} className="text-gray-400" />
                                <span>{property.bathrooms}</span>
                              </div>
                              <div className="flex items-center gap-1 text-xs text-gray-600 bg-gray-50 px-2 py-1 rounded-md">
                                <Square size={12} className="text-gray-400" />
                                <span>{property.sqft} ft²</span>
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            <StatusBadge isActive={property.is_active} />
                          </td>

                          <td className="px-6 py-4 text-right relative">
                            {actionLoading === property.id.toString() ? (
                              <div className="flex justify-end">
                                <Loader2 size={18} className="text-gray-400 animate-spin" />
                              </div>
                            ) : (
                              <div className="relative">
                                <button 
                                  ref={el => { buttonRefs.current[property.id] = el }}
                                  onClick={() => setOpenDropdown(openDropdown === property.id ? null : property.id)}
                                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                                  aria-label="Actions"
                                >
                                  <MoreVertical size={16} className="text-gray-400" />
                                </button>
                                
                                {openDropdown === property.id && (
                                  <Portal>
                                    <div 
                                      className="fixed inset-0 z-40"
                                      onClick={() => setOpenDropdown(null)}
                                    />
                                    
                                    <div 
                                      className="fixed z-50"
                                      style={{
                                        top: (buttonRefs.current[property.id]?.getBoundingClientRect().bottom || 0) + 4,
                                        right: window.innerWidth - (buttonRefs.current[property.id]?.getBoundingClientRect().right || 0),
                                      }}
                                    >
                                      <div className="w-56 bg-white rounded-xl border border-black/10 shadow-lg py-1.5 animate-in fade-in slide-in-from-top-2 duration-200">
                                        <button
                                          onClick={() => {
                                            router.push(`/admin/properties/${property.id}/edits`)
                                            setOpenDropdown(null)
                                          }}
                                          className="w-full px-4 py-2.5 text-left text-sm hover:bg-gray-50 flex items-center gap-3 group"
                                        >
                                          <div className="p-1 rounded-md bg-blue-50 group-hover:scale-110 transition-transform">
                                            <Edit3 size={14} className="text-blue-600" />
                                          </div>
                                          <span className="flex-1 text-gray-700">Edit Property</span>
                                          <span className="text-xs text-gray-400">↗</span>
                                        </button>
                                                                                                              
                                        <button
                                          onClick={() => handleToggleActive(property)}
                                          className="w-full px-4 py-2.5 text-left text-sm hover:bg-gray-50 flex items-center gap-3 group"
                                        >
                                          <div className={`p-1 rounded-md ${property.is_active ? 'bg-orange-50' : 'bg-green-50'} group-hover:scale-110 transition-transform`}>
                                            {property.is_active ? (
                                              <EyeOff size={14} className="text-orange-600" />
                                            ) : (
                                              <Eye size={14} className="text-green-600" />
                                            )}
                                          </div>
                                          <span className="flex-1 text-gray-700">
                                            {property.is_active ? "Deactivate Property" : "Activate Property"}
                                          </span>
                                        </button>
                                      </div>
                                    </div>
                                  </Portal>
                                )}
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {properties.length > itemsPerPage && (
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    totalItems={properties.length}
                    itemsPerPage={itemsPerPage}
                    onPageChange={setCurrentPage}
                    showingFrom={Math.min((currentPage - 1) * itemsPerPage + 1, properties.length)}
                    showingTo={Math.min(currentPage * itemsPerPage, properties.length)}
                  />
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}