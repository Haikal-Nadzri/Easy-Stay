// hooks/useClientPagination.ts
import { useState, useMemo } from "react"

interface UseClientPaginationProps<T> {
  data: T[]
  pageSize?: number
  initialPage?: number
}

interface UseClientPaginationReturn<T> {
  currentData: T[]
  currentPage: number
  totalPages: number
  totalItems: number
  pageSize: number
  setCurrentPage: (page: number) => void
  nextPage: () => void
  prevPage: () => void
  goToPage: (page: number) => void
}

export function useClientPagination<T>({
  data,
  pageSize = 20,
  initialPage = 1
}: UseClientPaginationProps<T>): UseClientPaginationReturn<T> {
  const [currentPage, setCurrentPage] = useState(initialPage)
  
  // Calculate pagination values
  const totalItems = data.length
  const totalPages = Math.ceil(totalItems / pageSize)
  
  // Get current page data
  const currentData = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    const end = start + pageSize
    return data.slice(start, end)
  }, [data, currentPage, pageSize])
  
  // Reset to page 1 if current page becomes invalid
  useMemo(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(1)
    }
  }, [currentPage, totalPages])
  
  const nextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1)
    }
  }
  
  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1)
    }
  }
  
  const goToPage = (page: number) => {
    const pageNumber = Math.max(1, Math.min(page, totalPages))
    setCurrentPage(pageNumber)
  }
  
  return {
    currentData,
    currentPage,
    totalPages,
    totalItems,
    pageSize,
    setCurrentPage: goToPage,
    nextPage,
    prevPage,
    goToPage
  }
}