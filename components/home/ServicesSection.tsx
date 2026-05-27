'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, LayoutGrid, ChevronDown, ChevronUp } from 'lucide-react'
import { SERVICE_CATEGORIES, SERVICE_GROUPS } from '@/lib/constants/services'

export default function ServicesSection() {
  const [expanded, setExpanded] = useState(false)

  const visibleGroups = expanded ? SERVICE_GROUPS : SERVICE_GROUPS.slice(0, 2)

  return (
    <section id="services-section" style={{ backgroundColor: '#F8F9FA' }} className="py-10 md:py-14">
      <div className="container-page">

        {/* ── Section header ───────────────────────────────────────── */}
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-3">
            <div className="w-[3px] h-8 bg-indigo-500 rounded-full shrink-0" />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-bold text-xl text-gray-900">Oakkart Services</h2>
                <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-semibold px-2 py-0.5 rounded-full">
                  B2C
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-0.5">Hire trusted local professionals</p>
            </div>
          </div>
          <Link
            href="/services"
            className="text-sm text-indigo-600 font-semibold hover:underline flex items-center gap-1 whitespace-nowrap shrink-0 mt-1"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* ── Category icons row ───────────────────────────────────── */}
        <div className="flex gap-6 overflow-x-auto scrollbar-hide py-5">
          {SERVICE_CATEGORIES.slice(0, 8).map((cat) => (
            <Link key={cat.slug} href={`/services/${cat.slug}`} className="flex-shrink-0 group">
              <div className="flex flex-col items-center gap-2 min-w-fit">
                <div className="w-14 h-14 rounded-full bg-gray-100 border border-gray-300 group-hover:bg-indigo-50 group-hover:border-indigo-400 group-hover:scale-110 flex items-center justify-center transition-all duration-200">
                  <cat.icon className="w-6 h-6 text-gray-500 group-hover:text-indigo-600 transition-colors duration-200" />
                </div>
                <span className="text-xs text-gray-600 group-hover:text-gray-900 font-medium whitespace-nowrap transition-colors">
                  {cat.label}
                </span>
                <span className="text-[10px] text-gray-400 -mt-1.5">{cat.time}</span>
              </div>
            </Link>
          ))}

          {/* View All */}
          <Link href="/services" className="flex-shrink-0 group">
            <div className="flex flex-col items-center gap-2 min-w-fit">
              <div className="w-14 h-14 rounded-full bg-indigo-600/5 border border-indigo-200 group-hover:bg-indigo-600/10 group-hover:border-indigo-400 group-hover:scale-110 flex items-center justify-center transition-all duration-200">
                <LayoutGrid className="w-6 h-6 text-indigo-600" />
              </div>
              <span className="text-xs text-indigo-600 font-semibold whitespace-nowrap">View All</span>
            </div>
          </Link>
        </div>

        {/* ── Service group cards ───────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleGroups.map((group) => {
            const groupCats = group.services
              .map((slug) => SERVICE_CATEGORIES.find((c) => c.slug === slug))
              .filter((c): c is NonNullable<typeof c> => c != null)
              .slice(0, 2)

            if (groupCats.length === 0) return null

            return (
              <div
                key={group.title}
                className="bg-white rounded-xl border border-gray-300 overflow-hidden hover:shadow-md transition-all duration-200"
              >
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
                  <h3 className="font-bold text-sm text-gray-900">{group.title}</h3>
                  <Link
                    href={groupCats[0] ? `/services/${groupCats[0].slug}` : '/services'}
                    className="text-xs text-indigo-600 font-semibold hover:underline flex items-center gap-1"
                  >
                    See all <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>

                <div className="grid grid-cols-2 divide-x divide-gray-200">
                  {groupCats.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/services/${cat.slug}`}
                      className="flex flex-col items-center px-2.5 pt-3 pb-2.5 hover:bg-gray-50 transition-colors group"
                    >
                      <div className="w-full aspect-[3/2] rounded-lg bg-gradient-to-br from-indigo-50 to-slate-100 flex items-center justify-center mb-2 group-hover:from-indigo-100 group-hover:to-indigo-50 transition-all overflow-hidden">
                        <cat.icon className="w-9 h-9 text-indigo-400 group-hover:text-indigo-600 transition-colors duration-200" />
                      </div>
                      <span className="text-xs text-gray-800 font-medium text-center leading-tight">
                        {cat.label}
                      </span>
                      <span className="text-[10px] text-gray-400 mt-0.5 font-normal">{cat.time}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )
          })}
        </div>

        {/* ── Section CTA ───────────────────────────────────────────── */}
        <div className="mt-8 text-center">
          <button
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-2 border border-indigo-300 text-indigo-700 bg-white hover:bg-indigo-50 font-semibold text-sm px-8 py-3 rounded-xl transition-all duration-200"
          >
            {expanded ? (
              <>Show Less <ChevronUp className="w-4 h-4" /></>
            ) : (
              <>Find Services Near You <ChevronDown className="w-4 h-4" /></>
            )}
          </button>
        </div>

      </div>
    </section>
  )
}
