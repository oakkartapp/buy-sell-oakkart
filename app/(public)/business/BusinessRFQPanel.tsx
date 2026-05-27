'use client'

import Link from 'next/link'
import { BUSINESS_CATEGORIES } from '@/lib/constants/business'
import RFQForm from '@/components/business/RFQForm'

export default function BusinessRFQPanel() {
  return (
    <div className="w-72 shrink-0 hidden xl:block">
      <div className="sticky top-20 space-y-4">
        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          <h3 className="font-semibold text-gray-900 text-sm mb-1">
            Post Your Requirement
          </h3>
          <p className="text-xs text-gray-500 mb-4">
            Tell us what you need — verified suppliers will contact you
          </p>
          <RFQForm />
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-4">
          <h3 className="font-semibold text-gray-900 text-xs mb-3 uppercase tracking-wide">
            Browse Industries
          </h3>
          <div className="flex flex-wrap gap-2">
            {BUSINESS_CATEGORIES.map((cat) => (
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
