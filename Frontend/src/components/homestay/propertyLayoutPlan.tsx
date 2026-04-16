// components/property/PropertyLayoutPlan.tsx
"use client"

import { useState } from "react"
import Image from "next/image"
import { Maximize2, X } from "lucide-react"

type PropertyLayoutPlanProps = {
  imageUrl: string
}

export function PropertyLayoutPlan({ imageUrl }: PropertyLayoutPlanProps) {
  const [showModal, setShowModal] = useState(false)

  return (
    <>
      <h2 className="text-black font-canela text-3xl pb-5 mb-6 border-b border-gray-300 tracking-wider">Layout Plan</h2>
      <div className="bg-[#fafaf7]">
        <div className="relative h-[300px] cursor-pointer group" onClick={() => setShowModal(true)}>
          <Image
            src={imageUrl}
            alt="Property layout plan"
            fill
            className="object-contain bg-gray-50"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors 
                          flex items-center justify-center">
              <span className="bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full font-dmSans
                               text-sm text-gray-700 opacity-0 group-hover:opacity-100 transition-opacity">
              Click to view fullscreen
              </span>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90" onClick={() => setShowModal(false)}>
          <div className="relative w-full max-w-5xl h-[80vh]" onClick={(e) => e.stopPropagation()}>
            <Image
              src={imageUrl}
              alt="Property layout plan"
              fill
              className="object-contain"
            />
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 -right-5 w-10 h-10 bg-white/20 rounded-full flex 
                         items-center justify-center hover:bg-white/40 backdrop-blur-md
                         transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>
      )}
    </>
  )
}