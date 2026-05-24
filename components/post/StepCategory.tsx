'use client'

import { useState } from 'react'
import {
  Armchair,
  Smartphone,
  Laptop,
  Car,
  Home,
  BookOpen,
  Shirt,
  Dumbbell,
  PawPrint,
  Package,
  ChevronRight,
  ChevronDown,
} from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { POSTING_CATEGORIES, type PostingCategorySlug } from '@/lib/constants/dynamicFields'

const CATEGORY_ICONS: Record<PostingCategorySlug, React.FC<{ className?: string }>> = {
  furniture: Armchair,
  mobiles: Smartphone,
  electronics: Laptop,
  vehicles: Car,
  property: Home,
  books: BookOpen,
  fashion: Shirt,
  sports: Dumbbell,
  pets: PawPrint,
  other: Package,
}

interface StepCategoryProps {
  onNext: (data: { category: string; subcategory: string }) => void
}

export default function StepCategory({ onNext }: StepCategoryProps) {
  const [selectedCategory, setSelectedCategory] = useState<PostingCategorySlug | ''>('')
  const [selectedSub, setSelectedSub] = useState('')
  const [mobileExpanded, setMobileExpanded] = useState<PostingCategorySlug | ''>('')

  const currentCategory = POSTING_CATEGORIES.find((c) => c.value === selectedCategory)

  const handleCategoryClick = (slug: PostingCategorySlug) => {
    setSelectedCategory(slug)
    setSelectedSub('')
    setMobileExpanded(mobileExpanded === slug ? '' : slug)
  }

  return (
    <div>
      <h2 className="font-display font-bold text-xl text-gray-900 mb-6">
        What are you selling?
      </h2>

      {/* Desktop: 2-panel layout */}
      <div className="hidden md:grid grid-cols-2 gap-4">
        <div className="space-y-1">
          {POSTING_CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.value]
            return (
              <button
                key={cat.value}
                onClick={() => handleCategoryClick(cat.value)}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all hover:bg-gray-50',
                  selectedCategory === cat.value
                    ? 'bg-primary/5 border border-primary/20'
                    : 'border border-transparent'
                )}
              >
                <div
                  className={cn(
                    'w-9 h-9 rounded-lg flex items-center justify-center shrink-0',
                    cat.color
                  )}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="font-medium text-sm text-gray-800 flex-1">{cat.label}</span>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </button>
            )
          })}
        </div>

        <div>
          {currentCategory ? (
            <div>
              <h3 className="font-semibold text-sm text-gray-700 mb-3">Choose subcategory</h3>
              <div className="space-y-1">
                {currentCategory.subs.map((sub) => (
                  <button
                    key={sub}
                    onClick={() => setSelectedSub(sub)}
                    className={cn(
                      'w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all min-h-[44px]',
                      selectedSub === sub
                        ? 'bg-primary text-white'
                        : 'hover:bg-gray-50 text-gray-700'
                    )}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-gray-400 text-sm">
              ← Select a category
            </div>
          )}
        </div>
      </div>

      {/* Mobile: accordion */}
      <div className="md:hidden space-y-1">
        {POSTING_CATEGORIES.map((cat) => {
          const Icon = CATEGORY_ICONS[cat.value]
          const isOpen = mobileExpanded === cat.value
          return (
            <div key={cat.value}>
              <button
                onClick={() => handleCategoryClick(cat.value)}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all',
                  selectedCategory === cat.value
                    ? 'bg-primary/5 border border-primary/20'
                    : 'border border-transparent hover:bg-gray-50'
                )}
              >
                <div
                  className={cn(
                    'w-9 h-9 rounded-lg flex items-center justify-center shrink-0',
                    cat.color
                  )}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="font-medium text-sm text-gray-800 flex-1">{cat.label}</span>
                <ChevronDown
                  className={cn(
                    'w-4 h-4 text-gray-400 transition-transform duration-200',
                    isOpen && 'rotate-180'
                  )}
                />
              </button>
              {isOpen && (
                <div className="pl-4 pr-2 pb-2 space-y-1">
                  {cat.subs.map((sub) => (
                    <button
                      key={sub}
                      onClick={() => setSelectedSub(sub)}
                      className={cn(
                        'w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium transition-all min-h-[44px]',
                        selectedSub === sub
                          ? 'bg-primary text-white'
                          : 'hover:bg-gray-50 text-gray-700'
                      )}
                    >
                      {sub}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>

      <button
        onClick={() => onNext({ category: selectedCategory, subcategory: selectedSub })}
        disabled={!selectedCategory || !selectedSub}
        className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl mt-6 transition-colors min-h-[44px]"
      >
        Continue →
      </button>
    </div>
  )
}
