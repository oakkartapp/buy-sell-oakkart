import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const redirectTo = searchParams.get('redirect') ?? '/dashboard'

  if (code) {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error && data.user) {
      // Fetch existing user — expand select to grab display fields for the cookie
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: existingUser } = await (supabase as any)
        .from('users')
        .select('id, name, avatar_url')
        .eq('id', data.user.id)
        .maybeSingle()

      const isNewUser = !existingUser
      let displayName: string
      let displayAvatar: string | null

      if (isNewUser) {
        const rawAvatar: unknown = data.user.user_metadata?.avatar_url
        const safeAvatar =
          typeof rawAvatar === 'string' && /^https:\/\//i.test(rawAvatar)
            ? rawAvatar
            : null

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { error: insertError } = await (supabase as any)
          .from('users')
          .insert({
            id: data.user.id,
            name: data.user.user_metadata?.full_name ?? '',
            email: data.user.email ?? null,
            avatar_url: safeAvatar,
            user_type: 'buyer',
          })

        if (insertError) {
          console.error('[auth/callback] users insert failed:', insertError)
          return NextResponse.redirect(`${origin}/login?error=signup_failed`)
        }

        displayName =
          (data.user.user_metadata?.full_name as string) ||
          data.user.email?.split('@')[0] ||
          ''
        displayAvatar = safeAvatar
      } else {
        displayName =
          (existingUser.name as string) || data.user.email?.split('@')[0] || ''
        displayAvatar = (existingUser.avatar_url as string | null) || null
      }

      // Upsert seller_profiles
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error: spError } = await (supabase as any)
        .from('seller_profiles')
        .upsert({ user_id: data.user.id }, { onConflict: 'user_id' })

      if (spError) {
        console.error('[auth/callback] seller_profiles upsert failed:', spError)
      }

      // Build redirect
      const redirectTarget = isNewUser
        ? `${origin}/post`
        : `${origin}${redirectTo.startsWith('/') && !redirectTo.startsWith('//') ? redirectTo : '/dashboard'}`

      const response = NextResponse.redirect(redirectTarget)

      // Set display cookie — readable by client JS for instant navbar render
      response.cookies.set(
        'oak_display',
        encodeURIComponent(JSON.stringify({ name: displayName, avatar: displayAvatar })),
        {
          maxAge: 60 * 60 * 24 * 30, // 30 days
          path: '/',
          httpOnly: false,
          sameSite: 'lax',
        }
      )

      return response
    }

    console.error('[auth/callback] exchangeCodeForSession failed:', error)
  }

  return NextResponse.redirect(`${origin}/login?error=auth_failed`)
}
