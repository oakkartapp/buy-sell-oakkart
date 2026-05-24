// Indian phone number validation
export function validateIndianPhone(phone: string): boolean {
  const cleaned = phone.replace(/\D/g, '').replace(/^91/, '')
  return /^[6-9]\d{9}$/.test(cleaned)
}

export function normalizePhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, '')
  if (cleaned.startsWith('91') && cleaned.length === 12) {
    return cleaned.slice(2)
  }
  return cleaned
}

export function formatWhatsAppLink(phone: string, message?: string): string {
  const normalized = normalizePhone(phone)
  const base = `https://wa.me/91${normalized}`
  if (message) {
    return `${base}?text=${encodeURIComponent(message)}`
  }
  return base
}
