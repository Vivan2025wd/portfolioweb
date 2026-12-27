import type { Metadata } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import { ThemeProvider } from 'next-themes'
import { Toaster } from 'sonner'
import { getPublicProfile, getWebsiteSettings } from '@/lib/queries/public'
import { hexToHslTuple } from '@/lib/utils/image'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
})

export async function generateMetadata(): Promise<Metadata> {
  const [settings, profile] = await Promise.all([
    getWebsiteSettings(),
    getPublicProfile(),
  ])

  const siteTitle =
    settings?.meta_title ||
    (profile ? `${profile.name} — ${profile.title}` : 'Studio — Graphic Designer')
  const description =
    settings?.meta_description ||
    profile?.hero_intro ||
    'Portfolio of an independent professional graphic designer.'

  return {
    title: {
      default: siteTitle,
      template: `%s | ${profile?.name ?? 'Studio'}`,
    },
    description,
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
    icons: settings?.favicon_url ? { icon: settings.favicon_url } : undefined,
    openGraph: {
      title: siteTitle,
      description,
      type: 'website',
      images: profile?.profile_image ? [{ url: profile.profile_image }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: siteTitle,
      description,
    },
  }
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const settings = await getWebsiteSettings()
  const accentHsl = hexToHslTuple(settings?.accent_color)

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${playfair.variable}`}
      style={
        accentHsl
          ? ({ '--accent': accentHsl } as React.CSSProperties)
          : undefined
      }
    >
      <body className="font-sans">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          {children}
          <Toaster position="bottom-right" richColors />
        </ThemeProvider>
      </body>
    </html>
  )
}
