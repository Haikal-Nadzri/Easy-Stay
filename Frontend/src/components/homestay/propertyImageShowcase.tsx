// components/property/PropertyImageShowcase.tsx
"use client"

import { useState } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight, X } from "lucide-react"

type PropertyImageShowcaseProps = {
  images: { id: number; image_url: string; order: number }[]
  propertyName: string
}

export function PropertyImageShowcase({ images, propertyName }: PropertyImageShowcaseProps) {
  const [selectedImage, setSelectedImage] = useState(images[0]?.image_url)
  const [currentPage, setCurrentPage] = useState(0)
  const [showModal, setShowModal] = useState(false)
  const [modalImageIndex, setModalImageIndex] = useState(0)

  const sortedImages = [...images].sort((a, b) => a.order - b.order)
  const imagesPerPage = 3
  const totalPages = Math.ceil(sortedImages.length / imagesPerPage)

  const currentImages = sortedImages.slice(
    currentPage * imagesPerPage,
    (currentPage + 1) * imagesPerPage
  )

  const nextPage = () => {
    setCurrentPage((prev) => (prev + 1) % totalPages)
  }

  const prevPage = () => {
    setCurrentPage((prev) => (prev - 1 + totalPages) % totalPages)
  }

  const openModal = (index: number) => {
    setModalImageIndex(index)
    setShowModal(true)
  }

  const nextModalImage = () => {
    setModalImageIndex((prev) => (prev + 1) % sortedImages.length)
  }

  const prevModalImage = () => {
    setModalImageIndex((prev) => (prev - 1 + sortedImages.length) % sortedImages.length)
  }

  const handleThumbnailClick = (imageUrl: string, index: number) => {
    setSelectedImage(imageUrl)
    // Calculate which page this thumbnail belongs to
    const page = Math.floor(index / imagesPerPage)
    setCurrentPage(page)
  }

  return (
    <>
      <h1 className="text-black font-canela text-3xl pt-5 pb-5 border-b border-gray-300 tracking-wider">House Gallery</h1>

      <div className="bg-[#fafaf7] overflow-hidden">

        {/* Main Display Image */}
        <div 
          className="relative h-[600px] bg-gray-100 cursor-pointer group mt-2"
          onClick={() => openModal(sortedImages.findIndex(img => img.image_url === selectedImage))}
        >
        <Image
          src={selectedImage}
          alt={propertyName}
          fill
          sizes="100vw"
          priority
          className="object-cover"
        />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors 
                          flex items-center justify-center">
            <span className="bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full font-dmSans
                             text-sm text-gray-700 opacity-0 group-hover:opacity-100 transition-opacity">
              Click to view fullscreen
            </span>
          </div>
        </div>

        {/* Thumbnail Navigation */}
        <div className="border-t border-gray-200 p-4">
          <div className="flex items-center justify-between gap-4">
            {/* Previous Button */}
            <button
              onClick={prevPage}
              disabled={totalPages <= 1}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                totalPages > 1
                  ? 'bg-gray-100 text-gray-700 hover:bg-amber-100 hover:text-secondary'
                  : 'bg-gray-50 text-gray-300 cursor-not-allowed'
              }`}
            >
              <ChevronLeft size={18} />
            </button>

            {/* Thumbnails */}
            <div className="flex-1 flex justify-center gap-4">
              {currentImages.map((image, index) => {
                const actualIndex = currentPage * imagesPerPage + index
                return (
                  <button
                    key={image.id}
                    onClick={() => handleThumbnailClick(image.image_url, actualIndex)}
                    className={`relative flex-1 max-w-[120px] aspect-square overflow-hidden transition-all ${
                      selectedImage === image.image_url
                        ? 'ring-2 ring-secondary scale-105 shadow-lg'
                        : 'opacity-70 hover:opacity-100 hover:scale-105'
                    }`}
                  >
                  <Image
                    src={image.image_url}
                    alt={`${propertyName} ${actualIndex + 1}`}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                  </button>
                )
              })}
            </div>

            {/* Next Button */}
            <button
              onClick={nextPage}
              disabled={totalPages <= 1}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                totalPages > 1
                  ? 'bg-gray-100 text-gray-700 hover:bg-amber-100 hover:text-secondary'
                  : 'bg-gray-50 text-gray-300 cursor-not-allowed'
              }`}
            >
              <ChevronRight size={18} />
            </button>
          </div>

          {/* Page Indicator */}
          {totalPages > 1 && (
            <div className="flex justify-center mt-3 gap-1">
              {Array.from({ length: totalPages }).map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentPage(index)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    currentPage === index
                      ? 'w-6 bg-secondary'
                      : 'bg-gray-300 hover:bg-secondary'
                  }`}
                />
              ))}
            </div>
          )}

          {/* Image Counter */}
          <div className="text-center mt-2 text-sm text-gray-500 font-dmSans font-light">
            {sortedImages.findIndex(img => img.image_url === selectedImage) + 1} of {sortedImages.length} images
          </div>
        </div>
      </div>

      {/* Fullscreen Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90" onClick={() => setShowModal(false)}>
          <div className="relative w-full max-w-6xl h-[80vh] mx-4" onClick={(e) => e.stopPropagation()}>
          <Image
            src={sortedImages[modalImageIndex].image_url}
            alt={`${propertyName} ${modalImageIndex + 1}`}
            fill
            sizes="100vw"
            className="object-contain"
          />

            {/* Navigation */}
            <button
              onClick={prevModalImage}
              className="absolute left-4 top-1/2 -translate-y-1/2 
                         w-10 h-10 bg-white/20 backdrop-blur-md rounded-full 
                         flex items-center justify-center text-white hover:bg-white/40 transition-colors"
            >
              <ChevronLeft size={24} />
            </button>
            <button
              onClick={nextModalImage}
              className="absolute right-4 top-1/2 -translate-y-1/2 
                         w-10 h-10 bg-white/20 backdrop-blur-md rounded-full 
                         flex items-center justify-center text-white hover:bg-white/40 transition-colors"
            >
              <ChevronRight size={24} />
            </button>

            {/* Close button */}
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 w-10 h-10 bg-white/20 
                         backdrop-blur-md rounded-full flex items-center justify-center 
                         text-white hover:bg-white/40 transition-colors"
            >
              <X size={20} />
            </button>

            {/* Counter */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-md px-4 py-2 rounded-full text-white text-sm">
              {modalImageIndex + 1} / {sortedImages.length}
            </div>
          </div>
        </div>
      )}
    </>
  )
}