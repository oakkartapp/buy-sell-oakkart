'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils/cn'
import LeadCard, { type LeadData } from '@/components/dashboard/LeadCard'

type TabKey = 'All' | 'Open' | 'Archived'

interface LeadsClientProps {
  leads: LeadData[]
  subscription: string
}

export default function LeadsClient({ leads, subscription }: LeadsClientProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('All')

  const filtered = leads.filter((lead) => {
    if (activeTab === 'All') return true
    if (activeTab === 'Open') return lead.status === 'open'
    if (activeTab === 'Archived') return lead.status === 'closed'
    return true
  })

  const countFor = (tab: TabKey) => {
    if (tab === 'All') return leads.length
    if (tab === 'Open') return leads.filter((l) => l.status === 'open').length
    return leads.filter((l) => l.status === 'closed').length
  }

  return (
    <div>
      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-5 w-fit">
        {(['All', 'Open', 'Archived'] as TabKey[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              'px-4 py-1.5 rounded-lg text-sm font-medium transition-colors',
              activeTab === tab
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            )}
          >
            {tab}
            <span className="ml-1.5 text-xs">({countFor(tab)})</span>
          </button>
        ))}
      </div>

      {/* Lead cards */}
      {(() => {
        const blurredIds = new Set(
          subscription === 'free' ? leads.slice(5).map((l) => l.id) : []
        )
        return filtered.map((lead) => (
          <LeadCard
            key={lead.id}
            lead={lead}
            isBlurred={blurredIds.has(lead.id)}
          />
        ))
      })()}

      {filtered.length === 0 && (
        <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
          <p className="text-gray-500 text-sm">
            No {activeTab.toLowerCase()} leads
          </p>
        </div>
      )}
    </div>
  )
}
