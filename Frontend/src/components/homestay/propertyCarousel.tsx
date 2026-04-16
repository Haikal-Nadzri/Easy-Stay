// components/property/PropertyCarousel.tsx
"use client"

import { useEffect, useCallback, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import useEmblaCarousel from 'embla-carousel-react'
import Autoplay from 'embla-carousel-autoplay'
import { ChevronLeft, ChevronRight, Bed, Bath, Users, Loader2 } from "lucide-react"

type Property = {
  id: number
  slug: string
  name: string
  main_image: string | null
  category: string
  bedrooms: number
  bathrooms: number
  max_guests: number
  price_per_night: string
}

type PropertyCarouselProps = {
  properties: Property[]
  loading: boolean
}

export function PropertyCarousel({ properties, loading }: PropertyCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { 
      loop: true,
      align: 'start',
      skipSnaps: false,
      dragFree: false
    },
    [Autoplay({ delay: 4000, stopOnInteraction: true, stopOnMouseEnter: true})]
  )

  const [selectedIndex, setSelectedIndex] = useState(0)
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([])

  const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi])
  const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi])

  const onSelect = useCallback(() => {
    if (!emblaApi) return
    setSelectedIndex(emblaApi.selectedScrollSnap())
  }, [emblaApi])

  useEffect(() => {
    if (!emblaApi) return
    onSelect()
    setScrollSnaps(emblaApi.scrollSnapList())
    emblaApi.on('select', onSelect)
    emblaApi.on('reInit', onSelect)
  }, [emblaApi, onSelect])

  if (loading) {
    return (
      <section className="bg-gray-50 py-16 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-light text-gray-900 mb-8">Explore More Properties</h2>
          <div className="flex justify-center py-12">
            <Loader2 size={32} className="animate-spin text-amber-800" />
          </div>
        </div>
      </section>
    )
  }

  if (properties.length === 0) {
    return null
  }

  return (
    <section className="bg-white py-16 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl text-gray-900 mb-8 font-canela tracking-wider mr-10">Explore More Properties</h2>
        
        <div className="relative">
          <div className="overflow-hidden" ref={emblaRef}>
            <div className="flex mb-3">
              {properties.map((property) => (
                <div key={property.id} className="flex-[0_0_100%] sm:flex-[0_0_50%] lg:flex-[0_0_33.333%] min-w-0 pl-4 first:pl-0">
                  <Link 
                    href={`/homestay/${property.slug}`}
                    className="group block bg-white rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-all duration-500 mx-2"
                  >
                    <div className="relative h-64 overflow-hidden">
                      {property.main_image ? (
                        <Image
                          src={property.main_image}
                          alt={property.name}
                          fill
                          sizes="
                            (max-width: 640px) 100vw,
                            (max-width: 1024px) 50vw,
                            33vw
                          "
                          className="object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-200 flex items-center justify-center font-dmSans">
                          <span className="text-gray-400">No image</span>
                        </div>
                      )}
                      <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 
                                      rounded-full text-sm font-medium text-secondary font-dmSans">
                        {property.category}
                      </div>
                    </div>
                    
                    <div className="p-5">
                      <h3 className="text-2xl tracking-wider font-canela text-black mb-2 group-hover:text-secondary transition-colors line-clamp-1">
                        {property.name}
                      </h3>
                      
                      <div className="flex items-center gap-4 text-sm text-gray-600 mb-3 font-dmSans">
                        <div className="flex items-center gap-1">
                          <Bed size={14} />
                          <span>{property.bedrooms} beds</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Bath size={14} />
                          <span>{property.bathrooms} baths</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Users size={14} />
                          <span>{property.max_guests} guests</span>
                        </div>
                      </div>
                      
                      <div className="flex justify-between items-center group">
                        <div className="">
                          <span className="text-2xl font-light text-secondary font-canela tracking-wider">
                            RM {property.price_per_night}
                          </span>
                          <span className="text-gray-500 text-sm font-dmSans"> / night</span>
                        </div>

                        <span className="flex items-center gap-1 text-secondary font-canela tracking-wider">
                          View Details
                          <span className="animate-pulseHorizontal">
                            →
                          </span>
                        </span>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>

          {/* Carousel Controls */}
          {properties.length > 3 && (
            <>
              <button
                onClick={scrollPrev}
                className="absolute -left-12 top-1/2 -translate-y-1/2 w-10 h-10 bg-gray-100 
                           rounded-full shadow-lg flex items-center justify-center text-black
                           hover:text-secondary hover:bg-amber-100 hover:border-amber-100 transition-all z-10"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={scrollNext}
                className="absolute -right-12 top-1/2 -translate-y-1/2 w-10 h-10 bg-gray-100 border border-gray-200
                           rounded-full shadow-lg flex items-center justify-center text-black
                           hover:text-secondary hover:bg-amber-100 hover:border-amber-100 transition-all z-10"
              >
                <ChevronRight size={20} />
              </button>

              {/* Dots Navigation */}
              <div className="flex justify-center gap-2 mt-6">
                {scrollSnaps.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => emblaApi?.scrollTo(index)}
                    className={`w-2 h-2 rounded-full transition-all ${
                      index === selectedIndex 
                        ? 'w-6 bg-secondary' 
                        : 'bg-gray-300 hover:bg-secondary'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  )
}