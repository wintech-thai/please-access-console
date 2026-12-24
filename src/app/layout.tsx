import type { Metadata, Viewport } from 'next'
import { cache } from 'react'
import { Toaster } from 'sonner'
import { BrandProvider, type AdminConfig } from '@/context/BrandContext'
import './globals.css'

const BACKEND_URL = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || ''
const APP_TYPE = 'PLEASE-ACCESS'

// Wrapped in React.cache() so generateMetadata() and RootLayout() below share one
// backend call per request instead of two — this fetch is uncached (no-store), which
// makes the whole app dynamic, so it re-runs on every single client-side navigation.
const fetchInitialBrandConfig = cache(async (): Promise<AdminConfig | null> => {
  try {
    const res = await fetch(
      `${BACKEND_URL}/admin-api/AdminConfiguration/org/global/action/GetBrandConfig`,
      { method: 'GET', headers: { 'Content-Type': 'application/json', 'Onix-Application-Type': APP_TYPE }, cache: 'no-store' }
    )
    if (!res.ok) return null
    const raw = await res.json()
    return (raw?.configuration ?? raw?.data ?? raw) as AdminConfig
  } catch { return null }
})

export async function generateMetadata(): Promise<Metadata> {
  const config = await fetchInitialBrandConfig()
  const s = config?.status?.toLowerCase() ?? ''
  const active = s === 'active' || s.startsWith('enable')
  const title = active && config?.brandConfig?.brandName ? config.brandConfig.brandName : 'PLEASE ACCESS'
  // app/icon.svg (the static file-convention favicon) never reflects an uploaded brand
  // logo — override it explicitly when one is configured. generateMetadata runs fresh
  // per request, so Date.now() here is a safe cache-buster (no stale-React-state concern
  // like the client-side navbar logo had).
  const hasLogo = active && !!config?.brandConfig?.logoImageUrl
  return {
    title,
    description: 'Please Access - WiFi Access Management',
    ...(hasLogo ? { icons: { icon: `/api/brand-logo?v=${Date.now()}` } } : {}),
  }
}

export const viewport: Viewport = { width: 'device-width', initialScale: 1 }

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const initialConfig = await fetchInitialBrandConfig()
  return (
    <html lang="th" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `
          try {
            var root = document.documentElement;
            var tn = localStorage.getItem('brandThemeName');
            if (tn) root.setAttribute('data-theme', tn);
            var v = localStorage.getItem('brandThemeVars');
            if (v) { var vars = JSON.parse(v); Object.keys(vars).forEach(function(k){ root.style.setProperty(k, vars[k]); }); }
          } catch(e) {}
        `}} />
      </head>
      <body className="font-sans">
        <BrandProvider initialConfig={initialConfig}>
          {children}
        </BrandProvider>
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  )
}
