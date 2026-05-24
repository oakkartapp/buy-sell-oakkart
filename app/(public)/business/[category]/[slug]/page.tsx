import type { Metadata } from 'next'

interface Props {
  params: { category: string; slug: string }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return {
    title: `${params.slug} | Oakkart Business`,
  }
}

export default function BusinessStorefrontPage({ params }: Props) {
  return (
    <div className="container-page section">
      <h1 className="text-2xl font-display font-bold text-dark">
        Business Storefront
      </h1>
      <p className="text-muted mt-2">
        {params.category} / {params.slug}
      </p>
      <p className="text-muted text-sm mt-4">Full storefront coming in Month 3.</p>
    </div>
  )
}
