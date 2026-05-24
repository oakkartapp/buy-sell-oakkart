import Link from 'next/link'

interface Category {
  icon: string
  name: string
}

interface CardConfig {
  id: string
  emoji: string
  title: string
  subtitle: string
  href: string
  sectionId: string
  ctaText: string
  ctaColor: string
  gradientFrom: string
  gradientTo: string
  categories: Category[]
  searchPlaceholder: string
}

const CARDS: CardConfig[] = [
  {
    id: 'market',
    emoji: '🛒',
    title: 'Market',
    subtitle: 'Buy & Sell Locally',
    href: '/market',
    sectionId: 'market-section',
    ctaText: 'Browse Marketplace →',
    ctaColor: 'bg-white text-amber-600 hover:bg-amber-50',
    gradientFrom: 'from-amber-600',
    gradientTo: 'to-amber-800',
    searchPlaceholder: 'Search listings...',
    categories: [
      { icon: '📱', name: 'Mobiles' },
      { icon: '🛋', name: 'Furniture' },
      { icon: '🚗', name: 'Vehicles' },
      { icon: '📚', name: 'Books' },
      { icon: '❄️', name: 'Appliances' },
      { icon: '👗', name: 'Fashion' },
    ],
  },
  {
    id: 'services',
    emoji: '🔧',
    title: 'Services',
    subtitle: 'Hire Trusted Professionals',
    href: '/services',
    sectionId: 'services-section',
    ctaText: 'Find Services →',
    ctaColor: 'bg-white text-blue-600 hover:bg-blue-50',
    gradientFrom: 'from-blue-600',
    gradientTo: 'to-blue-800',
    searchPlaceholder: 'Search services...',
    categories: [
      { icon: '❄️', name: 'AC Repair' },
      { icon: '⚡', name: 'Electrician' },
      { icon: '🚛', name: 'Packers & Movers' },
      { icon: '🧹', name: 'Cleaning' },
      { icon: '💇', name: 'Salon' },
      { icon: '🪚', name: 'Carpenter' },
    ],
  },
  {
    id: 'business',
    emoji: '🏢',
    title: 'Business',
    subtitle: 'Source & Trade B2B',
    href: '/business',
    sectionId: 'business-section',
    ctaText: 'Explore Business →',
    ctaColor: 'bg-white text-teal-700 hover:bg-teal-50',
    gradientFrom: 'from-teal-700',
    gradientTo: 'to-teal-900',
    searchPlaceholder: 'Search suppliers...',
    categories: [
      { icon: '🏭', name: 'Manufacturing' },
      { icon: '🧵', name: 'Wholesale' },
      { icon: '⚙️', name: 'Machinery' },
      { icon: '📦', name: 'Packaging' },
      { icon: '🥘', name: 'Food & FMCG' },
      { icon: '🔩', name: 'Hardware' },
    ],
  },
]

export default function ExperienceCards() {
  return (
    <div className="flex flex-col md:flex md:flex-row gap-3 px-4 md:px-8 pb-8 md:h-[58vh]">
      {CARDS.map((card) => (
        <div key={card.id} className="experience-card-wrapper">
          {/* ── Mobile: simple tap-to-navigate card ── */}
          <Link
            href={card.href}
            className={`md:hidden flex items-center h-[120px] rounded-2xl bg-gradient-to-br ${card.gradientFrom} ${card.gradientTo} px-5 gap-4`}
          >
            <span className="text-3xl">{card.emoji}</span>
            <div className="flex-1">
              <h2 className="font-display font-bold text-white text-xl">{card.title}</h2>
              <p className="font-body text-white/70 text-sm mt-0.5">{card.subtitle}</p>
            </div>
            <span className="text-white/60 text-xl">→</span>
          </Link>

          {/* ── Desktop: expanding hover card ── */}
          <div
            className={`hidden md:flex flex-col h-full rounded-2xl bg-gradient-to-br ${card.gradientFrom} ${card.gradientTo} overflow-hidden group relative cursor-default`}
          >
            {/* Expanded content — fades in on hover */}
            <div className="flex-1 overflow-hidden opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-150 p-6 flex flex-col justify-between min-h-0">
              {/* Mini category grid */}
              <div className="grid grid-cols-2 gap-2 mb-4">
                {card.categories.map((cat) => (
                  <div
                    key={cat.name}
                    className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2"
                  >
                    <span className="text-sm">{cat.icon}</span>
                    <span className="text-white/90 text-xs font-body font-medium truncate">
                      {cat.name}
                    </span>
                  </div>
                ))}
              </div>

              {/* Search bar */}
              <form action={card.href} method="GET" className="mb-4">
                <div className="flex bg-white/20 backdrop-blur rounded-xl overflow-hidden">
                  <input
                    name="q"
                    placeholder={card.searchPlaceholder}
                    className="flex-1 bg-transparent text-white placeholder:text-white/50 px-4 py-2.5 text-sm font-body focus:outline-none min-w-0"
                  />
                  <button
                    type="submit"
                    className="bg-white/20 hover:bg-white/30 px-4 text-white transition-colors shrink-0"
                  >
                    →
                  </button>
                </div>
              </form>

              {/* CTA */}
              <Link
                href={card.href}
                className={`block w-full ${card.ctaColor} font-body font-bold text-center py-3 rounded-xl transition-colors text-sm`}
              >
                {card.ctaText}
              </Link>
            </div>

            {/* Always-visible collapsed content */}
            <div className="p-6 shrink-0">
              <div className="text-4xl mb-3">{card.emoji}</div>
              <h2 className="font-display font-bold text-white text-xl md:text-2xl">
                {card.title}
              </h2>
              <p className="font-body text-white/70 text-sm mt-1">{card.subtitle}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
