// components/property/PropertyHero.tsx
"use client"

import Image from "next/image"

type PropertyHeroProps = {
  mainImage: string
  propertyName: string
}

export function PropertyHero({ mainImage, propertyName }: PropertyHeroProps) {
  return (
    <section className="relative h-[70vh] bg-gray-900 overflow-hidden">
      {/* Main Image */}
      <div className="absolute inset-0">
        <Image
          src={mainImage}
          alt={propertyName}
          fill
          sizes="100vw"
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30" />
      </div>
    </section>
  )
}