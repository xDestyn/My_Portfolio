import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { profile } from '@/lib/site'
import { getNotes } from '@/lib/notes'
import { UIProvider } from '@/components/ui-provider'
import { Nav } from '@/components/nav'
import { Footer } from '@/components/footer'
import './globals.css'

const sans = Geist({ subsets: ['latin'], variable: '--font-geist-sans' })
const mono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })

export const metadata: Metadata = {
  metadataBase: new URL(profile.url),
  title: { default: `${profile.name} — ${profile.title}`, template: `%s · ${profile.name}` },
  description: profile.summary,
  openGraph: {
    type: 'website',
    siteName: profile.name,
    title: `${profile.name} — ${profile.title}`,
    description: profile.tagline,
  },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = { themeColor: '#09090b' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const notes = getNotes().map(({ slug, title }) => ({ slug, title }))
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body className="min-h-dvh">
        <div className="bg-grid pointer-events-none fixed inset-x-0 top-0 -z-10 h-[70vh]" />
        <UIProvider notes={notes}>
          <Nav />
          <main id="main" className="mx-auto max-w-6xl px-4 pt-24 pb-16 sm:px-6">
            {children}
          </main>
          <Footer />
        </UIProvider>
      </body>
    </html>
  )
}
