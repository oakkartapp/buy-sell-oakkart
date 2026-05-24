export function generateSlug(text: string): string {
  const slug = text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .trim()
  // Non-ASCII names (Hindi/regional scripts) produce empty slug — use random ID fallback
  return slug || Math.random().toString(36).slice(2, 10)
}

export function generateListingSlug(title: string, city: string, id: string): string {
  const titleSlug = generateSlug(title)
  const citySlug = generateSlug(city)
  return `${titleSlug}-${citySlug}-${id.slice(0, 8)}`
}

export function generateBusinessSlug(name: string): string {
  return generateSlug(name)
}
