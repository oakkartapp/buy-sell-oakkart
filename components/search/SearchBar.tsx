'use client'

import { useState, useRef, useEffect } from 'react'
import { Search, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils/cn'

interface SearchBarProps {
  placeholder?: string
  className?: string
  size?: 'sm' | 'md' | 'lg'
  onSearch?: (query: string) => void
  defaultValue?: string
}

export default function SearchBar({
  placeholder = 'Search for items, services, businesses...',
  className,
  size = 'md',
  onSearch,
  defaultValue = '',
}: SearchBarProps) {
  const [query, setQuery] = useState(defaultValue)
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    if (onSearch) {
      onSearch(query.trim())
    } else {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`)
    }
  }

  const sizes = {
    sm: { input: 'pl-9 pr-8 py-2 text-sm', icon: 'h-4 w-4 left-2.5', btn: 'text-xs px-3' },
    md: { input: 'pl-10 pr-10 py-2.5 text-sm', icon: 'h-4 w-4 left-3', btn: 'text-sm px-4' },
    lg: { input: 'pl-12 pr-28 py-3.5 text-base', icon: 'h-5 w-5 left-4', btn: 'text-sm px-5' },
  }

  const s = sizes[size]

  return (
    <form onSubmit={handleSubmit} className={cn('relative w-full', className)}>
      <Search
        className={cn(
          'absolute top-1/2 -translate-y-1/2 text-muted pointer-events-none',
          s.icon
        )}
      />
      <input
        ref={inputRef}
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        className={cn(
          'w-full rounded-button border border-border bg-white text-dark placeholder:text-muted',
          'focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary',
          'transition-colors duration-150',
          s.input
        )}
      />
      {query && (
        <button
          type="button"
          onClick={() => setQuery('')}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-gray-100 transition-colors"
          aria-label="Clear search"
        >
          <X className="h-3.5 w-3.5 text-muted" />
        </button>
      )}
      {size === 'lg' && (
        <button
          type="submit"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-primary text-white rounded-pill py-2 px-5 text-sm font-medium hover:bg-primary-600 transition-colors"
        >
          Search
        </button>
      )}
    </form>
  )
}
