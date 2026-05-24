import { ShieldCheck, MapPin, Package, Users } from 'lucide-react'

const STATS = [
  { value: '500+', label: 'Verified Sellers', icon: ShieldCheck },
  { value: '4', label: 'Cities Active', icon: MapPin },
  { value: '10,000+', label: 'Listings', icon: Package },
  { value: '31K+', label: 'Community Members', icon: Users },
]

export default function StatsBar() {
  return (
    <section className="bg-gray-50 border-y border-gray-300 py-8">
      <div className="container-page">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {STATS.map(({ value, label, icon: Icon }) => (
            <div key={label} className="text-center">
              <Icon className="w-5 h-5 text-primary mx-auto mb-2" />
              <div className="font-mono text-2xl md:text-3xl font-bold text-dark">{value}</div>
              <div className="font-body text-sm text-muted mt-1">{label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
