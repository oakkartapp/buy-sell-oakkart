'use client'

import { useRef, useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle, XCircle, Camera } from 'lucide-react'
import toast from 'react-hot-toast'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils/cn'
import Avatar from '@/components/ui/Avatar'
import { CITIES } from '@/lib/constants/cities'
import { CommunityVerification } from '@/components/trust/CommunityVerification'

interface UserProfile {
  id: string
  name: string | null
  email: string | null
  phone: string | null
  city: string | null
  area: string | null
  user_type: string | null
  whatsapp: string | null
  avatar_url: string | null
  is_community_member: boolean | null
}

interface ProfileFormProps {
  userProfile: UserProfile | null
  userId: string
}

const QUICK_CITIES = ['Mumbai', 'Pune', 'Delhi', 'Bangalore']

export default function ProfileForm({ userProfile, userId }: ProfileFormProps) {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [saving, setSaving] = useState(false)
  const [avatarUploading, setAvatarUploading] = useState(false)

  const [name, setName] = useState(userProfile?.name ?? '')
  const [city, setCity] = useState(userProfile?.city ?? '')
  const [area, setArea] = useState(userProfile?.area ?? '')
  const [whatsapp, setWhatsapp] = useState(userProfile?.whatsapp ?? '')
  const [avatarUrl, setAvatarUrl] = useState(userProfile?.avatar_url ?? null)

  const currentCity = CITIES.find((c) => c.name.toLowerCase() === city.toLowerCase())
  const cityAreas = currentCity?.areas ?? []

  const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!ALLOWED_MIME.includes(file.type)) {
      toast.error('Only JPG, PNG, WebP, or GIF images are allowed')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be under 2 MB')
      return
    }

    setAvatarUploading(true)
    try {
      // Use a timestamped filename so each upload has a unique URL — no browser cache issues
      const ext = file.name.split('.').pop()?.toLowerCase() ?? 'jpg'
      const path = `${userId}/avatar_${Date.now()}.${ext}`

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(path, file, { contentType: file.type })

      if (uploadError) throw uploadError

      const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(path)

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase as any)
        .from('users')
        .update({ avatar_url: urlData.publicUrl })
        .eq('id', userId)

      setAvatarUrl(urlData.publicUrl)
      toast.success('Photo updated!')
    } catch {
      toast.error('Upload failed. Try again.')
    } finally {
      setAvatarUploading(false)
      // Clear the input so re-selecting the same file fires onChange again
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await (supabase as any)
        .from('users')
        .update({ name, city: city || null, area: area || null, whatsapp: whatsapp || null })
        .eq('id', userId)

      if (error) throw error
      toast.success('Profile saved!')
      router.refresh()
    } catch {
      toast.error('Failed to save. Try again.')
    } finally {
      setSaving(false)
    }
  }

  // Verification checklist items
  const emailVerified = !!(userProfile?.email)
  const phoneVerified = !!(userProfile?.phone)
  const whatsappAdded = !!(userProfile?.whatsapp)
  const communityMember = userProfile?.is_community_member ?? false

  const verifiedCount = [emailVerified, phoneVerified, whatsappAdded, communityMember].filter(Boolean).length
  const verifyPercent = Math.round((verifiedCount / 4) * 100)

  return (
    <div className="space-y-6">

      {/* ── SECTION 1: Basic Info ─────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-5">
        <h2 className="font-semibold text-gray-900">Basic Info</h2>

        {/* Avatar */}
        <div className="flex items-center gap-4">
          <div className="relative">
            <Avatar src={avatarUrl} alt={name || 'U'} size="xl" />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={avatarUploading}
              className="absolute bottom-0 right-0 w-7 h-7 bg-white border border-gray-300 rounded-full flex items-center justify-center shadow-sm hover:bg-gray-50 transition-colors disabled:opacity-50"
              aria-label="Change photo"
            >
              <Camera className="w-3.5 h-3.5 text-gray-600" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>
          <div>
            <p className="font-semibold text-sm text-gray-900">{name || 'Your Name'}</p>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={avatarUploading}
              className="text-xs text-primary hover:underline disabled:opacity-50"
            >
              {avatarUploading ? 'Uploading...' : 'Change photo'}
            </button>
          </div>
        </div>

        {/* Name */}
        <div>
          <label className="text-sm font-medium text-gray-700 mb-1.5 block">Full Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 min-h-[44px]"
          />
        </div>

        {/* City */}
        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">City</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-2">
            {QUICK_CITIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => { setCity(c); setArea('') }}
                className={cn(
                  'py-2 rounded-xl border text-sm font-medium transition-all min-h-[44px]',
                  city.toLowerCase() === c.toLowerCase()
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-gray-200 text-gray-700 hover:border-gray-300'
                )}
              >
                {c}
              </button>
            ))}
          </div>
          <select
            value={city}
            onChange={(e) => { setCity(e.target.value); setArea('') }}
            className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary min-h-[44px]"
          >
            <option value="">Select city</option>
            {CITIES.map((c) => (
              <option key={c.slug} value={c.name}>{c.name}</option>
            ))}
          </select>
        </div>

        {/* Area / Neighbourhood */}
        {cityAreas.length > 0 && (
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">
              Area / Neighbourhood
            </label>
            <select
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary min-h-[44px]"
            >
              <option value="">Select area</option>
              {cityAreas.map((a) => (
                <option key={a.slug} value={a.name}>{a.name}</option>
              ))}
            </select>
          </div>
        )}

        {/* WhatsApp */}
        <div>
          <label className="text-sm font-medium text-gray-700 mb-1.5 block">WhatsApp Number</label>
          <div className="flex">
            <span className="inline-flex items-center px-3 border border-r-0 border-gray-300 rounded-l-xl bg-gray-50 text-gray-600 text-sm font-medium">
              +91
            </span>
            <input
              type="tel"
              value={whatsapp.replace('+91', '')}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, '').slice(0, 10)
                setWhatsapp(digits)
              }}
              placeholder="10-digit number"
              className="flex-1 border border-gray-300 rounded-r-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 min-h-[44px]"
            />
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-colors min-h-[44px]"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {/* ── SECTION 2: Verification ───────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900">Verification</h2>
          <span className="text-sm font-semibold text-primary">{verifyPercent}%</span>
        </div>

        {/* Progress bar */}
        <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden mb-5">
          <div
            className="h-full bg-primary rounded-full transition-all duration-500"
            style={{ width: `${verifyPercent}%` }}
          />
        </div>

        <div className="space-y-3">
          <VerifyItem
            label="Email"
            description={userProfile?.email ?? 'No email on file'}
            done={emailVerified}
          />
          <VerifyItem
            label="Phone number"
            description={userProfile?.phone ? `Verified via OTP` : 'Login with phone number to verify'}
            done={phoneVerified}
          />
          <VerifyItem
            label="WhatsApp added"
            description={whatsappAdded ? 'Buyers can reach you on WhatsApp' : 'Add your number above'}
            done={whatsappAdded}
          />
          <VerifyItem
            label="Community member"
            description={communityMember ? 'Facebook group verified' : 'See below to get the badge'}
            done={communityMember}
          />
        </div>
      </div>

      {/* ── SECTION 3: Community Badge ────────────────────────────── */}
      <CommunityVerification
        userId={userId}
        isVerified={communityMember}
        city={userProfile?.city}
      />
    </div>
  )
}

function VerifyItem({
  label,
  description,
  done,
}: {
  label: string
  description: string
  done: boolean
}) {
  return (
    <div className="flex items-start gap-3">
      {done ? (
        <CheckCircle className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
      ) : (
        <XCircle className="w-5 h-5 text-gray-300 shrink-0 mt-0.5" />
      )}
      <div>
        <p className={cn('text-sm font-medium', done ? 'text-gray-900' : 'text-gray-500')}>
          {label}
        </p>
        <p className="text-xs text-gray-400">{description}</p>
      </div>
    </div>
  )
}
