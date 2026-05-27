'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, ArrowLeft, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils/cn'
import { SERVICE_CATEGORIES, SERVICE_AREAS_MUMBAI } from '@/lib/constants/services'
import { updateProviderProfile } from '@/app/actions/providers'

const STEP_LABELS = ['Service Details', 'Location & Availability', 'Portfolio & Verification']

const SERVICE_TYPES = ['Plumber', 'Electrician', 'Carpenter', 'AC Technician', 'Cleaner', 'Painter', 'Salon', 'Tutor', 'Other']

function ProgressBar({ step }: { step: number }) {
  return (
    <div className="mb-8">
      <div className="flex gap-1 mb-3">
        {STEP_LABELS.map((label, i) => (
          <div key={label} className="flex-1 flex flex-col items-center gap-1.5">
            <div
              className={cn(
                'w-full h-1.5 rounded-full transition-all duration-300',
                i + 1 <= step ? 'bg-indigo-600' : 'bg-gray-200'
              )}
            />
            <span
              className={cn(
                'text-[10px] font-medium hidden sm:block',
                i + 1 <= step ? 'text-indigo-600' : 'text-gray-400'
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

export default function ProviderSetupPage() {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [step, setStep] = useState(1)

  // Step 1
  const [serviceCategory, setServiceCategory] = useState('')
  const [servicesOffered, setServicesOffered] = useState<string[]>([])
  const [about, setAbout] = useState('')

  // Step 2
  const [city, setCity] = useState('mumbai')
  const [areasServed, setAreasServed] = useState<string[]>([])
  const [whatsapp, setWhatsapp] = useState('')
  const [phone, setPhone] = useState('')
  const [availabilityText, setAvailabilityText] = useState('')
  const [isInstant, setIsInstant] = useState(false)

  // Step 3
  const [warrantyText, setWarrantyText] = useState('')
  const [priceRangeMin, setPriceRangeMin] = useState('')
  const [priceRangeMax, setPriceRangeMax] = useState('')

  const toggleArea = (area: string) => {
    setAreasServed((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
    )
  }

  const toggleService = (svc: string) => {
    setServicesOffered((prev) =>
      prev.includes(svc) ? prev.filter((s) => s !== svc) : [...prev, svc]
    )
  }

  const handleFinish = () => {
    startTransition(async () => {
      const result = await updateProviderProfile({
        service_category: serviceCategory,
        services_offered: servicesOffered,
        about,
        city,
        areas_served: areasServed,
        whatsapp: whatsapp ? whatsapp : undefined,
        phone: phone ? phone : undefined,
        availability_text: availabilityText || undefined,
        is_instant: isInstant,
        warranty_text: warrantyText || undefined,
        price_range_min: priceRangeMin ? parseInt(priceRangeMin) : undefined,
        price_range_max: priceRangeMax ? parseInt(priceRangeMax) : undefined,
      })

      if (!result.success) {
        toast.error(result.error ?? 'Setup failed. Try again.')
        return
      }

      toast.success('Provider profile set up!')
      router.push('/dashboard?tab=provider')
    })
  }

  return (
    <div className="max-w-lg mx-auto py-8 px-4">
      <div className="mb-6">
        <h1 className="font-display font-bold text-2xl text-gray-900">Set Up Your Service Profile</h1>
        <p className="text-sm text-gray-500 mt-1">Be discoverable by customers in your area</p>
      </div>

      <ProgressBar step={step} />

      {/* ─── STEP 1: Service Details ────────────────────────────────────────── */}
      {step === 1 && (
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Primary Service Category *
            </label>
            <div className="grid grid-cols-2 gap-2">
              {SERVICE_CATEGORIES.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setServiceCategory(cat.slug)}
                  className={cn(
                    'flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all duration-200 text-left',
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
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Services Offered (select all that apply)
            </label>
            <div className="flex flex-wrap gap-2">
              {SERVICE_TYPES.map((svc) => (
                <button
                  key={svc}
                  type="button"
                  onClick={() => toggleService(svc)}
                  className={cn(
                    'px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors',
                    servicesOffered.includes(svc)
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-indigo-400'
                  )}
                >
                  {svc}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              About Your Service
            </label>
            <textarea
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              placeholder="Describe your experience, specializations, and what makes you different (min 50 chars)"
              rows={4}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 resize-none"
            />
            <p className={cn('text-xs mt-1', about.length < 50 ? 'text-gray-400' : 'text-green-600')}>
              {about.length}/50 chars minimum
            </p>
          </div>

          <button
            onClick={() => setStep(2)}
            disabled={!serviceCategory || about.length < 50}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            Continue <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ─── STEP 2: Location & Availability ───────────────────────────────── */}
      {step === 2 && (
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
            <div className="grid grid-cols-2 gap-2">
              {['Mumbai', 'Pune', 'Delhi', 'Bangalore'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => { setCity(c.toLowerCase()); setAreasServed([]) }}
                  className={cn(
                    'py-2.5 rounded-xl border text-sm font-medium transition-all',
                    city === c.toLowerCase()
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                      : 'border-gray-200 text-gray-700 hover:border-gray-300'
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Areas You Serve *
            </label>
            <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
              {SERVICE_AREAS_MUMBAI.map((area) => (
                <button
                  key={area}
                  type="button"
                  onClick={() => toggleArea(area)}
                  className={cn(
                    'px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors',
                    areasServed.includes(area)
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-indigo-400'
                  )}
                >
                  {area}
                </button>
              ))}
            </div>
            {areasServed.length > 0 && (
              <p className="text-xs text-green-600 mt-1">{areasServed.length} area(s) selected</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              WhatsApp Number *
            </label>
            <div className="flex">
              <span className="inline-flex items-center px-3 border border-r-0 border-gray-300 rounded-l-xl bg-gray-50 text-gray-600 text-sm font-medium">
                +91
              </span>
              <input
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="WhatsApp number"
                className="flex-1 border border-gray-300 rounded-r-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Availability (e.g. Mon-Sat 9am-6pm)
            </label>
            <input
              type="text"
              value={availabilityText}
              onChange={(e) => setAvailabilityText(e.target.value)}
              placeholder="Mon-Sat, 9am-6pm"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          <label className="flex items-center gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isInstant}
              onChange={(e) => setIsInstant(e.target.checked)}
              className="sr-only"
            />
            <div
              className={cn(
                'w-10 h-6 rounded-full transition-colors shrink-0',
                isInstant ? 'bg-indigo-600' : 'bg-gray-300'
              )}
            >
              <div
                className={cn(
                  'w-5 h-5 bg-white rounded-full shadow mt-0.5 transition-transform',
                  isInstant ? 'translate-x-[18px]' : 'translate-x-0.5'
                )}
              />
            </div>
            <span className="text-sm font-medium text-gray-700">Instant booking available</span>
          </label>

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => setStep(1)}
              className="flex-1 border border-gray-300 text-gray-700 font-semibold py-3 rounded-xl hover:bg-gray-50 flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <button
              onClick={() => setStep(3)}
              disabled={areasServed.length === 0 || whatsapp.length < 10}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              Continue <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ─── STEP 3: Portfolio & Verification ──────────────────────────────── */}
      {step === 3 && (
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Price Range (₹)
            </label>
            <div className="flex gap-3 items-center">
              <input
                type="number"
                value={priceRangeMin}
                onChange={(e) => setPriceRangeMin(e.target.value)}
                placeholder="Min (e.g. 299)"
                className="flex-1 border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500"
              />
              <span className="text-gray-400 text-sm">to</span>
              <input
                type="number"
                value={priceRangeMax}
                onChange={(e) => setPriceRangeMax(e.target.value)}
                placeholder="Max (e.g. 2999)"
                className="flex-1 border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Warranty / Guarantee (optional)
            </label>
            <input
              type="text"
              value={warrantyText}
              onChange={(e) => setWarrantyText(e.target.value)}
              placeholder="e.g. 30-day service warranty"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4">
            <p className="font-semibold text-sm text-indigo-900 mb-1">Verification (optional)</p>
            <p className="text-sm text-indigo-700">
              After setup, submit your Aadhaar or GST for a verified badge.
              Verified providers get 3× more bookings.
            </p>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => setStep(2)}
              className="flex-1 border border-gray-300 text-gray-700 font-semibold py-3 rounded-xl hover:bg-gray-50 flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <button
              onClick={handleFinish}
              disabled={isPending}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              Complete Setup
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
