'use client'

import { useState, Fragment } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils/cn'
import Badge from '@/components/ui/Badge'
import { formatDate, formatMemberSince } from '@/lib/utils/formatDate'
import { CITIES } from '@/lib/constants/cities'
import Link from 'next/link'
import { CheckCircle, XCircle } from 'lucide-react'
import { CommunityVerification } from '@/components/trust/CommunityVerification'
import UpgradeButton from '@/components/payments/UpgradeButton'

interface UserProfile {
  id: string
  name: string | null
  email: string | null
  phone: string | null
  city: string | null
  user_type: string | null
  whatsapp: string | null
  avatar_url: string | null
  is_community_member: boolean | null
}

interface SellerProfileData {
  id: string
  display_name: string | null
  bio: string | null
  rating: number | null
  review_count: number
  total_listings: number
  member_since: string
  subscription_tier: 'free' | 'basic' | 'pro'
  subscription_expires_at: string | null
}

interface ProfileTabsProps {
  userProfile: UserProfile | null
  sellerProfile: SellerProfileData | null
  userId: string
}

type TabKey = 'personal' | 'seller' | 'subscription'

const PLAN_FEATURES = [
  { label: 'Active listings', free: '2', basic: '15', pro: 'Unlimited' },
  { label: 'Photos per listing', free: '10', basic: '10', pro: '20' },
  { label: 'Verified badge', free: false, basic: true, pro: true },
  { label: 'Lead notifications', free: false, basic: 'Email', pro: 'WhatsApp' },
  { label: 'Featured listings', free: false, basic: false, pro: true },
  { label: 'Seller storefront', free: false, basic: true, pro: true },
  { label: 'Profile analytics', free: false, basic: 'Basic', pro: 'Full' },
]

function PlanCell({ value }: { value: string | boolean }) {
  if (value === true) return <CheckCircle className="w-4 h-4 text-green-600 mx-auto" />
  if (value === false) return <XCircle className="w-4 h-4 text-gray-300 mx-auto" />
  return <span className="text-xs text-gray-700">{value}</span>
}

export default function ProfileTabs({ userProfile, sellerProfile, userId }: ProfileTabsProps) {
  const router = useRouter()
  const supabase = createClient()

  const [tab, setTab] = useState<TabKey>('personal')
  const [saving, setSaving] = useState(false)

  // Personal info state
  const [name, setName] = useState(userProfile?.name ?? '')
  const [email, setEmail] = useState(userProfile?.email ?? '')
  const [city, setCity] = useState(userProfile?.city ?? '')
  const [whatsapp, setWhatsapp] = useState(userProfile?.whatsapp ?? '')
  const [sameAsLogin, setSameAsLogin] = useState(false)

  // Seller profile state
  const [displayName, setDisplayName] = useState(sellerProfile?.display_name ?? '')
  const [bio, setBio] = useState(sellerProfile?.bio ?? '')

  const handleSavePersonal = async () => {
    setSaving(true)
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await (supabase as any)
        .from('users')
        .update({ name, city, whatsapp })
        .eq('id', userId)

      if (error) {
        console.error('Supabase update error:', error)
        throw error
      }
      toast.success('Profile updated!')
      router.refresh()
    } catch (err: unknown) {
      console.error('Profile save failed:', err)
      toast.error('Failed to save changes.')
    } finally {
      setSaving(false)
    }
  }

  const handleSaveSellerProfile = async () => {
    setSaving(true)
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await (supabase as any)
        .from('seller_profiles')
        .update({ display_name: displayName, bio })
        .eq('user_id', userId)
      if (error) throw error
      toast.success('Seller profile updated!')
      router.refresh()
    } catch {
      toast.error('Failed to save changes.')
    } finally {
      setSaving(false)
    }
  }

  const QUICK_CITIES = ['Mumbai', 'Pune', 'Delhi', 'Bangalore']

  return (
    <div>
      {/* Tab bar */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-6">
        {(
          [
            { key: 'personal', label: 'Personal Info' },
            { key: 'seller', label: 'Seller Profile' },
            { key: 'subscription', label: 'Subscription' },
          ] as { key: TabKey; label: string }[]
        ).map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              'flex-1 py-2 text-sm font-medium rounded-lg transition-all',
              tab === t.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab: Personal Info */}
      {tab === 'personal' && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-5">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">Display Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 min-h-[44px]"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">Email</label>
            <input
              type="email"
              value={email}
              readOnly
              disabled
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm bg-gray-50 text-gray-500 min-h-[44px]"
            />
            <p className="text-xs text-gray-400 mt-1">Email cannot be changed here. Contact support if needed.</p>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">City</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-2">
              {QUICK_CITIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCity(c)}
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
              onChange={(e) => setCity(e.target.value)}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary min-h-[44px]"
            >
              <option value="">Select city</option>
              {CITIES.map((c) => (
                <option key={c.slug} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">
              WhatsApp Number
            </label>
            <input
              type="tel"
              value={sameAsLogin ? (userProfile?.phone ?? '') : whatsapp}
              onChange={(e) => setWhatsapp(e.target.value.replace(/\D/g, '').slice(0, 10))}
              disabled={sameAsLogin}
              placeholder="10-digit number"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 min-h-[44px] disabled:bg-gray-50"
            />
            <label className="flex items-center gap-2 mt-2 cursor-pointer">
              <input
                type="checkbox"
                checked={sameAsLogin}
                onChange={(e) => {
                  setSameAsLogin(e.target.checked)
                  if (e.target.checked) setWhatsapp(userProfile?.phone ?? '')
                }}
                className="w-4 h-4 accent-primary"
              />
              <span className="text-xs text-gray-600">Same as login number</span>
            </label>
          </div>

          <CommunityVerification
            userId={userId}
            isVerified={userProfile?.is_community_member ?? false}
            city={userProfile?.city}
          />

          <button
            onClick={handleSavePersonal}
            disabled={saving}
            className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-colors min-h-[44px]"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      )}

      {/* Tab: Seller Profile */}
      {tab === 'seller' && (
        <div>
          {!sellerProfile ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center">
              <p className="text-gray-600 text-sm">
                Seller profile not set up. Complete your registration as a seller to access this
                section.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-5">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">
                  Display Name
                </label>
                <input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Business or seller name"
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 min-h-[44px]"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1.5">
                  <label className="text-sm font-medium text-gray-700">Bio</label>
                  <span className="text-xs text-gray-400">{bio.length}/200</span>
                </div>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value.slice(0, 200))}
                  rows={3}
                  placeholder="Tell buyers about yourself..."
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
                />
              </div>

              {/* Read-only stats */}
              <div className="grid grid-cols-3 gap-4 py-4 border-t border-gray-100">
                <div className="text-center">
                  <p className="font-mono font-bold text-lg text-gray-900">
                    {sellerProfile.rating?.toFixed(1) ?? '—'}
                  </p>
                  <p className="text-xs text-gray-500">Rating</p>
                </div>
                <div className="text-center">
                  <p className="font-mono font-bold text-lg text-gray-900">
                    {sellerProfile.total_listings}
                  </p>
                  <p className="text-xs text-gray-500">Listings</p>
                </div>
                <div className="text-center">
                  <p className="font-mono font-bold text-lg text-gray-900">
                    {formatMemberSince(sellerProfile.member_since)}
                  </p>
                  <p className="text-xs text-gray-500">Member Since</p>
                </div>
              </div>

              <button
                onClick={handleSaveSellerProfile}
                disabled={saving}
                className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-colors min-h-[44px]"
              >
                {saving ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Tab: Subscription */}
      {tab === 'subscription' && (
        <div id="subscription">
          {/* Current plan */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-gray-900">
                  Current Plan:{' '}
                  <span className="text-primary ml-1 capitalize">
                    {sellerProfile?.subscription_tier ?? 'Free'}
                  </span>
                </p>
                {sellerProfile?.subscription_expires_at && (
                  <p className="text-xs text-gray-500 mt-1">
                    Expires: {formatDate(sellerProfile.subscription_expires_at)}
                  </p>
                )}
              </div>
              <Badge variant={sellerProfile?.subscription_tier === 'pro' ? 'pro' : 'default'}>
                {sellerProfile?.subscription_tier === 'free' ? 'FREE' : 'PRO'}
              </Badge>
            </div>
          </div>

          {/* Plan comparison */}
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <div className="grid grid-cols-4 gap-0">
              {/* Header */}
              <div className="p-4 bg-gray-50 border-b border-gray-200" />
              {[
                { name: 'Free', price: null },
                { name: 'Basic', price: '₹999/yr' },
                { name: 'Pro', price: '₹1,999/yr' },
              ].map((plan) => (
                <div
                  key={plan.name}
                  className="p-4 bg-gray-50 border-b border-gray-200 border-l text-center"
                >
                  <p className="font-semibold text-sm text-gray-900">{plan.name}</p>
                  {plan.price && (
                    <p className="font-mono text-xs text-primary font-bold mt-0.5">{plan.price}</p>
                  )}
                </div>
              ))}

              {/* Feature rows */}
              {PLAN_FEATURES.map((feat, i) => (
                <Fragment key={i}>
                  <div className="px-4 py-3 text-xs text-gray-600 border-b border-gray-100">
                    {feat.label}
                  </div>
                  <div className="px-4 py-3 border-b border-gray-100 border-l text-center">
                    <PlanCell value={feat.free} />
                  </div>
                  <div className="px-4 py-3 border-b border-gray-100 border-l text-center">
                    <PlanCell value={feat.basic} />
                  </div>
                  <div className="px-4 py-3 border-b border-gray-100 border-l text-center">
                    <PlanCell value={feat.pro} />
                  </div>
                </Fragment>
              ))}
            </div>

            {/* CTA row */}
            <div className="grid grid-cols-4 gap-0 p-4 bg-gray-50">
              <div />
              <div className="px-2">
                <span className="block text-center border border-primary text-primary font-semibold text-xs py-2.5 rounded-xl opacity-50 cursor-not-allowed">
                  Free
                </span>
              </div>
              <div className="px-2">
                <UpgradeButton
                  plan="basic"
                  profileType="seller"
                  currentPlan={sellerProfile?.subscription_tier ?? 'free'}
                  userName={userProfile?.name ?? ''}
                  userPhone={userProfile?.whatsapp ?? userProfile?.phone ?? ''}
                  subscriptionExpiresAt={sellerProfile?.subscription_expires_at}
                />
              </div>
              <div className="px-2">
                <UpgradeButton
                  plan="pro"
                  profileType="seller"
                  currentPlan={sellerProfile?.subscription_tier ?? 'free'}
                  userName={userProfile?.name ?? ''}
                  userPhone={userProfile?.whatsapp ?? userProfile?.phone ?? ''}
                  subscriptionExpiresAt={sellerProfile?.subscription_expires_at}
                />
              </div>
            </div>
          </div>

          <p className="text-xs text-gray-500 text-center mt-4">
            Payments powered by Razorpay · Secure & instant activation
          </p>
        </div>
      )}
    </div>
  )
}
