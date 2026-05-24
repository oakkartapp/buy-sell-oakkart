export const metadata = {
  title: 'Local Services in Mumbai | Oakkart Services',
  description: 'Find trusted local service providers in Mumbai. Plumbers, electricians, packers and movers, AC repair and more. Get free quotes on WhatsApp.',
  alternates: { canonical: 'https://oakkart.com/services' },
  openGraph: {
    title: 'Local Services in Mumbai | Oakkart Services',
    description: 'Find trusted local service providers in Mumbai.',
    url: 'https://oakkart.com/services',
    type: 'website' as const,
  },
}

export default function ServicesPage() {
  return (
    <div className="container-page section">
      <h1 className="text-2xl font-display font-bold text-dark">Services</h1>
      <p className="text-muted mt-2">Coming soon...</p>
    </div>
  )
}
