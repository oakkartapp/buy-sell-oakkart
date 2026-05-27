'use client'

import { useEffect, useState } from 'react'
import { ShoppingBag, Wrench, Building2, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { toggleModule } from '@/app/actions/settings'
import type { ModuleSettings } from '@/lib/settings/getModuleSettings'

interface ModuleDef {
  key: keyof ModuleSettings
  label: string
  description: string
  Icon: LucideIcon
  iconColor: string
  canDisable: boolean
}

const MODULE_DEFS: ModuleDef[] = [
  {
    key: 'market',
    label: 'Market',
    description: 'C2C buy & sell classifieds',
    Icon: ShoppingBag,
    iconColor: 'text-amber-600',
    canDisable: false,
  },
  {
    key: 'services',
    label: 'Services',
    description: 'Local service professionals',
    Icon: Wrench,
    iconColor: 'text-indigo-600',
    canDisable: true,
  },
  {
    key: 'business',
    label: 'Business',
    description: 'B2B supplier directory',
    Icon: Building2,
    iconColor: 'text-teal-600',
    canDisable: true,
  },
]

const DEFAULT_MODULES: ModuleSettings = { market: true, services: true, business: false }

export default function AdminSettingsPage() {
  const [modules, setModules] = useState<ModuleSettings>(DEFAULT_MODULES)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [pendingToggle, setPendingToggle] = useState<{ key: keyof ModuleSettings; value: boolean } | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/settings/modules')
      .then((r) => r.json())
      .then((data: ModuleSettings) => {
        setModules(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  function requestToggle(key: keyof ModuleSettings) {
    const def = MODULE_DEFS.find((m) => m.key === key)
    if (!def?.canDisable) return
    setPendingToggle({ key, value: !modules[key] })
    setError(null)
  }

  function cancelToggle() {
    setPendingToggle(null)
  }

  async function confirmToggle() {
    if (!pendingToggle) return
    setSaving(true)
    setError(null)
    try {
      const result = await toggleModule(pendingToggle.key, pendingToggle.value)
      if (result.success) {
        setModules((prev) => ({ ...prev, [pendingToggle.key]: pendingToggle.value }))
      } else {
        setError(result.error ?? 'Something went wrong')
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setSaving(false)
      setPendingToggle(null)
    }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-display font-bold text-dark mb-1">Platform Settings</h1>
      <p className="text-sm text-muted mb-8">Manage module visibility and platform configuration.</p>

      <section className="bg-white rounded-2xl border border-gray-200 p-6 mb-6">
        <h2 className="font-semibold text-dark mb-1">Module Visibility</h2>
        <p className="text-sm text-muted mb-5">
          Toggle which sections are visible to users. Changes take effect within 60 seconds — no redeployment needed.
        </p>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {MODULE_DEFS.map((mod) => {
              const isOn = modules[mod.key]
              return (
                <div key={mod.key} className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center shrink-0">
                      <mod.Icon className={cn('w-5 h-5', mod.iconColor)} />
                    </div>
                    <div>
                      <p className="font-medium text-dark text-sm">{mod.label}</p>
                      <p className="text-xs text-muted">{mod.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        'text-xs font-medium px-2.5 py-1 rounded-full',
                        isOn ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                      )}
                    >
                      {isOn ? 'Live' : 'Hidden'}
                    </span>

                    <button
                      onClick={() => requestToggle(mod.key)}
                      disabled={!mod.canDisable || saving}
                      title={!mod.canDisable ? 'Market cannot be disabled' : undefined}
                      aria-label={`Toggle ${mod.label} ${isOn ? 'off' : 'on'}`}
                      className={cn(
                        'relative w-11 h-6 rounded-full transition-colors duration-200',
                        'disabled:opacity-50 disabled:cursor-not-allowed',
                        isOn ? 'bg-primary' : 'bg-gray-300'
                      )}
                    >
                      <span
                        className={cn(
                          'absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200',
                          isOn && 'translate-x-5'
                        )}
                      />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {pendingToggle && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4">
          <p className="text-sm font-semibold text-amber-900">Are you sure?</p>
          <p className="text-xs text-amber-700 mt-1">
            This change affects all users within 60 seconds.
          </p>
          <div className="flex gap-3 mt-3">
            <button
              onClick={confirmToggle}
              disabled={saving}
              className="bg-primary text-white text-sm font-semibold px-4 py-2 rounded-lg disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Confirm'}
            </button>
            <button
              onClick={cancelToggle}
              disabled={saving}
              className="border border-gray-300 text-gray-700 text-sm font-semibold px-4 py-2 rounded-lg disabled:opacity-60"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}
    </div>
  )
}
