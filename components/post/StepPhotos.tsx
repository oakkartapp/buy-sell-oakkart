'use client'

import { useState } from 'react'
import { Camera, X, Info } from 'lucide-react'
import toast from 'react-hot-toast'
import imageCompression from 'browser-image-compression'
import type { PhotoItem, PostListingFormData } from '@/lib/types/post'

const MAX_PHOTOS = 10
const MAX_SIZE_MB = 5

interface StepPhotosProps {
  formData: PostListingFormData
  onNext: (data: { photos: PhotoItem[] }) => void
  onBack: () => void
}

export default function StepPhotos({ formData, onNext, onBack }: StepPhotosProps) {
  const [photos, setPhotos] = useState<PhotoItem[]>(formData.photos ?? [])

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    e.target.value = ''

    const remaining = MAX_PHOTOS - photos.length
    if (remaining <= 0) {
      toast.error('Maximum 10 photos reached')
      return
    }

    const toProcess = files.slice(0, remaining)
    const rejected: string[] = []

    const processed: PhotoItem[] = []
    for (const file of toProcess) {
      if (!file.type.startsWith('image/')) {
        rejected.push(file.name)
        continue
      }
      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        rejected.push(`${file.name} (over 5MB)`)
        continue
      }

      try {
        const compressed = await imageCompression(file, {
          maxSizeMB: 0.5,
          maxWidthOrHeight: 1200,
          useWebWorker: true,
        })
        const preview = URL.createObjectURL(compressed)
        processed.push({ file: compressed as File, preview })
      } catch {
        rejected.push(file.name)
      }
    }

    if (rejected.length > 0) {
      toast.error(`Skipped: ${rejected.join(', ')}`)
    }

    setPhotos((prev) => [...prev, ...processed])
  }

  const removePhoto = (index: number) => {
    setPhotos((prev) => {
      const updated = [...prev]
      const item = updated[index]
      if (item) URL.revokeObjectURL(item.preview)
      updated.splice(index, 1)
      return updated
    })
  }

  return (
    <div>
      <h2 className="font-display font-bold text-xl text-gray-900 mb-2">Add Photos</h2>

      <div className="bg-primary/5 border border-primary/20 rounded-xl p-3 mb-5 flex items-start gap-2">
        <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
        <p className="text-xs text-primary/80">
          📸 Listings with 3+ photos get 5× more responses. Use natural light and show all angles.
        </p>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {photos.map((photo, i) => (
          <div key={i} className="relative aspect-square rounded-xl overflow-hidden group">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.preview}
              alt={`Photo ${i + 1}`}
              className="w-full h-full object-cover"
            />
            {i === 0 && (
              <span className="absolute bottom-1 left-1 bg-black/60 text-white text-[10px] px-1.5 py-0.5 rounded-md">
                Cover
              </span>
            )}
            <button
              type="button"
              onClick={() => removePhoto(i)}
              className="absolute top-1 right-1 w-6 h-6 bg-black/60 hover:bg-black/80 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X className="w-3 h-3 text-white" />
            </button>
          </div>
        ))}

        {photos.length < MAX_PHOTOS && (
          <label className="aspect-square rounded-xl border-2 border-dashed border-gray-300 hover:border-primary hover:bg-primary/5 flex flex-col items-center justify-center gap-1 cursor-pointer transition-all">
            <Camera className="w-6 h-6 text-gray-400" />
            <span className="text-xs text-gray-500 font-medium">Add Photo</span>
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handlePhotoSelect}
            />
          </label>
        )}
      </div>

      <p className="text-xs text-gray-500 mt-3 text-right">
        {photos.length}/{MAX_PHOTOS} photos
      </p>

      {photos.length >= MAX_PHOTOS && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mt-3 text-xs text-amber-700">
          ⭐ Upgrade to Pro to add up to 20 photos per listing
        </div>
      )}

      <div className="flex gap-3 mt-6">
        <button
          type="button"
          onClick={onBack}
          className="flex-1 border border-gray-300 text-gray-700 font-semibold py-3 rounded-xl hover:bg-gray-50 transition-colors min-h-[44px]"
        >
          ← Back
        </button>
        <button
          type="button"
          onClick={() => onNext({ photos })}
          disabled={photos.length === 0}
          className="flex-1 bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-colors min-h-[44px]"
        >
          Continue →
        </button>
      </div>
    </div>
  )
}
