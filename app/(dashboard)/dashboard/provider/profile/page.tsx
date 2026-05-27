'use client'

import { useEffect, useMemo, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils/cn'
import { createClient } from '@/lib/supabase/client'
import { SERVICE_CATEGORIES, SERVICE_AREAS_MUMBAI } from '@/lib/constants/services'
import { updateProviderProfile } from '@/app/actions/providers'

const TABS = ['Service Info', 'Location', 'Portfolio'] as const
type Tab = typeof TABS[number]

export default function ProviderProfilePage() {
  const supabase = useMemo(() => createClient(), [])
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [activeTab, setActiveTab] = useState<Tab>('Service Info')
  const [loading, setLoading] = useState(true)

  // Service Info
  const [businessName, setBusinessName] = useState('')
  const [serviceCategory, setServiceCategory] = useState('')
  const [about, setAbout] = useState('')
  const [priceRangeMin, setPriceRangeMin] = useState('')
  const [priceRangeMax, setPriceRangeMax] = useState('')
  const [warrantyText, setWarrantyText] = useState('')

  // Location
  const [city, setCity] = useState('mumbai')
  const [areasServed, setAreasServed] = useState<string[]>([])
  const [whatsapp, setWhatsapp] = useState('')
  const [phone, setPhone] = useState('')
  const [availabilityText, setAvailabilityText] = useState('')
  const [isInstant, setIsInstant] = useState(false)

  useEffect(() => {
    const fetchProfile = async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: { user } } = await (supabase as any).auth.getUser()
      if (!user) return
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data } = await (supabase as any)
        .from('service_providers')
        .select('business_name, service_category, about, price_range_min, price_range_max, warranty_text, city, areas_served, whatsapp, phone, availability_text, is_instant')
        .eq('user_id', user.id)
        .maybeSingle()

      if (data) {
        setBusinessName(data.business_name ?? '')
        setServiceCategory(data.service_category ?? '')
        setAbout(data.about ?? '')
        setPriceRangeMin(data.price_range_min ? String(data.price_range_min) : '')
        setPriceRangeMax(data.price_range_max ? String(data.price_range_max) : '')
        setWarrantyText(data.warranty_text ?? '')
        setCity(data.city ?? 'mumbai')
        setAreasServed(data.areas_served ?? [])
        setWhatsapp(data.whatsapp ?? '')
        setPhone(data.phone ?? '')
        setAvailabilityText(data.availability_text ?? '')
        setIsInstant(data.is_instant ?? false)
      }
      setLoading(false)
    }
    fetchProfile()
  }, [supabase])

  const toggleArea = (area: string) => {
    setAreasServed((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
    )
  }

  const handleSave = () => {
    startTransition(async () => {
      const result = await updateProviderProfile({
        business_name: businessName,
        service_category: serviceCategory,
        about,
        price_range_min: priceRangeMin ? parseInt(priceRangeMin) : undefined,
        price_range_max: priceRangeMax ? parseInt(priceRangeMax) : undefined,
        warranty_text: warrantyText || undefined,
        city,
        areas_served: areasServed,
        whatsapp: whatsapp || undefined,
        phone: phone || undefined,
        availability_text: availabilityText || undefined,
        is_instant: isInstant,
      })
      if (!result.success) {
        toast.error(result.error ?? 'Save failed')
        return
      }
      toast.success('Profile updated!')
      router.push('/dashboard?tab=provider')
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-bold text-2xl text-gray-900">Edit Service Profile</h1>
          <p className="text-sm text-gray-500 mt-1">Changes are visible on your public profile</p>
        </div>
        <button
          onClick={handleSave}
          disabled={isPending}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold text-sm px-4 py-2.5 rounded-xl flex items-center gap-2 transition-colors"
        >
          {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          Save Changes
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-6 w-fit">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              'px-4 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors',
              activeTab === tab ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* ─── Service Info ───────────────────────────────────────────────── */}
      {activeTab === 'Service Info' && (
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Business / Display Name</label>
            <input
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Service Category</label>
            <div className="grid grid-cols-2 gap-2">
              {SERVICE_CATEGORIES.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setServiceCategory(cat.slug)}
                  className={cn(
                    'flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium text-left transition-all',
                    serviceCategory === cat.slug
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                      : 'border-gray-200 text-gray-700 hover:border-gray-300'
                  )}
                >
                  <cat.icon className="w-4 h-4 shrink-0" />
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">About</label>
            <textarea
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              rows={4}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Price Range (₹)</label>
            <div className="flex gap-3 items-center">
              <input type="number" value={priceRangeMin} onChange={(e) => setPriceRangeMin(e.target.value)} placeholder="Min" className="flex-1 border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500" />
              <span className="text-gray-400">to</span>
              <input type="number" value={priceRangeMax} onChange={(e) => setPriceRangeMax(e.target.value)} placeholder="Max" className="flex-1 border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Warranty / Guarantee</label>
            <input type="text" value={warrantyText} onChange={(e) => setWarrantyText(e.target.value)} placeholder="e.g. 30-day service warranty" className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500" />
          </div>
        </div>
      )}

      {/* ─── Location ───────────────────────────────────────────────────── */}
      {activeTab === 'Location' && (
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
            <div className="grid grid-cols-2 gap-2">
              {['Mumbai', 'Pune', 'Delhi', 'Bangalore'].map((c) => (
                <button key={c} type="button" onClick={() => setCity(c.toLowerCase())}
                  className={cn('py-2.5 rounded-xl border text-sm font-medium transition-all', city === c.toLowerCase() ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-gray-200 text-gray-700 hover:border-gray-300')}
                >{c}</button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Areas Served</label>
            <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto">
              {SERVICE_AREAS_MUMBAI.map((area) => (
                <button key={area} type="button" onClick={() => toggleArea(area)}
                  className={cn('px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors', areasServed.includes(area) ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-700 border-gray-300 hover:border-indigo-400')}
                >{area}</button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">WhatsApp</label>
            <div className="flex">
              <span className="inline-flex items-center px-3 border border-r-0 border-gray-300 rounded-l-xl bg-gray-50 text-gray-600 text-sm font-medium">+91</span>
              <input type="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="WhatsApp number" className="flex-1 border border-gray-300 rounded-r-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Availability</label>
            <input type="text" value={availabilityText} onChange={(e) => setAvailabilityText(e.target.value)} placeholder="Mon-Sat, 9am-6pm" className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500" />
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <div onClick={() => setIsInstant((v) => !v)} className={cn('w-10 h-6 rounded-full transition-colors', isInstant ? 'bg-indigo-600' : 'bg-gray-300')}>
              <div className={cn('w-5 h-5 bg-white rounded-full shadow mt-0.5 transition-transform', isInstant ? 'translate-x-[18px]' : 'translate-x-0.5')} />
            </div>
            <span className="text-sm font-medium text-gray-700">Instant booking available</span>
          </label>
        </div>
      )}

      {/* ─── Portfolio ──────────────────────────────────────────────────── */}
      {activeTab === 'Portfolio' && (
        <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-300">
          <p className="font-semibold text-gray-900 mb-2">Portfolio Photos</p>
          <p className="text-sm text-gray-500 mb-4">Photo upload coming soon</p>
          <p className="text-xs text-gray-400">Contact support to upload your work photos</p>
        </div>
      )}
    </div>
  )
}
