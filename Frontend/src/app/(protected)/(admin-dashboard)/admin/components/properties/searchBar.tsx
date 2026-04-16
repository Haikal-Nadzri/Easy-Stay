"use client"

import { Search } from "lucide-react"

type SearchBarProps = {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export default function SearchBar({ value, onChange, placeholder = "Search..." }: SearchBarProps) {
  return (
    <div className="relative w-full sm:w-96">
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full pl-10 pr-4 bg-white border text-black
                   border-black/15 bg-black/5 rounded-lg text-sm outline-none 
                   focus:border-black/25 focus:ring-2 focus:ring-black/10 transition-all placeholder:text-gray-400"
      />
    </div>
  )
}