// components/property/PropertyInfo.tsx
import { Users, Bed, Bath, Square } from "lucide-react"

type PropertyInfoProps = {
  category: string
  name: string
  description: string
  maxGuests: number
  bedrooms: number
  bathrooms: number
  sqft: number
  images: { id: number; image_url: string; order: number }[]
}

export function PropertyInfo({ 
  category, 
  name, 
  description, 
  maxGuests, 
  bedrooms, 
  bathrooms, 
  sqft,
  images 
}: PropertyInfoProps) {
  return (
    
    <div className="space-y-6">
      <div className="font-canela">

        <h1 className="text-4xl md:text-5xl font-light text-gray-900 mb-4 tracking-wider">
          {name}
        </h1>
      </div>

      {/* Key Features */}
      <div className="flex flex-wrap justify-between items-center 
                      gap-6 py-6 border-y border-gray-300 font-dmSans font-light mb-4">

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-2">
            <Users size={18} className="text-secondary" />
          </div>
          <div className="text-sm text-black">{maxGuests} Max Guests</div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-2">
            <Bed size={18} className="text-secondary" />
          </div>
          <div className="text-sm text-black">{bedrooms} Bedrooms</div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-2">
            <Bath size={18} className="text-secondary" />
          </div>
          <div className="text-sm text-black">{bathrooms} Bathrooms</div>
        </div>

        <div className="flex items-center justify-center gap-3">
          <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-2">
            <Square size={18} className="text-secondary" />
          </div>
          <div className="text-black text-sm">{sqft} ft²</div>
        </div>
      </div>

      {/* Description */}
      <div className="text-gray-700 font-light font-dmSans space-y-5 leading-relaxed text-justify [text-justify:inter-word]">
        {description.split("\n").map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
    </div>
  )
}