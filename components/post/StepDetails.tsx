'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { cn } from '@/lib/utils/cn'
import { DYNAMIC_FIELDS } from '@/lib/constants/dynamicFields'
import type { PostListingFormData } from '@/lib/types/post'

const baseSchema = z.object({
  title: z
    .string()
    .min(5, 'Title must be at least 5 characters')
    .max(75, 'Title must be under 75 characters'),
  description: z
    .string()
    .min(10, 'Description too short')
    .max(4096, 'Description too long'),
  condition: z.enum(['new', 'like_new', 'good', 'fair']),
  price: z.number().min(0).max(99999999),
  is_negotiable: z.boolean(),
  is_free: z.boolean(),
})

type BaseFormValues = z.infer<typeof baseSchema>

const CONDITIONS = [
  { value: 'new', label: 'Brand New' },
  { value: 'like_new', label: 'Like New' },
  { value: 'good', label: 'Good' },
  { value: 'fair', label: 'Fair' },
] as const

interface StepDetailsProps {
  formData: PostListingFormData
  onNext: (data: Partial<PostListingFormData>) => void
  onBack: () => void
}

export default function StepDetails({ formData, onNext, onBack }: StepDetailsProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<BaseFormValues>({
    resolver: zodResolver(baseSchema),
    defaultValues: {
      title: formData.title,
      description: formData.description,
      condition: formData.condition || 'good',
      price: formData.price ?? 0,
      is_negotiable: formData.is_negotiable ?? false,
      is_free: formData.is_free ?? false,
    },
  })

  const isFree = watch('is_free')
  const condition = watch('condition')
  const titleLen = watch('title')?.length ?? 0
  const descLen = watch('description')?.length ?? 0

  const dynamicFields = DYNAMIC_FIELDS[formData.category] ?? []
  const [dynamicValues, setDynamicValues] = useState<Record<string, string | number | boolean>>(
    formData.dynamic_fields ?? {}
  )

  const setDynamic = (key: string, value: string | number | boolean) => {
    setDynamicValues((prev) => ({ ...prev, [key]: value }))
  }

  useEffect(() => {
    if (isFree) setValue('price', 0)
  }, [isFree, setValue])

  const onSubmit = (values: BaseFormValues) => {
    onNext({
      ...values,
      dynamic_fields: dynamicValues,
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <h2 className="font-display font-bold text-xl text-gray-900 mb-6">Listing Details</h2>

      {/* Title */}
      <div className="mb-5">
        <div className="flex justify-between mb-1.5">
          <label className="text-sm font-medium text-gray-700">Ad Title *</label>
          <span className="text-xs text-gray-400">{titleLen}/75</span>
        </div>
        <input
          {...register('title')}
          placeholder="e.g. '2 Seater Wooden Sofa - Good Condition'"
          className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 min-h-[44px]"
        />
        {errors.title && (
          <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>
        )}
      </div>

      {/* Condition */}
      <div className="mb-5">
        <label className="text-sm font-medium text-gray-700 mb-2 block">Condition *</label>
        <div className="flex gap-2 flex-wrap">
          {CONDITIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setValue('condition', opt.value)}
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
        {errors.condition && (
          <p className="text-red-500 text-xs mt-1">{errors.condition.message}</p>
        )}
      </div>

      {/* Price */}
      <div className="mb-5">
        <label className="text-sm font-medium text-gray-700 mb-2 block">Set a Price *</label>

        {!isFree && (
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg font-mono font-bold text-gray-700">₹</span>
            <input
              type="number"
              {...register('price', { valueAsNumber: true })}
              placeholder="0"
              className="flex-1 border border-gray-300 rounded-xl px-4 py-3 font-mono text-lg focus:outline-none focus:border-primary min-h-[44px]"
            />
          </div>
        )}

        <div className="flex gap-4">
          <label className="flex items-center gap-2 cursor-pointer min-h-[44px]">
            <input
              type="checkbox"
              {...register('is_negotiable')}
              className="w-4 h-4 accent-primary"
            />
            <span className="text-sm text-gray-700">Negotiable</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer min-h-[44px]">
            <input
              type="checkbox"
              {...register('is_free')}
              className="w-4 h-4 accent-primary"
            />
            <span className="text-sm text-gray-700">Giving away for free</span>
          </label>
        </div>
      </div>

      {/* Description */}
      <div className="mb-5">
        <div className="flex justify-between mb-1.5">
          <label className="text-sm font-medium text-gray-700">Description *</label>
          <span className="text-xs text-gray-400">{descLen}/4096</span>
        </div>
        <textarea
          {...register('description')}
          rows={4}
          placeholder="Include condition details, reason for selling, what's included, any defects..."
          className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
        />
        {errors.description && (
          <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>
        )}
      </div>

      {/* Dynamic fields */}
      {dynamicFields.length > 0 && (
        <div className="mb-5 space-y-4">
          <h3 className="font-semibold text-sm text-gray-700">Additional Details</h3>
          {dynamicFields.map((field) => (
            <DynamicFieldInput
              key={field.key}
              field={field}
              value={dynamicValues[field.key]}
              onChange={(v) => setDynamic(field.key, v)}
            />
          ))}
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
          type="submit"
          className="flex-1 bg-primary hover:bg-primary/90 text-white font-semibold py-3 rounded-xl transition-colors min-h-[44px]"
        >
          Continue →
        </button>
      </div>
    </form>
  )
}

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
            <option key={opt} value={opt}>
              {opt}
            </option>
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
