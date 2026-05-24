'use client'

import { useState, useEffect } from 'react'
import { CITIES, DEFAULT_CITY } from '@/lib/constants/cities'
import type { CityData } from '@/lib/constants/cities'

const STORAGE_KEY = 'oakkart_city'

export function useLocation() {
  const [selectedCity, setSelectedCity] = useState<CityData>(DEFAULT_CITY)

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const found = CITIES.find((c) => c.slug === stored)
      if (found) setSelectedCity(found)
    }
  }, [])

  const changeCity = (citySlug: string) => {
    const found = CITIES.find((c) => c.slug === citySlug)
    if (found) {
      setSelectedCity(found)
      localStorage.setItem(STORAGE_KEY, citySlug)
    }
  }

  return { selectedCity, changeCity, cities: CITIES }
}
