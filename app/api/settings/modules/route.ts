import { getModuleSettings } from '@/lib/settings/getModuleSettings'

export async function GET() {
  const settings = await getModuleSettings()
  return Response.json(settings, {
    headers: {
      // Browser + CDN cache for 60 s; serve stale for up to 5 min while revalidating
      'Cache-Control': 'public, max-age=60, s-maxage=60, stale-while-revalidate=300',
    },
  })
}
