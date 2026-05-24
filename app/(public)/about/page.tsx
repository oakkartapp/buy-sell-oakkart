export const metadata = {
  title: "About Oakkart | Mumbai's Trusted Local Marketplace",
  description: "Oakkart is Mumbai's community-backed marketplace for buying, selling and hiring locally. Learn about our mission and how we keep transactions safe.",
  alternates: { canonical: 'https://oakkart.com/about' },
  openGraph: {
    title: "About Oakkart | Mumbai's Trusted Local Marketplace",
    description: "Oakkart is Mumbai's community-backed marketplace for buying, selling and hiring locally.",
    url: 'https://oakkart.com/about',
    type: 'website' as const,
  },
}

export default function AboutPage() {
  return (
    <div className="container-page section">
      <h1 className="text-2xl font-display font-bold text-dark">About</h1>
      <p className="text-muted mt-2">Coming soon...</p>
    </div>
  )
}
