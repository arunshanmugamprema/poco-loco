// src/app/layout.tsx
import type { Metadata } from 'next'
import { Playfair_Display, DM_Sans, DM_Mono } from 'next/font/google'
import { Toaster } from 'react-hot-toast'
import { ThemeProvider } from 'next-themes'
import AuthProvider from '@/components/layout/AuthProvider'
import CurrencyDetector from '@/components/layout/CurrencyDetector'
import CartDrawer from '@/components/cart/CartDrawer'
import SearchModal from '@/components/layout/SearchModal'
import '@/styles/globals.css'

// ── Fonts (next/font — zero layout shift, self-hosted by Next.js) ─────────────

const playfair = Playfair_Display({
  subsets:  ['latin'],
  variable: '--font-display',
  display:  'swap',
  weight:   ['400', '600'],
  style:    ['normal', 'italic'],
})

const dmSans = DM_Sans({
  subsets:  ['latin'],
  variable: '--font-sans',
  display:  'swap',
  weight:   ['300', '400', '500', '600'],
})

const dmMono = DM_Mono({
  subsets:  ['latin'],
  variable: '--font-mono',
  display:  'swap',
  weight:   ['400'],
})

// ── Metadata ──────────────────────────────────────────────────────────────────

export const metadata: Metadata = {
  title:       { default: 'Poco Loco — Premium T-Shirts', template: '%s | Poco Loco' },
  description: 'Premium heavyweight t-shirts. Minimal design, exceptional quality.',
  keywords:    ['premium tshirts', 'heavyweight tee', 'minimal fashion', 'poco loco'],
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'),
  openGraph: {
    type:        'website',
    siteName:    'Poco Loco',
    title:       'Poco Loco — Premium T-Shirts',
    description: 'Minimal. Premium. Built to last.',
  },
  twitter: {
    card:  'summary_large_image',
    title: 'Poco Loco — Premium T-Shirts',
  },
  robots: { index: true, follow: true },
}

// ── Root layout ───────────────────────────────────────────────────────────────

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${dmSans.variable} ${dmMono.variable}`}
      suppressHydrationWarning
    >
      <body className="font-sans antialiased">
        <AuthProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            disableTransitionOnChange={false}
          >
            <CurrencyDetector />
            {children}

            {/* Global overlays */}
            <CartDrawer />
            <SearchModal />

            <Toaster
              position="bottom-center"
              toastOptions={{
                duration: 3000,
                style: {
                  background:   '#111111',
                  color:        '#ffffff',
                  borderRadius: '0px',
                  fontSize:     '13px',
                  fontFamily:   'var(--font-sans)',
                  padding:      '12px 16px',
                },
                success: { iconTheme: { primary: '#4ade80', secondary: '#111' } },
                error:   { iconTheme: { primary: '#f87171', secondary: '#111' } },
              }}
            />
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
