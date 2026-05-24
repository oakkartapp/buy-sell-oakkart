'use client'

import { useState } from 'react'
import { Suspense } from 'react'
import FilterSidebar, { FilterFAB } from '@/components/search/FilterSidebar'
import Modal from '@/components/ui/Modal'

interface SearchPageClientProps {
  resultCount: number
  activeFilterCount: number
}

export default function SearchPageClient({ resultCount, activeFilterCount }: SearchPageClientProps) {
  const [drawerOpen, setDrawerOpen] = useState(false)

  return (
    <>
      <FilterFAB onClick={() => setDrawerOpen(true)} activeCount={activeFilterCount} />

      <Modal open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Filters">
        <Suspense fallback={null}>
          <FilterSidebar
            onClose={() => setDrawerOpen(false)}
            resultCount={resultCount}
          />
        </Suspense>
      </Modal>
    </>
  )
}
