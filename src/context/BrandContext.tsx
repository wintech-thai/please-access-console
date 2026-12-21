'use client'

import React, { createContext, useContext, useEffect, useLayoutEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { applyTheme, DEFAULT_THEME } from '@/lib/brand-themes'
import type { ThemeName } from '@/lib/brand-themes'

// logoImageUrl is an <API-BASE>-prefixed placeholder the backend expects to be resolved
// server-side (see src/app/api/brand-logo/route.ts), not a direct browser-loadable URL.
const LOGO_URL = '/api/brand-logo'

// The backend always reports the same static LogoImageUrl placeholder (it resolves to
// whatever the org's current logo document is server-side) and even reuses the same
// FileDocument id across uploads, so there's no per-upload value to key a cache-buster on.
// Use a timestamp captured once per successful config load instead, so a fresh page load
// or a refresh() after Save always forces the <img> to re-fetch instead of keeping
// whatever it first rendered.
function resolveLogoUrl(version: number): string {
  return `${LOGO_URL}?v=${version}`
}

export interface BrandConfigData {
  brandName?: string
  documentId?: string
  logoPath?: string
  logoMimeType?: string
  logoImageUrl?: string
  themeName?: string
}

export interface AdminConfig {
  configId?: string
  orgId?: string
  configType?: string
  status?: string
  createdDate?: string
  brandConfig?: BrandConfigData
}

interface BrandContextValue {
  config: AdminConfig | null
  loading: boolean
  logoUrl: string
  brandName: string
  refresh: () => void
}

const BrandContext = createContext<BrandContextValue>({ config: null, loading: true, logoUrl: '', brandName: '', refresh: () => {} })

export function useBrand() { return useContext(BrandContext) }

export function isConfigActive(config: AdminConfig | null): boolean {
  const s = config?.status?.toLowerCase() ?? ''
  return s === 'active' || s.startsWith('enable')
}

function applyBrandToDOM(config: AdminConfig | null) {
  if (!config || !isConfigActive(config) || !config.brandConfig) {
    applyTheme(DEFAULT_THEME); document.title = 'PLEASE ACCESS'; return
  }
  const { brandName, themeName } = config.brandConfig
  if (themeName) applyTheme(themeName as ThemeName)
  if (brandName) document.title = brandName
}

function BrandApplier({ config, loading, brandName }: { config: AdminConfig | null; loading: boolean; brandName: string }) {
  const pathname = usePathname()
  useLayoutEffect(() => {
    if (brandName) document.title = brandName
    if (config === null) return
    applyBrandToDOM(config)
  }, [pathname, config, loading, brandName])
  return null
}

const CACHE_KEY = 'accessBrandDisplayCache'

export function BrandProvider({ children, initialConfig = null }: { children: React.ReactNode; initialConfig?: AdminConfig | null }) {
  const initActive = isConfigActive(initialConfig)
  const initName = initActive && initialConfig?.brandConfig?.brandName ? initialConfig.brandConfig.brandName : ''
  const rawInitLogoUrl = initActive && initialConfig?.brandConfig?.logoImageUrl ? initialConfig.brandConfig.logoImageUrl : ''

  const [config, setConfig] = useState<AdminConfig | null>(initialConfig)
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [cachedName, setCachedName] = useState(initName)
  const [cachedLogo, setCachedLogo] = useState('')
  const [logoVersion, setLogoVersion] = useState(0)

  useLayoutEffect(() => {
    setMounted(true)
    if (initialConfig !== null) {
      if (initActive && initialConfig.brandConfig) {
        const v = Date.now()
        const l = rawInitLogoUrl ? resolveLogoUrl(v) : ''
        setLogoVersion(v)
        setCachedLogo(l)
        try { localStorage.setItem(CACHE_KEY, JSON.stringify({ n: initName, l })) } catch {}
      } else { try { localStorage.removeItem(CACHE_KEY) } catch {} }
    } else {
      try {
        const raw = localStorage.getItem(CACHE_KEY)
        if (raw) { const { n = '', l = '' } = JSON.parse(raw); if (n) { setCachedName(n); document.title = n } if (l) setCachedLogo(l) }
      } catch {}
    }
  }, [])

  async function load() {
    setLoading(true)
    try {
      const res = await fetch('/api/proxy/admin-api/AdminConfiguration/org/global/action/GetBrandConfig', { cache: 'no-store' })
      const raw = res.ok ? await res.json() : null
      const data = raw ? ((raw?.configuration ?? raw?.data ?? raw) as AdminConfig) : null
      setConfig(data)
      if (data) {
        applyBrandToDOM(data)
        const active = isConfigActive(data) && !!data.brandConfig
        if (active) {
          const v = Date.now()
          const n = data.brandConfig!.brandName || ''; const l = data.brandConfig!.logoImageUrl ? resolveLogoUrl(v) : ''
          setLogoVersion(v)
          setCachedName(n); setCachedLogo(l); try { localStorage.setItem(CACHE_KEY, JSON.stringify({ n, l })) } catch {}
        } else { setCachedName(''); setCachedLogo(''); try { localStorage.removeItem(CACHE_KEY) } catch {} }
      }
    } catch {}
    setLoading(false)
  }

  useEffect(() => { if (!initialConfig) load() }, [])

  const active = isConfigActive(config)
  const resolvedLogoUrl = mounted && active && config?.brandConfig?.logoImageUrl ? resolveLogoUrl(logoVersion) : ''
  const resolvedBrandName = active && config?.brandConfig?.brandName ? config.brandConfig.brandName : ''
  const logoUrl = (!mounted || loading || config === null) ? cachedLogo : resolvedLogoUrl
  const brandName = (loading || config === null) ? cachedName : resolvedBrandName

  return (
    <BrandContext.Provider value={{ config, loading, logoUrl, brandName, refresh: load }}>
      <BrandApplier config={config} loading={loading} brandName={brandName} />
      {children}
    </BrandContext.Provider>
  )
}
