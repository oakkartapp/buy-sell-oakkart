export function buildWhatsAppUrl(phone: string, message: string): string {
  const clean = phone.replace(/\D/g, '')
  const withCode = clean.startsWith('91') ? clean : `91${clean}`
  return `https://wa.me/${withCode}?text=${encodeURIComponent(message)}`
}

export function buildListingWhatsAppUrl(phone: string, title: string): string {
  const message = `Hi, I saw your listing on Oakkart: ${title}. Is it still available?`
  return buildWhatsAppUrl(phone, message)
}
