'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X, ShoppingBag, Wrench, Building2 } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import SmartSearchBar from '@/components/search/SmartSearchBar'
import AuthButton from './AuthButton'
import type { ModuleSettings } from '@/lib/settings/getModuleSettings'

export type SectionType = 'home' | 'market' | 'services' | 'business'

const ALL_NAV_LINKS = [
  { label: 'Market', href: '/market', icon: ShoppingBag, moduleKey: 'market' as keyof ModuleSettings },
  { label: 'Services', href: '/services', icon: Wrench, moduleKey: 'services' as keyof ModuleSettings },
  { label: 'Business', href: '/business', icon: Building2, moduleKey: 'business' as keyof ModuleSettings },
]

const DEFAULT_MODULES: ModuleSettings = { market: true, services: true, business: false }

const SECTION_PLACEHOLDERS: Record<SectionType, string> = {
  home: 'Search items, services, businesses...',
  market: 'Search second-hand items in Mumbai...',
  services: 'Search plumber, AC repair, salon...',
  business: 'Search suppliers & manufacturers...',
}

const SECTION_BORDER: Record<SectionType, string> = {
  home: 'border-b border-gray-100',
  market: 'border-b-2 border-amber-400',
  services: 'border-b-2 border-indigo-400',
  business: 'border-b-2 border-teal-400',
}

export default function Header() {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [modules, setModules] = useState<ModuleSettings>(DEFAULT_MODULES)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  useEffect(() => {
    fetch('/api/settings/modules')
      .then((r) => r.json())
      .then((data: ModuleSettings) => setModules(data))
      .catch(() => {})
  }, [])

  const navLinks = ALL_NAV_LINKS.filter((link) => modules[link.moduleKey])

  const section: SectionType =
    pathname.startsWith('/services') ? 'services'
    : pathname.startsWith('/business') ? 'business'
    : pathname.startsWith('/market') || pathname.startsWith('/listing') ? 'market'
    : 'home'

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-50 w-full bg-white/95 backdrop-blur-sm transition-all duration-200',
          scrolled ? 'shadow-header' : SECTION_BORDER[section]
        )}
      >
        <div className="container-page">
          <div className="flex items-center h-14 gap-3">
            {/* Logo */}
            <Link
              href="/"
              className="flex items-center gap-2 shrink-0 group"
              aria-label="Oakkart home"
            >
              <div className="h-8 w-8 bg-primary rounded-card flex items-center justify-center">
                <span className="text-white font-display font-bold text-lg leading-none">O</span>
              </div>
              <span className="hidden sm:block font-display font-bold text-lg text-dark group-hover:text-primary transition-colors">
                Oakkart
              </span>
            </Link>

            {/* Smart Search Bar — desktop */}
            <div className="hidden md:flex flex-1 max-w-2xl">
              <SmartSearchBar
                className="w-full"
                section={section}
                placeholder={SECTION_PLACEHOLDERS[section]}
              />
            </div>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-1 ml-2">
              {navLinks.map(({ label, href }) => (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    'px-3 py-1.5 rounded-card text-sm font-medium transition-colors',
                    pathname.startsWith(href)
                      ? 'text-primary bg-primary/5'
                      : 'text-muted hover:text-dark hover:bg-gray-50'
                  )}
                >
                  {label}
                </Link>
              ))}
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-2 ml-auto lg:ml-0">
              <Link href="/post">
                <button className="bg-accent hover:bg-accent/90 text-white font-semibold px-3 py-2 rounded-button text-sm flex items-center gap-1 transition-colors touch-target">
                  <span className="text-base leading-none">+</span>
                  <span className="hidden sm:inline">Post Free</span>
                </button>
              </Link>

              <AuthButton />

              {/* Hamburger */}
              <button
                className="lg:hidden p-2 rounded-card hover:bg-gray-50 transition-colors"
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label="Toggle menu"
              >
                {mobileOpen ? (
                  <X className="h-5 w-5 text-dark" />
                ) : (
                  <Menu className="h-5 w-5 text-dark" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile search row */}
          <div className="md:hidden pb-2">
            <SmartSearchBar
              className="w-full"
              section={section}
              placeholder={SECTION_PLACEHOLDERS[section]}
            />
          </div>
        </div>

        {/* Mobile nav drawer */}
        {mobileOpen && (
          <div className="lg:hidden bg-white border-t border-gray-100">
            <nav className="container-page py-3 flex flex-col gap-1">
              {navLinks.map(({ label, href, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    'flex items-center gap-3 px-3 py-3 rounded-card text-sm font-medium transition-colors',
                    pathname.startsWith(href)
                      ? 'text-primary bg-primary/5'
                      : 'text-dark hover:bg-gray-50'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </header>
    </>
  )
}
