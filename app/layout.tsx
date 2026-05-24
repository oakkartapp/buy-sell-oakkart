import type { Metadata } from 'next'
import { Sora, DM_Sans, JetBrains_Mono } from 'next/font/google'
import { Toaster } from 'react-hot-toast'
import './globals.css'

const sora = Sora({
  subsets: ['latin'],
  variable: '--font-sora',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
  weight: ['400', '500'],
})

export const metadata: Metadata = {
  title: {
    default: 'Oakkart — Buy. Sell. Hire. Trade. Locally.',
    template: '%s | Oakkart',
  },
  description:
    "Mumbai's most trusted hyperlocal marketplace. Buy & sell second-hand goods, hire local service professionals, and connect with B2B suppliers. Verified sellers, direct WhatsApp contact.",
  keywords: [
    'buy sell mumbai',
    'second hand goods mumbai',
    'local services mumbai',
    'plumber mumbai',
    'packers movers mumbai',
    'furniture for sale mumbai',
    'b2b suppliers mumbai',
    'oakkart',
  ],
  openGraph: {
    title: 'Oakkart — Buy. Sell. Hire. Trade. Locally.',
    description: "Mumbai's most trusted hyperlocal marketplace.",
    url: process.env.NEXT_PUBLIC_APP_URL ?? 'https://oakkart.com',
    siteName: 'Oakkart',
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Oakkart — Buy. Sell. Hire. Trade. Locally.',
    description: "Mumbai's most trusted hyperlocal marketplace.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en-IN"
      className={`${sora.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="antialiased">
        {children}
        <Toaster
          position="bottom-center"
          toastOptions={{
            style: { fontFamily: 'var(--font-dm-sans), sans-serif', fontSize: '14px' },
            success: { duration: 3000 },
            error: { duration: 4000 },
          }}
        />
      </body>
    </html>
  )
}
