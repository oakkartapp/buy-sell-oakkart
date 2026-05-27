'use client'

import { useEffect, useMemo, useState, useTransition } from 'react'
import { Plus, Pencil, Trash2, Loader2, Package } from 'lucide-react'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils/cn'
import { createClient } from '@/lib/supabase/client'
import { createPackage, updatePackage, deletePackage } from '@/app/actions/providers'
import type { PackageCreate } from '@/app/actions/providers'

interface ServicePackage {
  id: string
  name: string
  service_type: string | null
  tier: string | null
  price: number
  original_price: number | null
  duration_mins: number | null
  unit: string | null
  description: string | null
  what_is_included: string[]
  is_most_booked: boolean
  display_order: number
  is_available: boolean
}

const TIER_OPTIONS = ['standard', 'economy', 'premium']
const SERVICE_TYPE_OPTIONS = ['Service', 'Repair', 'Installation', 'Annual Plan', 'Consultation']

function PackageForm({
  initial,
  onSave,
  onCancel,
  isLoading,
}: {
  initial?: Partial<ServicePackage>
  onSave: (data: PackageCreate) => void
  onCancel: () => void
  isLoading: boolean
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [serviceType, setServiceType] = useState(initial?.service_type ?? '')
  const [tier, setTier] = useState(initial?.tier ?? 'standard')
  const [price, setPrice] = useState(initial?.price ? String(initial.price) : '')
  const [originalPrice, setOriginalPrice] = useState(initial?.original_price ? String(initial.original_price) : '')
  const [durationMins, setDurationMins] = useState(initial?.duration_mins ? String(initial.duration_mins) : '')
  const [unit, setUnit] = useState(initial?.unit ?? 'visit')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [included, setIncluded] = useState<string[]>(initial?.what_is_included ?? [])
  const [includedInput, setIncludedInput] = useState('')
  const [isMostBooked, setIsMostBooked] = useState(initial?.is_most_booked ?? false)

  const addIncludedItem = () => {
    const item = includedInput.trim()
    if (item && !included.includes(item)) {
      setIncluded((prev) => [...prev, item])
    }
    setIncludedInput('')
  }

  const removeIncludedItem = (item: string) => {
    setIncluded((prev) => prev.filter((i) => i !== item))
  }

  return (
    <div className="space-y-4 bg-gray-50 rounded-2xl p-5 border border-gray-200">
      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1">Package Name *</label>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. AC Service — 1 Unit" className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1.5">Service Type</label>
        <div className="flex flex-wrap gap-2">
          {SERVICE_TYPE_OPTIONS.map((opt) => (
            <button key={opt} type="button" onClick={() => setServiceType(opt === serviceType ? '' : opt)}
              className={cn('px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors', serviceType === opt ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-700 border-gray-300 hover:border-indigo-400')}
            >{opt}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Tier</label>
          <select value={tier} onChange={(e) => setTier(e.target.value)} className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 bg-white capitalize">
            {TIER_OPTIONS.map((t) => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Unit</label>
          <input type="text" value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="visit / hr / session" className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Price (₹) *</label>
          <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="499" className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Original Price (optional)</label>
          <input type="number" value={originalPrice} onChange={(e) => setOriginalPrice(e.target.value)} placeholder="699" className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1">Duration (minutes)</label>
        <input type="number" value={durationMins} onChange={(e) => setDurationMins(e.target.value)} placeholder="60" className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1">Description</label>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} placeholder="Brief description of this package" className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 resize-none" />
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1.5">What&apos;s Included</label>
        <div className="flex gap-2 mb-2">
          <input type="text" value={includedInput} onChange={(e) => setIncludedInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addIncludedItem())} placeholder="Type and press Enter" className="flex-1 border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-indigo-500" />
          <button type="button" onClick={addIncludedItem} className="px-3 py-2 bg-indigo-600 text-white rounded-xl text-sm hover:bg-indigo-700">Add</button>
        </div>
        {included.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {included.map((item) => (
              <span key={item} className="flex items-center gap-1 bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-medium px-2.5 py-1 rounded-full">
                {item}
                <button onClick={() => removeIncludedItem(item)} className="text-indigo-400 hover:text-indigo-700 ml-0.5">×</button>
              </span>
            ))}
          </div>
        )}
      </div>

      <label className="flex items-center gap-2 cursor-pointer">
        <input type="checkbox" checked={isMostBooked} onChange={(e) => setIsMostBooked(e.target.checked)} className="w-4 h-4 rounded accent-indigo-600" />
        <span className="text-sm font-medium text-gray-700">Mark as Most Booked</span>
      </label>

      <div className="flex gap-3 pt-2">
        <button onClick={onCancel} className="flex-1 border border-gray-300 text-gray-700 font-semibold py-2.5 rounded-xl hover:bg-gray-50">Cancel</button>
        <button
          onClick={() => onSave({ name, service_type: serviceType || undefined, tier, price: parseInt(price) || 0, original_price: originalPrice ? parseInt(originalPrice) : undefined, duration_mins: durationMins ? parseInt(durationMins) : undefined, unit, description: description || undefined, what_is_included: included, is_most_booked: isMostBooked })}
          disabled={!name || !price || isLoading}
          className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2"
        >
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          Save Package
        </button>
      </div>
    </div>
  )
}

export default function ProviderPackagesPage() {
  const supabase = useMemo(() => createClient(), [])
  const [packages, setPackages] = useState<ServicePackage[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingPkg, setEditingPkg] = useState<ServicePackage | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const fetchPackages = async () => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: { user } } = await (supabase as any).auth.getUser()
      if (!user) return
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: provider } = await (supabase as any)
        .from('service_providers')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle()
      if (!provider) return

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data } = await (supabase as any)
        .from('service_packages')
        .select('id, name, service_type, tier, price, original_price, duration_mins, unit, description, what_is_included, is_most_booked, display_order, is_available')
        .eq('provider_id', provider.id)
        .eq('is_available', true)
        .order('display_order', { ascending: true })

      setPackages((data ?? []) as ServicePackage[])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchPackages() }, [supabase])

  const handleCreate = (data: PackageCreate) => {
    startTransition(async () => {
      const result = await createPackage(data)
      if (!result.success) { toast.error(result.error ?? 'Failed to create'); return }
      toast.success('Package added!')
      setShowForm(false)
      await fetchPackages()
    })
  }

  const handleUpdate = (data: PackageCreate) => {
    if (!editingPkg) return
    startTransition(async () => {
      const result = await updatePackage({ packageId: editingPkg.id, ...data })
      if (!result.success) { toast.error(result.error ?? 'Failed to update'); return }
      toast.success('Package updated!')
      setEditingPkg(null)
      await fetchPackages()
    })
  }

  const handleDelete = (pkgId: string) => {
    setConfirmDeleteId(pkgId)
  }

  const confirmDelete = () => {
    if (!confirmDeleteId) return
    const pkgId = confirmDeleteId
    setConfirmDeleteId(null)
    startTransition(async () => {
      const result = await deletePackage(pkgId)
      if (!result.success) { toast.error(result.error ?? 'Failed to delete'); return }
      toast.success('Package removed')
      await fetchPackages()
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-bold text-2xl text-gray-900">My Packages</h1>
          <p className="text-sm text-gray-500 mt-1">{packages.length} active package{packages.length !== 1 ? 's' : ''}</p>
        </div>
        {!showForm && !editingPkg && (
          <button
            onClick={() => setShowForm(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm px-4 py-2.5 rounded-xl flex items-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Package
          </button>
        )}
      </div>

      {showForm && (
        <div className="mb-6">
          <PackageForm onSave={handleCreate} onCancel={() => setShowForm(false)} isLoading={isPending} />
        </div>
      )}

      {packages.length === 0 && !showForm ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
          <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Package className="w-7 h-7 text-gray-400" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">No packages yet</h3>
          <p className="text-sm text-gray-500 max-w-xs mx-auto mb-6">
            Add your first service package so customers can see your pricing and book you.
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="bg-indigo-600 text-white font-semibold text-sm px-5 py-2.5 rounded-xl"
          >
            Add First Package
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {packages.map((pkg) => (
            <div key={pkg.id}>
              {editingPkg?.id === pkg.id ? (
                <PackageForm
                  initial={pkg}
                  onSave={handleUpdate}
                  onCancel={() => setEditingPkg(null)}
                  isLoading={isPending}
                />
              ) : (
                <div className="bg-white border border-gray-200 rounded-2xl p-4 flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <p className="font-semibold text-gray-900 text-sm">{pkg.name}</p>
                      {pkg.is_most_booked && (
                        <span className="bg-amber-100 text-amber-700 text-[10px] font-bold px-2 py-0.5 rounded-full">Most Booked</span>
                      )}
                      {pkg.tier && (
                        <span className="bg-indigo-50 text-indigo-600 text-[10px] font-bold px-2 py-0.5 rounded-full capitalize">{pkg.tier}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-sm text-gray-600">
                      <span className="font-mono font-bold text-gray-900">₹{pkg.price.toLocaleString('en-IN')}</span>
                      {pkg.original_price && (
                        <span className="text-xs text-gray-400 line-through">₹{pkg.original_price.toLocaleString('en-IN')}</span>
                      )}
                      {pkg.duration_mins && <span className="text-xs text-gray-500">{pkg.duration_mins} mins</span>}
                    </div>
                    {pkg.what_is_included.length > 0 && (
                      <p className="text-xs text-gray-400 mt-1 truncate">{pkg.what_is_included.join(' · ')}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {confirmDeleteId === pkg.id ? (
                      <>
                        <button
                          onClick={confirmDelete}
                          disabled={isPending}
                          className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 px-2.5 py-1.5 rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50"
                        >
                          Delete
                        </button>
                        <button
                          onClick={() => setConfirmDeleteId(null)}
                          className="text-xs font-semibold text-gray-600 bg-gray-50 border border-gray-200 px-2.5 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => setEditingPkg(pkg)} className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(pkg.id)} disabled={isPending} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
