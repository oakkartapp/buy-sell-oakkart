'use client'

import { useTransition } from 'react'
import { MapPin, User, MessageCircle, Lock } from 'lucide-react'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils/cn'
import { timeAgo } from '@/lib/utils/formatDate'
import { archiveLead } from '@/app/actions/leads'

export interface LeadData {
  id: string
  requirement_title: string
  requirement_description: string | null
  buyer_name: string | null
  buyer_whatsapp: string | null
  city: string
  area: string | null
  created_at: string
  status: string
}

interface LeadCardProps {
  lead: LeadData
  isBlurred?: boolean
}

export default function LeadCard({ lead, isBlurred = false }: LeadCardProps) {
  const [isPending, startTransition] = useTransition()

  const handleArchive = () => {
    startTransition(async () => {
      try {
        await archiveLead(lead.id)
        toast.success('Lead archived.')
      } catch {
        toast.error('Failed to archive lead.')
      }
    })
  }

  return (
    <div
      className={cn(
        'bg-white rounded-2xl border border-gray-200 p-5 mb-3 hover:shadow-md transition-all',
        isBlurred && 'relative overflow-hidden'
      )}
    >
      {isBlurred && (
        <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-10">
          <div className="text-center">
            <Lock className="w-6 h-6 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600 font-medium">Upgrade to unlock</p>
          </div>
        </div>
      )}

      <div className="flex items-start gap-4">
        <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center shrink-0">
          <User className="w-5 h-5 text-gray-500" />
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm text-gray-900">
            {lead.buyer_name || 'Anonymous Buyer'}
          </p>
          <p className="text-sm text-gray-700 mt-1 leading-snug">
            &ldquo;{lead.requirement_title}&rdquo;
          </p>
          {lead.requirement_description && (
            <p className="text-xs text-gray-500 mt-1 line-clamp-2">
              {lead.requirement_description}
            </p>
          )}
          <div className="flex items-center gap-3 mt-2">
            <span className="text-xs text-gray-500 flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {lead.city}
              {lead.area && ` · ${lead.area}`}
            </span>
            <span className="text-xs text-gray-400">{timeAgo(lead.created_at)}</span>
          </div>
        </div>

        <div className="flex flex-col gap-2 shrink-0">
          {lead.buyer_whatsapp && (
            <a
              href={`https://wa.me/${lead.buyer_whatsapp}?text=${encodeURIComponent(
                `Hi! I saw your requirement on Oakkart for "${lead.requirement_title}". I can help!`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#25D366] hover:bg-[#20BD5C] text-white text-xs font-semibold px-3 py-2 rounded-lg flex items-center gap-1 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp
            </a>
          )}
          <button
            onClick={handleArchive}
            disabled={isPending}
            className="text-xs text-gray-500 hover:text-gray-700 text-center disabled:opacity-50"
          >
            {isPending ? 'Archiving...' : 'Archive'}
          </button>
        </div>
      </div>
    </div>
  )
}
