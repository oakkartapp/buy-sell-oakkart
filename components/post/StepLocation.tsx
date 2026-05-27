'use client'

import { useState } from 'react'
import { MapPin } from 'lucide-react'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils/cn'
import { CITIES } from '@/lib/constants/cities'
import { formatPrice } from '@/lib/utils/formatPrice'
import type { PostListingFormData } from '@/lib/types/post'
import Spinner from '@/components/ui/Spinner'

const QUICK_CITIES = ['Mumbai', 'Pune', 'Delhi', 'Bangalore']

interface StepLocationProps {
  formData: PostListingFormData
  onSubmit: (data: { city: string; area: string; pincode: string }) => Promise<void>
  onBack: () => void
  submitting: boolean
  userName?: string
}

export default function StepLocation({ formData, onSubmit, onBack, submitting, userName }: StepLocationProps) {
  const [tab, setTab] = useState<'manual' | 'detect'>('manual')
  const [city, setCity] = useState(formData.city || '')
  const [area, setArea] = useState(formData.area || '')
  const [pincode, setPincode] = useState(formData.pincode || '')
  const [detecting, setDetecting] = useState(false)

  const cityData = CITIES.find((c) => c.name.toLowerCase() === city.toLowerCase())
  const areas = cityData?.areas ?? []

  const detectLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation not supported. Please select manually.')
      setTab('manual')
      return
    }
    setDetecting(true)
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          )
          const data = await res.json()
          const detectedCity =
            data.address?.city ||
            data.address?.town ||
            data.address?.state_district ||
            ''
          const detectedArea =
            data.address?.suburb ||
            data.address?.neighbourhood ||
            data.address?.quarter ||
            ''
          const matched = CITIES.find(
            (c) => c.name.toLowerCase() === detectedCity.toLowerCase()
          )
          if (matched) {
            setCity(matched.name)
            const matchedArea = matched.areas.find(
              (a) =>
                a.name.toLowerCase().includes(detectedArea.toLowerCase()) ||
                detectedArea.toLowerCase().includes(a.name.toLowerCase())
            )
            if (matchedArea) {
              setArea(matchedArea.name)
              toast.success(`Location detected: ${matchedArea.name}, ${matched.name}`)
            } else {
              setArea('')
              toast.success(`City detected: ${matched.name}. Please select your area below.`)
            }
            setTab('manual')
          } else {
            toast.error('City not supported yet. Please select manually.')
            setTab('manual')
          }
        } catch {
          toast.error('Could not detect location. Please select manually.')
          setTab('manual')
        } finally {
          setDetecting(false)
        }
      },
      () => {
        toast.error('Location access denied. Please select manually.')
        setTab('manual')
        setDetecting(false)
      }
    )
  }

  const handleSubmitClick = () => {
    if (!city) {
      toast.error('Please select a city first')
      return
    }
    if (!area) {
      toast.error('Please select your area')
      return
    }
    onSubmit({ city, area, pincode })
  }

  return (
    <div>
      <h2 className="font-display font-bold text-xl text-gray-900 mb-6">Choose Location</h2>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-5">
        {(['manual', 'detect'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={cn(
              'flex-1 py-2 text-sm font-medium rounded-lg transition-all',
              tab === t ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
            )}
          >
            {t === 'manual' ? '📋 Choose Manually' : '📍 Use My Location'}
          </button>
        ))}
      </div>

      {tab === 'detect' ? (
        <button
          type="button"
          onClick={detectLocation}
          disabled={detecting}
          className="w-full border-2 border-dashed border-gray-300 hover:border-primary rounded-xl p-8 flex flex-col items-center gap-3 transition-all"
        >
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
            {detecting ? (
              <Spinner size="md" />
            ) : (
              <MapPin className="w-6 h-6 text-primary" />
            )}
          </div>
          <span className="font-medium text-gray-700">
            {detecting ? 'Detecting...' : 'Detect My Location'}
          </span>
          <span className="text-xs text-gray-500">
            We&apos;ll find your city and area automatically
          </span>
        </button>
      ) : (
        <div className="space-y-4">
          {/* City pills */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">City *</label>
            <div className="grid grid-cols-2 gap-2">
              {QUICK_CITIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => { setCity(c); setArea('') }}
                  className={cn(
                    'py-2.5 rounded-xl border text-sm font-medium transition-all min-h-[44px]',
                    city === c
                      ? 'border-primary bg-primary/5 text-primary'
                      : 'border-gray-200 text-gray-700 hover:border-gray-300'
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Area dropdown */}
          {areas.length > 0 && (
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Area *</label>
              <select
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary min-h-[44px]"
              >
                <option value="">Select area in {city}</option>
                {areas.map((a) => (
                  <option key={a.slug} value={a.name}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Pincode */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">
              Pincode <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <input
              type="tel"
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="e.g. 400001"
              maxLength={6}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary min-h-[44px]"
            />
          </div>
        </div>
      )}

      {/* Review section */}
      <div className="bg-gray-50 rounded-2xl p-4 mt-6 mb-6 space-y-4">
        {/* Listing preview */}
        <div>
          <h3 className="font-semibold text-sm text-gray-700 mb-2">Your Ad</h3>
          <div className="flex gap-3">
            {formData.photos[0] && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={formData.photos[0].preview}
                alt="Cover"
                className="w-14 h-14 rounded-xl object-cover shrink-0"
              />
            )}
            <div className="min-w-0">
              <p className="font-semibold text-sm text-gray-900 truncate">{formData.title}</p>
              <p className="font-mono font-bold text-base text-primary mt-0.5">
                {formData.is_free ? 'FREE' : formatPrice(formData.price)}
              </p>
              <p className="text-xs text-gray-500 mt-0.5 capitalize">
                {formData.category} · {formData.condition}
              </p>
            </div>
          </div>
        </div>
        {/* Contact details */}
        <div className="border-t border-gray-200 pt-3">
          <h3 className="font-semibold text-sm text-gray-700 mb-2">Your Contact Details</h3>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Name</span>
              <span className="font-medium text-gray-900">{userName || 'Your registered name'}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">WhatsApp</span>
              <span className="font-medium text-gray-900">Your registered number</span>
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-2">Buyers will contact you directly on WhatsApp</p>
        </div>
      </div>

      {/* Submit */}
      <button
        type="button"
        onClick={handleSubmitClick}
        disabled={submitting}
        className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl text-base transition-colors flex items-center justify-center gap-2 min-h-[44px]"
      >
        {submitting ? (
          <>
            <Spinner size="sm" /> Submitting...
          </>
        ) : (
          'Post Now →'
        )}
      </button>

      <p className="text-xs text-gray-500 text-center mt-3">
        Your listing will be reviewed and published within 2 hours
      </p>

      <button
        type="button"
        onClick={onBack}
        className="w-full border border-gray-200 text-gray-500 font-medium py-2.5 rounded-xl hover:bg-gray-50 transition-colors mt-3 text-sm min-h-[44px]"
      >
        ← Back
      </button>
    </div>
  )
}
