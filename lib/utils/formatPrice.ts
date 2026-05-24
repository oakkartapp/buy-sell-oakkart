// Indian number formatting: 1,00,000 not 1,000,000
export function formatPrice(amount: number, showSymbol = true): string {
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(amount)

  return showSymbol ? `₹${formatted}` : formatted
}

export function formatPriceRange(min: number, max: number): string {
  return `₹${formatPrice(min, false)} – ₹${formatPrice(max, false)}`
}

export function formatPriceShort(amount: number): string {
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(1)}L`
  }
  if (amount >= 1000) {
    return `₹${(amount / 1000).toFixed(0)}K`
  }
  return `₹${amount}`
}
