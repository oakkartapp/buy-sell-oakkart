import { redirect } from 'next/navigation'
import Link from 'next/link'
import { MessageSquare, Lock } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import LeadsClient from './LeadsClient'

export const dynamic = 'force-dynamic'

export default async function LeadsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login?redirect=/dashboard/leads')

  const [leadsRes, profileRes] = await Promise.all([
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any)
      .from('leads')
      .select(
        'id, requirement_title, requirement_description, buyer_name, buyer_whatsapp, city, area, created_at, status'
      )
      .contains('matched_providers', [user.id])
      .order('created_at', { ascending: false }),

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any)
      .from('seller_profiles')
      .select('subscription_tier')
      .eq('user_id', user.id)
      .maybeSingle(),
  ])

  const leads = (leadsRes.data ?? []) as Array<{
    id: string
    requirement_title: string
    requirement_description: string | null
    buyer_name: string | null
    buyer_whatsapp: string | null
    city: string
    area: string | null
    created_at: string
    status: string
  }>

  const subscription =
    (profileRes.data as { subscription_tier: string } | null)?.subscription_tier ?? 'free'

  // Redact contact details server-side for free-tier leads beyond index 5
  const sanitizedLeads =
    subscription === 'free'
      ? leads.map((lead, index) =>
          index >= 5 ? { ...lead, buyer_whatsapp: null, buyer_name: null } : lead
        )
      : leads

  if (sanitizedLeads.length === 0) {
    return (
      <div>
        <div className="mb-6">
          <h1 className="font-display font-bold text-2xl text-gray-900">Leads</h1>
          <p className="text-sm text-gray-500 mt-1">
            Buyer enquiries matched to your listings
          </p>
        </div>
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
          <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="font-semibold text-gray-700 mb-2">No leads yet</h3>
          <p className="text-sm text-gray-500 max-w-xs mx-auto">
            Leads appear when buyers post requirements that match your listings or category
          </p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display font-bold text-2xl text-gray-900">Leads</h1>
        <p className="text-sm text-gray-500 mt-1">Buyer enquiries matched to your listings</p>
      </div>

      {subscription === 'free' && leads.length > 5 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 mb-5 flex items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-sm text-gray-900 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              {leads.length - 5} leads are locked
            </p>
            <p className="text-xs text-gray-600 mt-0.5">
              Upgrade to Pro to see all leads and get instant WhatsApp alerts
            </p>
          </div>
          <Link
            href="/dashboard/profile#subscription"
            className="bg-amber-500 hover:bg-amber-600 text-white font-semibold text-sm px-4 py-2 rounded-xl transition-colors whitespace-nowrap"
          >
            Upgrade
          </Link>
        </div>
      )}

      <LeadsClient leads={sanitizedLeads} subscription={subscription} />
    </div>
  )
}
