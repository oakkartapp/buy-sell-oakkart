import Link from 'next/link'
import { MessageSquare, User, MessageCircle, MapPin } from 'lucide-react'
import { timeAgo } from '@/lib/utils/formatDate'

export interface RecentLeadData {
  id: string
  requirement_title: string
  buyer_whatsapp: string | null
  city: string
  created_at: string
  status: string
}

interface RecentLeadsProps {
  leads: RecentLeadData[]
}

export default function RecentLeads({ leads }: RecentLeadsProps) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <h2 className="font-display font-semibold text-base text-gray-900">Recent Leads</h2>
        {leads.length > 0 && (
          <Link href="/dashboard/leads" className="text-sm text-primary font-medium hover:underline">
            View All →
          </Link>
        )}
      </div>

      {leads.length === 0 ? (
        <div className="text-center py-12">
          <MessageSquare className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="font-medium text-gray-600 text-sm">No leads yet</p>
          <p className="text-xs text-gray-500 mt-1">
            Leads appear when buyers enquire about your listings
          </p>
        </div>
      ) : (
        <div className="divide-y divide-gray-100">
          {leads.map((lead) => (
            <div key={lead.id} className="px-5 py-4 flex items-start gap-3">
              <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                <User className="w-4 h-4 text-gray-500" />
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-800 leading-snug">{lead.requirement_title}</p>
                <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                  <MapPin className="w-3 h-3 shrink-0" />
                  {lead.city} · {timeAgo(lead.created_at)}
                </p>
              </div>

              {lead.buyer_whatsapp && (
                <a
                  href={`https://wa.me/${lead.buyer_whatsapp}?text=${encodeURIComponent(
                    `Hi! I saw your requirement on Oakkart. I can help with: ${lead.requirement_title}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#25D366] hover:bg-[#20BD5C] text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors shrink-0 flex items-center gap-1"
                >
                  <MessageCircle className="w-3 h-3" />
                  Reply
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
