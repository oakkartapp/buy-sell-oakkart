'use client'

import { useEffect, useMemo, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, ArrowLeft, CheckCircle, Globe, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils/cn'
import { createClient } from '@/lib/supabase/client'
import { BUSINESS_CATEGORIES, BUSINESS_TYPES } from '@/lib/constants/business'
import { CITIES } from '@/lib/constants/cities'
import { saveBusinessSetup } from '@/app/actions/business'

const QUICK_CITIES = ['Mumbai', 'Pune', 'Delhi', 'Bangalore']

const STEP_LABELS = ['Business Details', 'Contact & Location', 'Verification']

const CURRENT_YEAR = new Date().getFullYear()
const YEARS = Array.from({ length: CURRENT_YEAR - 1979 }, (_, i) => CURRENT_YEAR - i)

function ProgressBar({ step }: { step: number }) {
  return (
    <div className="mb-8">
      <div className="flex gap-1 mb-3">
        {STEP_LABELS.map((label, i) => (
          <div key={label} className="flex-1 flex flex-col items-center gap-1.5">
            <div
              className={cn(
                'w-full h-1.5 rounded-full transition-all duration-300',
                i + 1 <= step ? 'bg-primary' : 'bg-gray-200'
              )}
            />
            <span
              className={cn(
                'text-[10px] font-medium hidden sm:block',
                i + 1 <= step ? 'text-primary' : 'text-gray-400'
              )}
            >
              {label}
            </span>
          </div>
        ))}
      </div>
      <p className="text-xs text-gray-500 text-right">Step {step} of {STEP_LABELS.length}</p>
    </div>
  )
}

export default function BusinessSetupPage() {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])
  const [isPending, startTransition] = useTransition()
  const [step, setStep] = useState(1)

  // Step 1 — Business details
  const [businessName, setBusinessName] = useState('')
  const [businessType, setBusinessType] = useState('')
  const [category, setCategory] = useState('')
  const [subcategory, setSubcategory] = useState('')
  const [tagline, setTagline] = useState('')
  const [description, setDescription] = useState('')

  // Step 2 — Contact & Location
  const [whatsapp, setWhatsapp] = useState('')
  const [phone, setPhone] = useState('')
  const [website, setWebsite] = useState('')
  const [city, setCity] = useState('')
  const [areasServed, setAreasServed] = useState<string[]>([])
  const [address, setAddress] = useState('')
  const [establishedYear, setEstablishedYear] = useState<number | null>(null)

  // Step 3 — Verification
  const [gstNumber, setGstNumber] = useState('')
  const [gstStatus, setGstStatus] = useState<'idle' | 'verifying' | 'done'>('idle')
  const [isExportReady, setIsExportReady] = useState(false)

  // Pre-fill business name from the freshly-created business_profiles row
  useEffect(() => {
    const prefill = async () => {
      const { user } = await fetch('/api/auth/me', { cache: 'no-store' }).then((r) => r.json())
      if (!user) { router.push('/login'); return }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data } = await (supabase as any)
        .from('business_profiles')
        .select('business_name, city')
        .eq('user_id', user.id)
        .maybeSingle()
      if (data?.business_name) setBusinessName(data.business_name)
      if (data?.city) setCity(data.city)
    }
    prefill()
  }, [supabase, router])

  const cityAreas = CITIES.find((c) => c.slug === city)?.areas ?? []

  const toggleArea = (area: string) => {
    setAreasServed((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
    )
  }

  const simulateGSTVerify = () => {
    if (gstNumber.length !== 15) return
    setGstStatus('verifying')
    setTimeout(() => setGstStatus('done'), 1500)
  }

  const step1Valid =
    businessName.trim().length >= 2 &&
    businessType !== '' &&
    description.trim().length >= 50

  const step2Valid = whatsapp.length === 10 && city !== ''

  const handleSubmit = () => {
    startTransition(async () => {
      try {
        await saveBusinessSetup({
          business_name: businessName,
          business_type: businessType,
          category,
          subcategory,
          tagline,
          description,
          whatsapp,
          phone,
          website,
          city,
          areas_served: areasServed,
          address,
          established_year: establishedYear,
          gst_number: gstStatus === 'done' ? gstNumber : '',
          is_export_ready: isExportReady,
        })
        toast.success('Business profile created!')
        router.push('/dashboard')
      } catch {
        toast.error('Failed to save. Please try again.')
      }
    })
  }

  return (
    <div className="min-h-screen bg-surface flex items-start justify-center py-10 px-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-6">
          <h1 className="font-display font-bold text-2xl text-gray-900">Set Up Your Business</h1>
          <p className="text-sm text-gray-500 mt-1">
            Complete your profile to appear in Oakkart Business search
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-6">
          <ProgressBar step={step} />

          {/* ─── STEP 1: Business Details ─── */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Business Name *
                </label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Sharma Textile Traders"
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 min-h-[44px]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Business Type *
                </label>
                <div className="flex flex-wrap gap-2">
                  {BUSINESS_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setBusinessType(type)}
                      className={cn(
                        'px-3 py-2 rounded-full border text-sm font-medium transition-all min-h-[36px]',
                        businessType === type
                          ? 'border-primary bg-primary/5 text-primary'
                          : 'border-gray-200 text-gray-600 hover:border-gray-300'
                      )}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {BUSINESS_CATEGORIES.map((cat) => (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() => { setCategory(cat.slug); setSubcategory('') }}
                      className={cn(
                        'flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all text-left min-h-[44px]',
                        category === cat.slug
                          ? 'border-primary bg-primary/5 text-primary'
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
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Tagline <span className="text-gray-400 font-normal">(optional)</span>
                </label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => { if (e.target.value.length <= 100) setTagline(e.target.value) }}
                  placeholder="e.g. Trusted cotton exporters since 2005"
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 min-h-[44px]"
                />
                <p className="text-xs text-gray-400 mt-1 text-right">{tagline.length}/100</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  About Your Business *{' '}
                  <span className="text-gray-400 font-normal">(min 50 chars)</span>
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what you do, what you supply, and who your customers are..."
                  rows={4}
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 resize-none"
                />
                <p className={cn('text-xs mt-1 text-right', description.length < 50 && description.length > 0 ? 'text-red-400' : 'text-gray-400')}>
                  {description.length}/500
                </p>
              </div>

              <button
                onClick={() => setStep(2)}
                disabled={!step1Valid}
                className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 min-h-[44px]"
              >
                Save and Continue <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* ─── STEP 2: Contact & Location ─── */}
          {step === 2 && (
            <div className="space-y-5">
              <button
                onClick={() => setStep(1)}
                className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  WhatsApp Business Number *
                </label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 border border-r-0 border-gray-300 rounded-l-xl bg-gray-50 text-gray-600 text-sm font-medium">
                    +91
                  </span>
                  <input
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '')
                      if (val.length <= 10) setWhatsapp(val)
                    }}
                    placeholder="10-digit WhatsApp number"
                    className="flex-1 border border-gray-300 rounded-r-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 min-h-[44px]"
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  Buyers will contact you on this number
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Phone / Landline{' '}
                  <span className="text-gray-400 font-normal">(optional)</span>
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 11))}
                  placeholder="e.g. 02212345678"
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 min-h-[44px]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Website{' '}
                  <span className="text-gray-400 font-normal">(optional)</span>
                </label>
                <input
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://yourbusiness.com"
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 min-h-[44px]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">City *</label>
                <div className="grid grid-cols-2 gap-2">
                  {QUICK_CITIES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => { setCity(c.toLowerCase()); setAreasServed([]) }}
                      className={cn(
                        'py-2.5 rounded-xl border text-sm font-medium transition-all min-h-[44px]',
                        city === c.toLowerCase()
                          ? 'border-primary bg-primary/5 text-primary'
                          : 'border-gray-200 text-gray-700 hover:border-gray-300'
                      )}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {cityAreas.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Areas Served{' '}
                    <span className="text-gray-400 font-normal">(select all that apply)</span>
                  </label>
                  <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
                    {cityAreas.map((area) => (
                      <button
                        key={area.slug}
                        type="button"
                        onClick={() => toggleArea(area.name)}
                        className={cn(
                          'px-3 py-1.5 rounded-full border text-xs font-medium transition-all',
                          areasServed.includes(area.name)
                            ? 'border-primary bg-primary/5 text-primary'
                            : 'border-gray-200 text-gray-600 hover:border-gray-300'
                        )}
                      >
                        {area.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Business Address{' '}
                  <span className="text-gray-400 font-normal">(optional)</span>
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. Shop 12, Dharavi Industrial Estate, Mumbai"
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 min-h-[44px]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Year Established{' '}
                  <span className="text-gray-400 font-normal">(optional)</span>
                </label>
                <select
                  value={establishedYear ?? ''}
                  onChange={(e) => setEstablishedYear(e.target.value ? Number(e.target.value) : null)}
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 min-h-[44px] bg-white"
                >
                  <option value="">Select year</option>
                  {YEARS.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>

              <button
                onClick={() => setStep(3)}
                disabled={!step2Valid}
                className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 min-h-[44px]"
              >
                Save and Continue <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* ─── STEP 3: Verification (optional) ─── */}
          {step === 3 && (
            <div className="space-y-5">
              <button
                onClick={() => setStep(2)}
                className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
                This step is optional — you can complete it later from your dashboard.
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  GST Number{' '}
                  <span className="text-gray-400 font-normal">(optional — adds trust badge)</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={gstNumber}
                    onChange={(e) => {
                      setGstNumber(e.target.value.toUpperCase().slice(0, 15))
                      setGstStatus('idle')
                    }}
                    placeholder="15-character GSTIN"
                    className="flex-1 border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 min-h-[44px] font-mono"
                  />
                  <button
                    type="button"
                    onClick={simulateGSTVerify}
                    disabled={gstNumber.length !== 15 || gstStatus === 'verifying'}
                    className="px-4 py-3 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 text-gray-700 text-sm font-medium rounded-xl transition-colors whitespace-nowrap min-h-[44px]"
                  >
                    {gstStatus === 'verifying' ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : gstStatus === 'done' ? (
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    ) : (
                      'Verify'
                    )}
                  </button>
                </div>
                {gstStatus === 'done' && (
                  <p className="text-xs text-green-700 mt-1.5 flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> GST number submitted for verification
                  </p>
                )}
                <p className="text-xs text-gray-400 mt-1">
                  Verified GST adds a trust badge to your profile
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Export Capability
                </label>
                <button
                  type="button"
                  onClick={() => setIsExportReady(!isExportReady)}
                  className={cn(
                    'w-full flex items-center gap-3 p-4 rounded-xl border transition-all text-left',
                    isExportReady
                      ? 'border-primary bg-primary/5'
                      : 'border-gray-200 hover:border-gray-300'
                  )}
                >
                  <div
                    className={cn(
                      'w-5 h-5 rounded border-2 flex items-center justify-center shrink-0',
                      isExportReady ? 'border-primary bg-primary' : 'border-gray-300'
                    )}
                  >
                    {isExportReady && <CheckCircle className="w-3.5 h-3.5 text-white" />}
                  </div>
                  <div>
                    <p className="font-medium text-sm text-gray-900 flex items-center gap-1.5">
                      <Globe className="w-4 h-4 text-blue-500" />
                      We are export-ready
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Adds an &quot;Export Ready&quot; badge visible to international buyers
                    </p>
                  </div>
                </button>
              </div>

              <div className="pt-2 space-y-2">
                <button
                  onClick={handleSubmit}
                  disabled={isPending}
                  className="w-full bg-primary hover:bg-primary/90 disabled:opacity-70 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 min-h-[44px]"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Saving...
                    </>
                  ) : (
                    <>
                      Complete Setup <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isPending}
                  className="w-full text-gray-500 text-sm hover:text-gray-700 py-2"
                >
                  Skip for now — add later in dashboard
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
