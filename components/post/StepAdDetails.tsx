'use client'

import { useState } from 'react'
import {
  Armchair,
  Smartphone,
  Laptop,
  Car,
  Home,
  BookOpen,
  Shirt,
  Dumbbell,
  PawPrint,
  Package,
  ChevronDown,
  Camera,
  X,
  Info,
} from 'lucide-react'
import toast from 'react-hot-toast'
import imageCompression from 'browser-image-compression'
import { cn } from '@/lib/utils/cn'
import { POSTING_CATEGORIES, DYNAMIC_FIELDS, type PostingCategorySlug } from '@/lib/constants/dynamicFields'
import type { PhotoItem, PostListingFormData } from '@/lib/types/post'

const MAX_PHOTOS = 5
const MAX_SIZE_MB = 5

const CATEGORY_ICONS: Record<PostingCategorySlug, React.FC<{ className?: string }>> = {
  furniture: Armchair,
  mobiles: Smartphone,
  electronics: Laptop,
  vehicles: Car,
  property: Home,
  books: BookOpen,
  fashion: Shirt,
  sports: Dumbbell,
  pets: PawPrint,
  other: Package,
}

const CONDITIONS = [
  { value: 'new', label: 'Brand New' },
  { value: 'like_new', label: 'Like New' },
  { value: 'good', label: 'Good' },
  { value: 'fair', label: 'Fair' },
] as const

interface StepAdDetailsProps {
  formData: PostListingFormData
  onNext: (data: Partial<PostListingFormData>) => void
}

export default function StepAdDetails({ formData, onNext }: StepAdDetailsProps) {
  // Category state
  const [category, setCategory] = useState<PostingCategorySlug | ''>(
    formData.category as PostingCategorySlug || ''
  )
  const [subcategory, setSubcategory] = useState(formData.subcategory || '')
  const [catExpanded, setCatExpanded] = useState<PostingCategorySlug | ''>(
    formData.category as PostingCategorySlug || ''
  )

  // Details state
  const [title, setTitle] = useState(formData.title || '')
  const [description, setDescription] = useState(formData.description || '')
  const [condition, setCondition] = useState<'new' | 'like_new' | 'good' | 'fair'>(
    formData.condition || 'good'
  )
  const [price, setPrice] = useState<number | ''>(formData.price || '')
  const [isNegotiable, setIsNegotiable] = useState(formData.is_negotiable ?? false)
  const [isFree, setIsFree] = useState(formData.is_free ?? false)
  const [dynamicValues, setDynamicValues] = useState<Record<string, string | number | boolean>>(
    formData.dynamic_fields ?? {}
  )

  // Photos state
  const [photos, setPhotos] = useState<PhotoItem[]>(formData.photos ?? [])

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({})

  const dynamicFields = category ? (DYNAMIC_FIELDS[category] ?? []) : []

  const handleCategoryClick = (slug: PostingCategorySlug) => {
    const isOpening = catExpanded !== slug
    setCategory(slug)
    if (slug !== category) {
      setSubcategory('')
      setDynamicValues({})
    }
    setCatExpanded(isOpening ? slug : '')
  }

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    e.target.value = ''

    const remaining = MAX_PHOTOS - photos.length
    if (remaining <= 0) {
      toast.error('Maximum 5 photos reached')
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
        processed.push({ file: compressed as File, preview: URL.createObjectURL(compressed) })
      } catch {
        rejected.push(file.name)
      }
    }

    if (rejected.length > 0) toast.error(`Skipped: ${rejected.join(', ')}`)
    setPhotos((prev) => [...prev, ...processed])
  }

  const removePhoto = (idx: number) => {
    setPhotos((prev) => {
      const photo = prev[idx]
      if (photo?.preview?.startsWith('blob:')) URL.revokeObjectURL(photo.preview)
      return prev.filter((_, i) => i !== idx)
    })
  }

  const validate = (): Record<string, string> => {
    const errs: Record<string, string> = {}
    if (!category) errs.category = 'Please select a category'
    else if (!subcategory) errs.subcategory = 'Please select a subcategory'
    if (title.trim().length < 5) errs.title = 'Title must be at least 5 characters'
    if (title.length > 75) errs.title = 'Title must be under 75 characters'
    if (description.trim().length < 10) errs.description = 'Description must be at least 10 characters'
    if (!isFree && (!price || price <= 0)) errs.price = 'Enter a price or mark as free'
    return errs
  }

  const handleContinue = () => {
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      const firstKey = Object.keys(errs)[0]
      document.getElementById(`field-${firstKey}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    setErrors({})
    onNext({
      category,
      subcategory,
      title: title.trim(),
      description: description.trim(),
      condition,
      price: isFree ? 0 : Number(price),
      is_negotiable: isNegotiable,
      is_free: isFree,
      dynamic_fields: dynamicValues,
      photos,
    })
  }

  return (
    <div>
      <h2 className="font-display font-bold text-xl text-gray-900 mb-1">Tell us about your item</h2>
      <p className="text-sm text-gray-500 mb-6">Fill in the details — the more you add, the faster it sells.</p>

      {/* ── Section 1: Category ── */}
      <div id="field-category" className="mb-6">
        <label className="text-sm font-semibold text-gray-800 mb-3 block">Category *</label>
        <div className="space-y-1">
          {POSTING_CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.value]
            const isOpen = catExpanded === cat.value
            return (
              <div key={cat.value}>
                <button
                  type="button"
                  onClick={() => handleCategoryClick(cat.value)}
                  className={cn(
                    'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all',
                    category === cat.value
                      ? 'bg-primary/5 border border-primary/20'
                      : 'border border-transparent hover:bg-gray-50'
                  )}
                >
                  <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center shrink-0', cat.color)}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-medium text-sm text-gray-800 flex-1">{cat.label}</span>
                  <ChevronDown
                    className={cn(
                      'w-4 h-4 text-gray-400 transition-transform duration-200',
                      isOpen && 'rotate-180'
                    )}
                  />
                </button>
                {isOpen && (
                  <div className="pl-4 pr-2 pb-2 mt-1 grid grid-cols-2 gap-1.5" id="field-subcategory">
                    {cat.subs.map((sub) => (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => setSubcategory(sub)}
                        className={cn(
                          'text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-all min-h-[44px]',
                          subcategory === sub
                            ? 'bg-primary text-white'
                            : 'bg-gray-50 hover:bg-gray-100 text-gray-700'
                        )}
                      >
                        {sub}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
        {errors.category && <p className="text-red-500 text-xs mt-2">{errors.category}</p>}
        {errors.subcategory && <p className="text-red-500 text-xs mt-2">{errors.subcategory}</p>}
      </div>

      <hr className="border-gray-100 mb-6" />

      {/* ── Section 2: Title ── */}
      <div id="field-title" className="mb-5">
        <div className="flex justify-between mb-1.5">
          <label className="text-sm font-semibold text-gray-800">Ad Title *</label>
          <span className="text-xs text-gray-400">{title.length}/75</span>
        </div>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={75}
          placeholder="e.g. '2 Seater Wooden Sofa — Good Condition'"
          className={cn(
            'w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 min-h-[44px]',
            errors.title ? 'border-red-400' : 'border-gray-300'
          )}
        />
        {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
      </div>

      {/* ── Section 3: Description ── */}
      <div id="field-description" className="mb-5">
        <div className="flex justify-between mb-1.5">
          <label className="text-sm font-semibold text-gray-800">Description *</label>
          <span className="text-xs text-gray-400">{description.length}/4096</span>
        </div>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          maxLength={4096}
          placeholder="Include condition details, reason for selling, what's included, any defects..."
          className={cn(
            'w-full border rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10',
            errors.description ? 'border-red-400' : 'border-gray-300'
          )}
        />
        {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
      </div>

      {/* ── Section 4: Condition ── */}
      <div className="mb-5">
        <label className="text-sm font-semibold text-gray-800 mb-2 block">Condition *</label>
        <div className="flex gap-2 flex-wrap">
          {CONDITIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setCondition(opt.value)}
              className={cn(
                'px-4 py-2 rounded-full border text-sm font-medium transition-all min-h-[44px]',
                condition === opt.value
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Section 5: Price ── */}
      <div id="field-price" className="mb-5">
        <label className="text-sm font-semibold text-gray-800 mb-2 block">Price *</label>
        {!isFree && (
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg font-mono font-bold text-gray-700">₹</span>
            <input
              type="number"
              value={price}
              onChange={(e) => {
                if (e.target.value === '') { setPrice(''); return }
                const n = Number(e.target.value)
                setPrice(n < 0 ? 0 : n)
              }}
              placeholder="0"
              min={0}
              className={cn(
                'flex-1 border rounded-xl px-4 py-3 font-mono text-lg focus:outline-none focus:border-primary min-h-[44px]',
                errors.price ? 'border-red-400' : 'border-gray-300'
              )}
            />
          </div>
        )}
        {errors.price && <p className="text-red-500 text-xs mb-2">{errors.price}</p>}
        <div className="flex gap-4">
          <label className="flex items-center gap-2 cursor-pointer min-h-[44px]">
            <input
              type="checkbox"
              checked={isNegotiable}
              onChange={(e) => setIsNegotiable(e.target.checked)}
              className="w-4 h-4 accent-primary"
            />
            <span className="text-sm text-gray-700">Negotiable</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer min-h-[44px]">
            <input
              type="checkbox"
              checked={isFree}
              onChange={(e) => {
                setIsFree(e.target.checked)
                if (e.target.checked) setPrice(0)
              }}
              className="w-4 h-4 accent-primary"
            />
            <span className="text-sm text-gray-700">Giving away free</span>
          </label>
        </div>
      </div>

      {/* ── Dynamic fields (category-specific) ── */}
      {dynamicFields.length > 0 && (
        <div className="mb-5 space-y-4">
          <h3 className="font-semibold text-sm text-gray-700">Additional Details</h3>
          {dynamicFields.map((field) => (
            <DynamicFieldInput
              key={field.key}
              field={field}
              value={dynamicValues[field.key]}
              onChange={(v) => setDynamicValues((prev) => ({ ...prev, [field.key]: v }))}
            />
          ))}
        </div>
      )}

      <hr className="border-gray-100 mb-6" />

      {/* ── Section 6: Photos ── */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-semibold text-gray-800">Photos</label>
          <span className="text-xs text-gray-400">{photos.length}/{MAX_PHOTOS}</span>
        </div>
        <p className="text-xs text-gray-500 mb-3 flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 shrink-0" />
          Listings with photos get 5× more responses
        </p>
        <div className="grid grid-cols-3 gap-2">
          {photos.map((photo, idx) => (
            <div key={idx} className="relative aspect-square rounded-xl overflow-hidden bg-gray-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.preview} alt="" className="w-full h-full object-cover" />
              {idx === 0 && (
                <span className="absolute top-1.5 left-1.5 bg-primary text-white text-xs px-1.5 py-0.5 rounded-lg font-medium">
                  Cover
                </span>
              )}
              <button
                type="button"
                onClick={() => removePhoto(idx)}
                className="absolute top-1.5 right-1.5 w-6 h-6 bg-black/50 hover:bg-black/70 text-white rounded-full flex items-center justify-center transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
          {photos.length < MAX_PHOTOS && (
            <label className="aspect-square rounded-xl border-2 border-dashed border-gray-300 hover:border-primary flex flex-col items-center justify-center cursor-pointer transition-colors bg-gray-50 hover:bg-primary/5">
              <Camera className="w-6 h-6 text-gray-400 mb-1" />
              <span className="text-xs text-gray-400">Add Photo</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoSelect}
                className="hidden"
              />
            </label>
          )}
        </div>
      </div>

      {/* ── Continue button ── */}
      <button
        type="button"
        onClick={handleContinue}
        className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-4 rounded-xl text-base transition-colors min-h-[44px]"
      >
        Continue →
      </button>
    </div>
  )
}

// ── Dynamic field renderer (inline — not extracted to avoid premature abstraction) ──

interface DynamicFieldInputProps {
  field: (typeof DYNAMIC_FIELDS)[string][number]
  value: string | number | boolean | undefined
  onChange: (v: string | number | boolean) => void
}

function DynamicFieldInput({ field, value, onChange }: DynamicFieldInputProps) {
  if (field.type === 'pills' && field.options) {
    return (
      <div>
        <label className="text-sm font-medium text-gray-700 mb-2 block">{field.label}</label>
        <div className="flex gap-2 flex-wrap">
          {field.options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(opt)}
              className={cn(
                'px-3 py-1.5 rounded-full border text-sm font-medium transition-all min-h-[44px]',
                value === opt
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
              )}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>
    )
  }

  if (field.type === 'select' && field.options) {
    return (
      <div>
        <label className="text-sm font-medium text-gray-700 mb-1.5 block">{field.label}</label>
        <select
          value={String(value ?? '')}
          onChange={(e) => onChange(e.target.value)}
          className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary min-h-[44px]"
        >
          <option value="">Select {field.label}</option>
          {field.options.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      </div>
    )
  }

  if (field.type === 'toggle') {
    return (
      <label className="flex items-center gap-3 cursor-pointer min-h-[44px]">
        <input
          type="checkbox"
          checked={Boolean(value)}
          onChange={(e) => onChange(e.target.checked)}
          className="w-4 h-4 accent-primary"
        />
        <span className="text-sm text-gray-700 font-medium">{field.label}</span>
      </label>
    )
  }

  if (field.type === 'number') {
    return (
      <div>
        <label className="text-sm font-medium text-gray-700 mb-1.5 block">{field.label}</label>
        <input
          type="number"
          value={String(value ?? '')}
          onChange={(e) => onChange(Number(e.target.value))}
          placeholder={field.placeholder}
          className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary min-h-[44px]"
        />
      </div>
    )
  }

  return (
    <div>
      <label className="text-sm font-medium text-gray-700 mb-1.5 block">{field.label}</label>
      <input
        type="text"
        value={String(value ?? '')}
        onChange={(e) => onChange(e.target.value)}
        placeholder={field.placeholder}
        className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary min-h-[44px]"
      />
    </div>
  )
}
