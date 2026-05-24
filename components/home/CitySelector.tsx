'use client'

import { useState } from 'react'
import Link from 'next/link'
import { MapPin } from 'lucide-react'
import { CITIES } from '@/lib/constants/cities'
import { cn } from '@/lib/utils/cn'

export default function CitySelector() {
  const [activeCity, setActiveCity] = useState('mumbai')

  return (
    <section className="section bg-surface border-t border-border">
      <div className="container-page">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-display font-bold text-dark flex items-center justify-center gap-2">
            <MapPin className="h-6 w-6 text-primary" />
            Available Cities
          </h2>
          <p className="text-muted text-sm mt-1">
            Oakkart is live in 4 cities and expanding
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {CITIES.map((city) => (
            <button
              key={city.slug}
              onClick={() => setActiveCity(city.slug)}
              className={cn(
                'px-5 py-2.5 rounded-button text-sm font-medium border transition-all',
                activeCity === city.slug
                  ? 'bg-primary text-white border-primary shadow-sm'
                  : 'bg-white text-dark border-border hover:border-primary hover:text-primary'
              )}
            >
              {city.name}
            </button>
          ))}
        </div>

        {CITIES.map((city) => (
          <div
            key={city.slug}
            className={cn(
              'transition-opacity duration-200',
              activeCity === city.slug ? 'block' : 'hidden'
            )}
          >
            <div className="text-center mb-4">
              <h3 className="font-display font-semibold text-dark">{city.name}, {city.state}</h3>
              <p className="text-sm text-muted">{city.areas.length} areas covered</p>
            </div>
            <div className="flex flex-wrap justify-center gap-2 max-w-2xl mx-auto">
              {city.areas.map((area) => (
                <Link
                  key={area.slug}
                  href={`/market?city=${city.slug}&area=${area.slug}`}
                  className="text-sm text-muted bg-white border border-border hover:border-primary hover:text-primary px-3 py-1.5 rounded-pill transition-colors"
                >
                  {area.name}
                </Link>
              ))}
            </div>
            <div className="text-center mt-6">
              <Link
                href={`/${city.slug}`}
                className="inline-flex items-center gap-2 text-primary font-medium text-sm hover:underline"
              >
                Browse all listings in {city.name} →
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
