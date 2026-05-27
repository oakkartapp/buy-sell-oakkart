import { updateSession } from '@/lib/supabase/middleware'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  // Always run auth session update first
  const response = await updateSession(request)

  const { pathname } = request.nextUrl

  const isBusinessRoute =
    pathname.startsWith('/business') ||
    pathname.startsWith('/register/business') ||
    pathname.startsWith('/dashboard/business') ||
    pathname === '/list-your-business'

  if (isBusinessRoute) {
    try {
      const settingsRes = await fetch(new URL('/api/settings/modules', request.url))
      const settings = (await settingsRes.json()) as { business: boolean }

      if (!settings.business) {
        return NextResponse.redirect(new URL('/', request.url))
      }
    } catch {
      // Fail closed for business routes — hide when settings are unavailable
      return NextResponse.redirect(new URL('/', request.url))
    }
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
