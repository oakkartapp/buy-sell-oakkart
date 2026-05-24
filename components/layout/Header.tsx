'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X, Plus, User, ShoppingBag, Wrench, Building2 } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import SmartSearchBar from '@/components/search/SmartSearchBar'

const navLinks = [
  { label: 'Market', href: '/market', icon: ShoppingBag },
  { label: 'Services', href: '/services', icon: Wrench },
  { label: 'Business', href: '/business', icon: Building2 },
]

export default function Header() {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-50 w-full bg-white/95 backdrop-blur-sm transition-shadow duration-200',
          scrolled ? 'shadow-header' : 'border-b border-gray-100'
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
              <SmartSearchBar className="w-full" />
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
              <Link
                href="/dashboard/post"
                className="hidden sm:inline-flex items-center gap-1.5 bg-accent text-white text-sm font-medium px-3 py-2 rounded-button hover:bg-accent/90 transition-colors touch-target"
              >
                <Plus className="h-4 w-4" />
                <span className="hidden lg:inline">Post Free</span>
              </Link>

              <Link
                href="/login"
                className="flex items-center gap-1.5 text-sm text-muted hover:text-dark transition-colors px-2 py-1.5"
              >
                <User className="h-4 w-4" />
                <span className="hidden lg:block">Login</span>
              </Link>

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
            <SmartSearchBar className="w-full" />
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
              <div className="pt-2 border-t border-gray-100 mt-1">
                <Link
                  href="/dashboard/post"
                  className="flex items-center justify-center gap-2 bg-accent text-white py-3 rounded-button font-medium text-sm"
                >
                  <Plus className="h-4 w-4" />
                  Post Free Listing
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>
    </>
  )
}
