import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ user: null, profile: null })
  }

  const { data: profile } = await supabase
    .from('users')
    .select('name, avatar_url, user_type')
    .eq('id', user.id)
    .single()

  return NextResponse.json({
    user: { id: user.id, email: user.email },
    profile: profile as { name: string | null; avatar_url: string | null; user_type: string | null } | null,
  })
}
