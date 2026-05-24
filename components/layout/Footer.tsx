import Link from 'next/link'
import { CITIES } from '@/lib/constants/cities'
import { MARKET_CATEGORIES, SERVICES_CATEGORIES } from '@/lib/constants/categories'

const footerMarketCats = MARKET_CATEGORIES.slice(0, 6)
const footerServiceCats = SERVICES_CATEGORIES.slice(0, 6)
const footerCities = CITIES.slice(0, 4)

export default function Footer() {
  return (
    <footer className="bg-dark text-gray-300 mt-16">
      {/* Main footer grid */}
      <div className="container-page pt-12 pb-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <div className="h-8 w-8 bg-primary rounded-card flex items-center justify-center flex-shrink-0">
                <span className="text-white font-display font-bold text-lg leading-none">O</span>
              </div>
              <span className="font-display font-bold text-xl text-white">Oakkart</span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed mb-4">
              Buy. Sell. Hire. Trade. Locally.<br />
              Mumbai&apos;s most trusted hyperlocal commerce platform.
            </p>
            <div className="flex items-center gap-3">
              {/* WhatsApp community */}
              <a
                href="#"
                className="text-xs text-gray-400 hover:text-white transition-colors flex items-center gap-1"
                aria-label="Join WhatsApp community"
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                Join Community
              </a>
            </div>
          </div>

          {/* Market categories */}
          <div>
            <h3 className="text-sm font-display font-semibold text-white mb-3">
              Oakkart Market
            </h3>
            <ul className="space-y-2">
              {footerMarketCats.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/market/${cat.slug}`}
                    className="text-sm text-gray-400 hover:text-white transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/market"
                  className="text-sm text-primary-300 hover:text-primary-200 transition-colors font-medium"
                >
                  View all →
                </Link>
              </li>
            </ul>
          </div>

          {/* Services categories */}
          <div>
            <h3 className="text-sm font-display font-semibold text-white mb-3">
              Oakkart Services
            </h3>
            <ul className="space-y-2">
              {footerServiceCats.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/services/${cat.slug}`}
                    className="text-sm text-gray-400 hover:text-white transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/services"
                  className="text-sm text-primary-300 hover:text-primary-200 transition-colors font-medium"
                >
                  View all →
                </Link>
              </li>
            </ul>
          </div>

          {/* Company links + cities */}
          <div>
            <h3 className="text-sm font-display font-semibold text-white mb-3">Company</h3>
            <ul className="space-y-2 mb-6">
              {[
                { label: 'About Oakkart', href: '/about' },
                { label: 'Contact Us', href: '/contact' },
                { label: 'Advertise', href: '/advertise' },
                { label: 'Safety Tips', href: '/safety-tips' },
                { label: 'List Your Business', href: '/list-your-business' },
              ].map(({ label, href }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-sm text-gray-400 hover:text-white transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>

            <h3 className="text-sm font-display font-semibold text-white mb-3">Cities</h3>
            <ul className="space-y-2">
              {footerCities.map((city) => (
                <li key={city.slug}>
                  <Link
                    href={`/${city.slug}`}
                    className="text-sm text-gray-400 hover:text-white transition-colors"
                  >
                    Oakkart {city.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="container-page py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-gray-500">
            © 2025 Oakkart. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            {[
              { label: 'Privacy Policy', href: '/privacy' },
              { label: 'Terms of Service', href: '/terms' },
              { label: 'Refund Policy', href: '/refund' },
            ].map(({ label, href }) => (
              <Link
                key={href}
                href={href}
                className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
