import { Navbar } from '@/components/public/navbar'
import { Footer } from '@/components/public/footer'
import { getPublicProfile, getWebsiteSettings } from '@/lib/queries/public'

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [profile, settings] = await Promise.all([
    getPublicProfile(),
    getWebsiteSettings(),
  ])

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[hsl(var(--accent-foreground))]"
      >
        Skip to content
      </a>
      <Navbar brandName={profile?.name ?? 'Studio'} logoUrl={settings?.logo_url} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer profile={profile} settings={settings} />
    </div>
  )
}
