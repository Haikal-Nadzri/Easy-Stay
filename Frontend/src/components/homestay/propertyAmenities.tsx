import { useState } from "react"
import { getIconFromName } from "@/lib/icon/iconMap"

type Amenity = {
  id: number
  name: string
}

type PropertyAmenitiesProps = {
  amenities: Amenity[]
  facilities: Amenity[]
}

export function PropertyAmenities({
  amenities,
  facilities,
}: PropertyAmenitiesProps) {
  return (
    <div className="space-y-6">
      {/* Amenities */}
      {amenities && amenities.length > 0 && (
        <div>
          <h1 className="text-black font-canela text-3xl pb-5 pt-6 mb-6 border-b border-gray-300 tracking-wider">
            Amenities
          </h1>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {amenities.map((amenity) => {
              const Icon = getIconFromName(amenity.name)

              return (
                <div
                  key={amenity.id}
                  className="flex items-center gap-3 p-2"
                >
                  <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center text-secondary">
                    <Icon size={18} />
                  </div>
                  <span className="text-black font-dmSans font-light">
                    {amenity.name}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Facilities */}
      {facilities && facilities.length > 0 && (
        <div>
          <h2 className="text-black font-canela text-3xl pt-2 pb-5 mb-6 border-b border-gray-300 tracking-wider">
            Shared Facilities
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {facilities.map((facility) => {
              const Icon = getIconFromName(facility.name)

              return (
                <div
                  key={facility.id}
                  className="flex items-center gap-3 p-2"
                >
                  <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center text-secondary">
                    <Icon size={18} />
                  </div>
                  <span className="text-black font-dmSans font-light">
                    {facility.name}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}