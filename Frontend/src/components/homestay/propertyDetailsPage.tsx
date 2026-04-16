// components/property/PropertyDetailPage.tsx
"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { useNotification } from "@/modules/ui/notificationProvider"
import { PropertyHero } from "./propertyHero"
import { PropertyImageShowcase } from "./propertyImageShowcase"
import { PropertyInfo } from "./propertyInfo"
import { PropertyAmenities } from "./propertyAmenities"
import { PropertyPolicies } from "./propertyPolicies"
import { PropertyBookingCard } from "./propertyBookingCard"
import { PropertyLayoutPlan } from "./propertyLayoutPlan"
import { PropertyCarousel } from "./propertyCarousel"
import { Loader2, AlertCircle, ChevronLeft } from "lucide-react"
import { useAuth } from "@/modules/auth/authProvider"

type PropertyImage = {
  id: number
  image_url: string
  order: number
}

type Amenity = {
  id: number
  name: string
}

type Facility = {
  id: number
  name: string
}

type Property = {
  id: number
  name: string
  slug: string
  description: string
  price_per_night: string
  max_guests: number
  bedrooms: number
  bathrooms: number
  sqft: number
  category: string
  images: PropertyImage[]
  amenities: Amenity[]
  facilities: Facility[]
  layout_plan_image?: string
}

type PropertyCard = {
  id: number
  name: string
  slug: string
  price_per_night: string
  max_guests: number
  bedrooms: number
  bathrooms: number
  category: string
  main_image: string
}

export default function PropertyDetailPage() {
  const params = useParams()
  const slug = params.slug as string
  const { notify } = useNotification()
  
  const [property, setProperty] = useState<Property | null>(null)
  const [allProperties, setAllProperties] = useState<PropertyCard[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingSimilar, setLoadingSimilar] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Date picker state
  const [checkIn, setCheckIn] = useState("")
  const [checkOut, setCheckOut] = useState("")
  const [guests, setGuests] = useState(2)

  const { profile, loading: authLoading } = useAuth()

  useEffect(() => {
    if (slug) {
      fetchProperty()
      fetchAllProperties()
    }
  }, [slug])

  const fetchProperty = async () => {
    try {
      setLoading(true)
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/properties/${slug}/`
      )
      
      if (!res.ok) {
        if (res.status === 404) {
          throw new Error("Property not found")
        }
        throw new Error("Failed to fetch property")
      }
      
      const data = await res.json()
      setProperty(data)
    } catch (err) {
      console.error("Error fetching property:", err)
      setError(err instanceof Error ? err.message : "Failed to load property")
      notify("Failed to load property", "error")
    } finally {
      setLoading(false)
    }
  }

  const fetchAllProperties = async () => {
    try {
      setLoadingSimilar(true)
      const url = `${process.env.NEXT_PUBLIC_BOOK_SERVICE_URL}/api/v1/book/properties/`
      const res = await fetch(url)
      
      if (!res.ok) {
        throw new Error("Failed to fetch properties")
      }
      
      const data = await res.json()
      const propertiesData = Array.isArray(data) ? data : data.results || []
      
      const otherProperties = propertiesData
        .filter((p: any) => p.slug !== slug)
        .slice(0, 10)
        .map((p: any) => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          price_per_night: p.price_per_night,
          max_guests: p.max_guests,
          bedrooms: p.bedrooms,
          bathrooms: p.bathrooms,
          category: p.category?.name || "",
          main_image: p.main_image || p.images?.[0]?.image_url
        }))
      
      setAllProperties(otherProperties)
    } catch (err) {
      console.error("Error fetching properties:", err)
    } finally {
      setLoadingSimilar(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-amber-100 border-t-secondary rounded-full animate-spin"></div>
          </div>
          <p className="text-gray-600 mt-4 font-light tracking-wider font-dmSans">Entering paradise...</p>
        </div>
      </div>
    )
  }

  if (error || !property) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="w-24 h-24 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertCircle size={48} className="text-amber-600" />
          </div>
          <h1 className="text-2xl font-light text-gray-800 mb-3">Property Not Found</h1>
          <p className="text-gray-500 mb-8 font-light">The luxury retreat you're looking for doesn't exist or has been removed.</p>
          <Link 
            href="/"
            className="inline-block px-8 py-3 bg-amber-800 text-white rounded-sm hover:bg-amber-900 transition-colors tracking-wide text-sm uppercase"
          >
            Return Home
          </Link>
        </div>
      </div>
    )
  }

  const sortedImages = [...property.images].sort((a, b) => a.order - b.order)
  const mainImage = sortedImages[0]?.image_url

  return (
    <div className="min-h-screen bg-[#fafaf7]">

      <PropertyHero 
        mainImage={mainImage}
        propertyName={property.name}
      />
      
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            
          <PropertyInfo 
            category={property.category}
            name={property.name}
            description={property.description}
            maxGuests={property.max_guests}
            bedrooms={property.bedrooms}
            bathrooms={property.bathrooms}
            sqft={property.sqft}
            images={property.images}
          />
                      
            <PropertyImageShowcase 
              images={property.images}
              propertyName={property.name}
            />

            {property.layout_plan_image && (
              <PropertyLayoutPlan imageUrl={property.layout_plan_image} />
            )}
            
            <PropertyAmenities 
              amenities={property.amenities}
              facilities={property.facilities}
            />
            
            <PropertyPolicies maxGuests={property.max_guests} />
          </div>

          {/* Right Column */}
          <div className="lg:col-span-1">
            <PropertyBookingCard 
              pricePerNight={property.price_per_night}
              maxGuests={property.max_guests}
              checkIn={checkIn}
              checkOut={checkOut}
              guests={guests}
              setCheckIn={setCheckIn}
              setCheckOut={setCheckOut}
              setGuests={setGuests}

              slug={slug}
              profile={profile}
              authLoading={authLoading}
              notify={notify}
            />
          </div>
        </div>
      </section>

      <PropertyCarousel 
        properties={allProperties}
        loading={loadingSimilar}
      />
    </div>
  )
}