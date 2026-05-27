'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { createClient } from '@/lib/supabase/client'
import { generateSlug } from '@/lib/utils/generateSlug'
import { EMPTY_FORM, type PostListingFormData, type PhotoItem } from '@/lib/types/post'
import { analyzeListingForFraud, captureUserSession, type FraudAnalysisResult } from '@/lib/trust'
import { ensureSellerProfile } from '@/app/actions/listings'
import PostProgressBar from '@/components/post/PostProgressBar'
import StepAdDetails from '@/components/post/StepAdDetails'
import StepLocation from '@/components/post/StepLocation'
import StepSuccess from '@/components/post/StepSuccess'

const DRAFT_KEY = 'post-listing-draft'

export default function PostPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState<PostListingFormData>(EMPTY_FORM)
  const [createdId, setCreatedId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [isLive, setIsLive] = useState(false)
  const [userName, setUserName] = useState('')

  // On mount: verify auth + get user name for review section
  useEffect(() => {
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((r) => r.json())
      .then(({ user, profile }: { user: { id: string } | null; profile: { name: string | null } | null }) => {
        if (!user) {
          router.push('/login?redirect=/post')
          return
        }
        setUserName(profile?.name ?? '')
      })
      .catch(console.error)
  }, [router])

  // Restore draft from sessionStorage on mount
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(DRAFT_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<PostListingFormData>
        setFormData((prev) => ({ ...prev, ...parsed, photos: [] }))
      }
    } catch {
      // ignore corrupted draft
    }
  }, [])

  const saveDraft = (updated: PostListingFormData) => {
    try {
      const { photos: _photos, ...rest } = updated
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(rest))
    } catch {
      // ignore storage errors
    }
  }

  const handleNext = (partial: Partial<PostListingFormData>) => {
    const shouldResetDynamic = step === 1 && partial.category !== formData.category
    const merged = shouldResetDynamic
      ? { ...formData, ...partial, dynamic_fields: {} }
      : { ...formData, ...partial }
    setFormData(merged)
    saveDraft(merged)
    setStep((s) => s + 1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleBack = () => {
    setStep((s) => s - 1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleReset = () => {
    setFormData(EMPTY_FORM)
    setStep(1)
    setCreatedId(null)
    setIsLive(false)
    sessionStorage.removeItem(DRAFT_KEY)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (locationData: { city: string; area: string; pincode: string }) => {
    setSubmitting(true)
    try {
      // Use /api/auth/me — never call supabase.auth.getUser() on the client
      const { user } = await fetch('/api/auth/me', { cache: 'no-store' }).then((r) => r.json())
      if (!user) {
        router.push('/login?redirect=/post')
        return
      }

      const merged = { ...formData, ...locationData }

      // Auto-create seller_profile if missing (never blocks listing creation)
      const profileResult = await ensureSellerProfile().catch((e) => {
        console.error('[post] ensureSellerProfile error:', e)
        return { success: false }
      })
      if (!profileResult.success) {
        console.error('[post] seller profile setup failed — continuing anyway')
      }

      // Fraud analysis — capped at 5s, never blocks
      const CLEAN: FraudAnalysisResult = { requiresReview: false, flags: [], riskScore: 0, autoReject: false }
      const fraudResult = await Promise.race([
        analyzeListingForFraud(
          {
            title: merged.title,
            description: merged.description || '',
            price: merged.is_free ? 0 : (merged.price || 0),
            category: merged.category,
          },
          user.id
        ),
        new Promise<FraudAnalysisResult>((resolve) => setTimeout(() => resolve(CLEAN), 5000)),
      ])

      if (fraudResult.autoReject) {
        toast.error('Unable to post listing. Contact support if you think this is an error.')
        setSubmitting(false)
        return
      }

      const supabase = createClient()

      // Upload photos — failure warns but never blocks submission
      let photoUrls: string[] = []
      const uploadedPaths: string[] = []

      if (merged.photos.length > 0) {
        console.log('[post] uploading', merged.photos.length, 'photo(s)')
        try {
          let idx = 0
          for (const photo of merged.photos) {
            idx++
            const ext = photo.file.name.split('.').pop() ?? 'jpg'
            const filename = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
            console.log(`[post] photo ${idx}/${merged.photos.length}`)

            const uploadPromise = supabase.storage.from('listing-images').upload(filename, photo.file)
            const timeoutPromise = new Promise<never>((_, reject) =>
              setTimeout(() => reject(new Error('Upload timed out')), 30_000)
            )
            const { data: uploadData, error: uploadError } = await Promise.race([uploadPromise, timeoutPromise])

            if (uploadError) {
              console.error('[post] upload error:', uploadError.message)
              throw uploadError
            }
            uploadedPaths.push(uploadData.path)
            const { data: { publicUrl } } = supabase.storage.from('listing-images').getPublicUrl(uploadData.path)
            photoUrls.push(publicUrl)
          }
          console.log('[post] all photos uploaded')
        } catch (uploadErr) {
          console.error('[post] photo upload failed, continuing without images:', uploadErr)
          toast.error('Photos could not be uploaded — your ad will be posted without images. You can add photos later.')
          // Clean up any partial uploads
          if (uploadedPaths.length > 0) {
            await supabase.storage.from('listing-images').remove(uploadedPaths).catch(console.error)
          }
          photoUrls = []
        }
      }

      // Revoke object URLs to free memory
      merged.photos.forEach((photo: PhotoItem) => {
        if (photo.preview?.startsWith('blob:')) URL.revokeObjectURL(photo.preview)
      })

      // Generate slug
      const shortId = Math.random().toString(36).slice(2, 10)
      const slug = [generateSlug(merged.title), generateSlug(merged.city), shortId]
        .filter(Boolean)
        .join('-')

      // Get seller's WhatsApp from users table — prefer whatsapp field, fall back to phone
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: userData } = await (supabase as any)
        .from('users')
        .select('phone, whatsapp')
        .eq('id', user.id)
        .maybeSingle()
      const userRecord = userData as { phone?: string; whatsapp?: string } | null
      const rawPhone = userRecord?.whatsapp || userRecord?.phone || ''
      const whatsapp = rawPhone.replace(/^\+91/, '').replace(/\D/g, '')

      const listingStatus = process.env.NODE_ENV === 'development' ? 'active' : 'pending'

      // Insert listing
      console.log('[post] inserting listing, status:', listingStatus)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: listing, error: insertError } = await (supabase as any)
        .from('listings')
        .insert({
          seller_id: user.id,
          title: merged.title,
          slug,
          description: merged.description,
          category: merged.category,
          subcategory: merged.subcategory,
          condition: merged.condition,
          price: merged.is_free ? 0 : merged.price,
          is_negotiable: merged.is_negotiable,
          is_free: merged.is_free,
          photos: photoUrls,
          city: merged.city.toLowerCase(),
          area: merged.area,
          pincode: merged.pincode || null,
          dynamic_fields: merged.dynamic_fields,
          status: listingStatus,
          whatsapp,
          posted_from_city: merged.city,
        })
        .select('id')
        .single()

      if (insertError) {
        console.error('[post] insert error:', insertError.message, insertError.code, insertError.details)
        throw new Error(insertError.message || 'Failed to save listing')
      }
      console.log('[post] listing inserted ok')

      const listingId = (listing as { id: string }).id

      // Store fraud flags (fire and forget)
      if (fraudResult.flags.length > 0) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ;(supabase as any)
          .from('listing_flags')
          .insert({
            listing_id: listingId,
            has_scam_keywords: fraudResult.flags.some((f) => f.startsWith('scam_keywords')),
            matched_scam_keywords: fraudResult.flags
              .filter((f) => f.startsWith('scam_keywords'))
              .flatMap((f) => f.replace('scam_keywords:', '').split(','))
              .filter(Boolean),
            has_suspicious_price: fraudResult.flags.some((f) => f.startsWith('suspicious_price')),
            velocity_flag: fraudResult.flags.some((f) => f.startsWith('velocity')),
            seller_post_velocity: parseInt(
              fraudResult.flags.find((f) => f.startsWith('velocity:') && f.includes('posts'))
                ?.match(/velocity:(\d+)/)?.[1] || '0'
            ),
            requires_review: fraudResult.requiresReview,
            review_reason: fraudResult.flags.join(' | '),
          })
          .then()
          .catch(console.error)
      }

      captureUserSession(user.id, 'post_listing').catch(console.error)

      sessionStorage.removeItem(DRAFT_KEY)
      setCreatedId(listingId)
      setIsLive(listingStatus === 'active')
      setStep(3)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      console.error('[post] submit error:', err)
      const message = err instanceof Error ? err.message : 'Failed to post listing'
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-2xl mx-auto px-4 py-8">
        {step < 3 && <PostProgressBar currentStep={step} totalSteps={2} />}

        {step === 1 && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <StepAdDetails formData={formData} onNext={handleNext} />
          </div>
        )}

        {step === 2 && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <StepLocation
              formData={formData}
              onSubmit={handleSubmit}
              onBack={handleBack}
              submitting={submitting}
              userName={userName}
            />
          </div>
        )}

        {step === 3 && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <StepSuccess listingId={createdId} onReset={handleReset} isLive={isLive} />
          </div>
        )}
      </main>
    </div>
  )
}
