'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { createClient } from '@/lib/supabase/client'
import { generateSlug } from '@/lib/utils/generateSlug'
import { EMPTY_FORM, type PostListingFormData, type PhotoItem } from '@/lib/types/post'
import PostProgressBar from '@/components/post/PostProgressBar'
import StepCategory from '@/components/post/StepCategory'
import StepDetails from '@/components/post/StepDetails'
import StepPhotos from '@/components/post/StepPhotos'
import StepLocation from '@/components/post/StepLocation'
import StepSuccess from '@/components/post/StepSuccess'

const DRAFT_KEY = 'post-listing-draft'

export default function PostPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState<PostListingFormData>(EMPTY_FORM)
  const [createdId, setCreatedId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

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
      // Don't persist File objects — just the rest
      const { photos: _photos, ...rest } = updated
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(rest))
    } catch {
      // ignore storage errors
    }
  }

  const update = (partial: Partial<PostListingFormData>) => {
    const updated = { ...formData, ...partial }
    setFormData(updated)
    saveDraft(updated)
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
    sessionStorage.removeItem(DRAFT_KEY)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (locationData: {
    city: string
    area: string
    pincode: string
  }) => {
    setSubmitting(true)
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.push('/login?redirect=/post')
        return
      }

      const merged = { ...formData, ...locationData }

      // Upload photos to Supabase Storage
      const photoUrls: string[] = []
      const uploadedPaths: string[] = []
      try {
        for (const photo of merged.photos) {
          const ext = photo.file.name.split('.').pop() ?? 'jpg'
          const filename = `${user.id}/${Date.now()}-${Math.random()
            .toString(36)
            .slice(2)}.${ext}`

          const { data: uploadData, error: uploadError } = await supabase.storage
            .from('listing-images')
            .upload(filename, photo.file)

          if (uploadError) throw uploadError
          uploadedPaths.push(uploadData.path)

          const {
            data: { publicUrl },
          } = supabase.storage.from('listing-images').getPublicUrl(uploadData.path)

          photoUrls.push(publicUrl)
        }
      } catch (uploadErr) {
        if (uploadedPaths.length > 0) {
          await supabase.storage.from('listing-images').remove(uploadedPaths)
        }
        throw uploadErr
      }

      // Revoke object URLs to free memory
      merged.photos.forEach((photo: PhotoItem) => {
        if (photo.preview?.startsWith('blob:')) {
          URL.revokeObjectURL(photo.preview)
        }
      })

      // Generate slug
      const shortId = Math.random().toString(36).slice(2, 10)
      const slug = [
        generateSlug(merged.title),
        generateSlug(merged.city),
        shortId,
      ]
        .filter(Boolean)
        .join('-')

      // Get seller's whatsapp from users table
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: userData } = await (supabase as any)
        .from('users')
        .select('phone')
        .eq('id', user.id)
        .maybeSingle()
      const rawPhone = (userData as { phone?: string } | null)?.phone ?? ''
      const whatsapp = rawPhone.replace(/^\+91/, '').replace(/\D/g, '')

      // Insert listing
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
          status: 'pending',
          whatsapp,
        })
        .select('id')
        .single()

      if (insertError) throw insertError

      sessionStorage.removeItem(DRAFT_KEY)
      setCreatedId((listing as { id: string }).id)
      setStep(5)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch {
      toast.error('Failed to post listing. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-2xl mx-auto px-4 py-8">
        {step < 5 && <PostProgressBar currentStep={step} />}

        {step === 1 && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <StepCategory onNext={handleNext} />
          </div>
        )}

        {step === 2 && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <StepDetails formData={formData} onNext={handleNext} onBack={handleBack} />
          </div>
        )}

        {step === 3 && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <StepPhotos formData={formData} onNext={handleNext} onBack={handleBack} />
          </div>
        )}

        {step === 4 && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <StepLocation
              formData={formData}
              onSubmit={handleSubmit}
              onBack={handleBack}
              submitting={submitting}
            />
          </div>
        )}

        {step === 5 && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <StepSuccess listingId={createdId} onReset={handleReset} />
          </div>
        )}
      </main>
    </div>
  )
}
