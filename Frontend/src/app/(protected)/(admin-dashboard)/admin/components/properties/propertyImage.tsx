// components/PropertyImage.tsx
import { useState } from 'react'
import { Home, Image as ImageIcon } from 'lucide-react'

type PropertyImageProps = {
  src?: string
  alt: string
  className?: string
}

export default function PropertyImage({ src, alt, className = "" }: PropertyImageProps) {
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(true)

  if (!src || error) {
    return (
      <div className={`${className} bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center`}>
        <Home size={18} className="text-gray-600" />
      </div>
    )
  }

  return (
    <div className={`${className} relative overflow-hidden`}>
      {loading && (
        <div className="absolute inset-0 bg-gray-100 animate-pulse flex items-center justify-center">
          <ImageIcon size={18} className="text-gray-400" />
        </div>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className={`w-full h-full object-cover transition-opacity duration-300 ${loading ? 'opacity-0' : 'opacity-100'}`}
        loading="lazy"
        onLoad={() => setLoading(false)}
        onError={() => {
          setError(true)
          setLoading(false)
        }}
      />
    </div>
  )
}