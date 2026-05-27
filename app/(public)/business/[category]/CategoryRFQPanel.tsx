'use client'

import Link from 'next/link'
import { BUSINESS_CATEGORIES } from '@/lib/constants/business'
import RFQForm from '@/components/business/RFQForm'

interface CategoryRFQPanelProps {
  category: string
  categoryLabel: string
}

export default function CategoryRFQPanel({ category, categoryLabel }: CategoryRFQPanelProps) {
  const related = BUSINESS_CATEGORIES.filter((c) => c.slug !== category).slice(0, 6)

  return (
    <div className="w-72 shrink-0 hidden xl:block">
      <div className="sticky top-20 space-y-4">
        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          <h3 className="font-semibold text-gray-900 text-sm mb-1">
            Find {categoryLabel} Suppliers
          </h3>
          <p className="text-xs text-gray-500 mb-4">
            Post your requirement and verified suppliers will contact you
          </p>
          <RFQForm compact prefillProduct={`${categoryLabel} requirement`} />
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-4">
          <h3 className="font-semibold text-gray-900 text-xs mb-3 uppercase tracking-wide">
            Other Industries
          </h3>
          <div className="flex flex-wrap gap-2">
            {related.map((cat) => (
              <Link
                key={cat.slug}
                href={`/business/${cat.slug}`}
                className="text-xs bg-gray-100 hover:bg-teal-50 hover:text-teal-700 text-gray-700 px-2.5 py-1.5 rounded-full transition-colors"
              >
                {cat.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
