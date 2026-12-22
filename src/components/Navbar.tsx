'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState, useEffect, useRef } from 'react'
import { useLang } from '@/context/LanguageContext'
import { clearAuthData } from '@/lib/axios'
import { Lang } from '@/lib/translations'
import clsx from 'clsx'
import { toast } from 'sonner'
import ProfileModal from '@/components/ProfileModal'
import ChangePasswordModal from '@/components/ChangePasswordModal'
import { AppVersionDisplay } from '@/components/AppVersionDisplay'
import { useBrand } from '@/context/BrandContext'

const BUSINESS_SETUP_ITEMS = [
  { key: 'tenant', href: '/business-setup/tenant', label: { th: 'Tenant', en: 'Tenant' } },
  { key: 'theme', href: '/business-setup/theme', label: { th: 'Theme', en: 'Theme' } },
  { key: 'session', href: '/business-setup/session', label: { th: 'Session', en: 'Session' } },
]

export default function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { t, lang, setLang } = useLang()
  const { brandName, logoUrl } = useBrand()
  const [loggingOut, setLoggingOut] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [modal, setModal] = useState<'profile' | 'changePassword' | null>(null)
  const [username, setUsername] = useState('User')
  const [bsOpen, setBsOpen] = useState(false)
  const bsRef = useRef<HTMLDivElement>(null)
  const [smOpen, setSmOpen] = useState(false)
  const smRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!bsOpen) return
    const handler = (e: MouseEvent) => { if (!bsRef.current?.contains(e.target as Node)) setBsOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [bsOpen])

  useEffect(() => {
    if (!smOpen) return
    const handler = (e: MouseEvent) => { if (!smRef.current?.contains(e.target as Node)) setSmOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [smOpen])

  useEffect(() => { setUsername(localStorage.getItem('username') || 'User') }, [])

  async function handleLogout() {
    setLoggingOut(true)
    clearAuthData()
    await fetch('/api/auth/logout', { method: 'POST' })
    toast.success(t.nav.logoutSuccess, { duration: 1500 })
    await new Promise((r) => setTimeout(r, 800))
    router.push('/login')
  }

  const displayName = brandName || 'PLEASE ACCESS'

  return (
    <header className="bg-gradient-to-r from-primary-700 to-primary-600 shadow-lg z-30 relative">
      <div className="flex items-center h-14 px-4 gap-4">
        {/* Brand */}
        <Link href="/overview" className="flex items-center gap-2.5 flex-shrink-0">
          {logoUrl ? (
            <img src={logoUrl} alt={displayName} className="w-9 h-9 object-contain" />
          ) : (
            <AccessLogoIcon className="w-9 h-9 flex-shrink-0" />
          )}
          <div className="hidden sm:block">
            <p className="text-white font-bold text-sm leading-tight">{displayName}</p>
            <p className="text-primary-200 text-xs leading-tight">Access</p>
          </div>
        </Link>

        <div className="hidden md:block w-px h-6 bg-white/20 flex-shrink-0" />

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-0.5 flex-nowrap">
          <Link href="/overview" className={clsx('flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors', pathname === '/overview' ? 'bg-white/20 text-white' : 'text-white hover:bg-white/15')}>
            {t.nav.overview}
          </Link>
          <div ref={bsRef} className="relative">
            <button
              onClick={() => setBsOpen(v => !v)}
              className={clsx('flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors', pathname.startsWith('/business-setup') ? 'bg-white/20 text-white' : 'text-white hover:bg-white/15')}
            >
              {t.nav.businessSetup}
              <svg className={clsx('w-3.5 h-3.5 opacity-70 transition-transform', bsOpen && 'rotate-180')} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
            </button>
            {bsOpen && (
              <div className="absolute left-0 top-full mt-1.5 w-44 bg-white rounded-xl shadow-xl border border-gray-200 py-1 z-50">
                {BUSINESS_SETUP_ITEMS.map((item, i) => (
                  <div key={item.key}>
                    <Link
                      href={item.href}
                      onClick={() => setBsOpen(false)}
                      className={clsx('flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors', pathname.startsWith(item.href) ? 'text-primary-700 font-semibold bg-primary-50' : 'text-gray-700 hover:bg-gray-50 hover:text-primary-600')}
                    >
                      {lang === 'th' ? item.label.th : item.label.en}
                    </Link>
                    {i === 1 && <div className="border-t border-gray-100" />}
                  </div>
                ))}
              </div>
            )}
          </div>
          <Link href="/report-analytic" className={clsx('flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors', pathname === '/report-analytic' ? 'bg-white/20 text-white' : 'text-white hover:bg-white/15')}>
            {t.nav.reportAnalytic}
          </Link>
          <Link href="/support-setting" className={clsx('flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors', pathname === '/support-setting' ? 'bg-white/20 text-white' : 'text-white hover:bg-white/15')}>
            {t.nav.supportSetting}
          </Link>
          <div ref={smRef} className="relative">
            <button
              onClick={() => setSmOpen(v => !v)}
              className={clsx('flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors', (pathname.startsWith('/administrator') || pathname.startsWith('/business-setup/service-request') || pathname.startsWith('/business-setup/payment-gateway')) ? 'bg-white/20 text-white' : 'text-white hover:bg-white/15')}
            >
              {t.nav.systemManagement}
              <svg className={clsx('w-3.5 h-3.5 opacity-70 transition-transform', smOpen && 'rotate-180')} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
            </button>
            {smOpen && (
              <div className="absolute left-0 top-full mt-1.5 w-48 bg-white rounded-xl shadow-xl border border-gray-200 py-1 z-50">
                <Link
                  href="/administrator/users"
                  onClick={() => setSmOpen(false)}
                  className={clsx('flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors', pathname.startsWith('/administrator') ? 'text-primary-700 font-semibold bg-primary-50' : 'text-gray-700 hover:bg-gray-50 hover:text-primary-600')}
                >
                  {t.nav.administrator}
                </Link>
                <Link
                  href="/business-setup/service-request"
                  onClick={() => setSmOpen(false)}
                  className={clsx('flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors', pathname.startsWith('/business-setup/service-request') ? 'text-primary-700 font-semibold bg-primary-50' : 'text-gray-700 hover:bg-gray-50 hover:text-primary-600')}
                >
                  {t.nav.tenantRegistration}
                </Link>
                <Link
                  href="/business-setup/payment-gateway"
                  onClick={() => setSmOpen(false)}
                  className={clsx('flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors', pathname.startsWith('/business-setup/payment-gateway') ? 'text-primary-700 font-semibold bg-primary-50' : 'text-gray-700 hover:bg-gray-50 hover:text-primary-600')}
                >
                  {t.nav.paymentGateway}
                </Link>
                <Link
                  href="/business-setup/purchasing-order"
                  onClick={() => setSmOpen(false)}
                  className={clsx('flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors', pathname.startsWith('/business-setup/purchasing-order') ? 'text-primary-700 font-semibold bg-primary-50' : 'text-gray-700 hover:bg-gray-50 hover:text-primary-600')}
                >
                  {t.purchaseCashAdmin.title}
                </Link>
              </div>
            )}
          </div>
        </nav>

        {/* Right side */}
        <div className="ml-auto flex items-center gap-2 flex-shrink-0">
          <div className="hidden lg:flex items-center mr-1 pr-3 border-r border-white/10 h-8">
            <AppVersionDisplay />
          </div>

          {/* Language switcher */}
          <div className="hidden sm:flex items-center gap-1 bg-white/10 rounded-lg p-0.5">
            {(['th', 'en'] as Lang[]).map((l) => (
              <button key={l} onClick={() => setLang(l)} className={clsx('px-2.5 py-1 rounded-md text-xs font-medium transition-colors', lang === l ? 'bg-white/30 text-white' : 'text-white hover:text-white')}>
                {l === 'th' ? 'TH' : 'EN'}
              </button>
            ))}
          </div>

          {/* User menu */}
          <div className="relative">
            <button onClick={() => setUserMenuOpen((v) => !v)} className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-white hover:bg-white/15 transition-colors min-w-0">
              <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center text-white font-bold text-xs uppercase flex-shrink-0">{username.charAt(0)}</div>
              <span className="hidden sm:block text-sm font-medium truncate max-w-[200px]">{username}</span>
              <svg className="w-3.5 h-3.5 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
            </button>

            {userMenuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                <div className="absolute right-0 top-full mt-1.5 w-52 bg-white rounded-xl shadow-xl border border-gray-200 py-1 z-50">
                  <button onClick={() => { setUserMenuOpen(false); setModal('profile') }} className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-primary-600 transition-colors">
                    <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                    {t.nav.profile}
                  </button>
                  <button onClick={() => { setUserMenuOpen(false); setModal('changePassword') }} className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-primary-600 transition-colors">
                    <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" /></svg>
                    {t.nav.changePassword}
                  </button>

                  <div className="sm:hidden border-t border-gray-100 mt-1 pt-1">
                    <div className="flex items-center gap-1 px-4 py-2">
                      {(['th', 'en'] as Lang[]).map((l) => (
                        <button key={l} onClick={() => { setLang(l); setUserMenuOpen(false) }} className={clsx('flex-1 py-1 rounded-md text-xs font-medium transition-colors', lang === l ? 'bg-primary-50 text-primary-700' : 'text-gray-400 hover:text-primary-600')}>
                          {l === 'th' ? 'TH' : 'EN'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-gray-100 mt-1 pt-1">
                    <button onClick={handleLogout} disabled={loggingOut} className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                      {t.nav.logout}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Hamburger */}
          <button onClick={() => setMobileMenuOpen((v) => !v)} className="md:hidden p-1.5 text-white/70 hover:text-white transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              {mobileMenuOpen ? <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /> : <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Modals */}
      {modal === 'profile' && <ProfileModal onClose={() => setModal(null)} />}
      {modal === 'changePassword' && <ChangePasswordModal onClose={() => setModal(null)} />}

      {/* Mobile nav */}
      {mobileMenuOpen && (
        <nav className="md:hidden border-t border-white/10 px-3 pb-3 pt-2 flex flex-col gap-1">
          <Link href="/overview" onClick={() => setMobileMenuOpen(false)} className={clsx('flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors', pathname === '/overview' ? 'bg-white/20 text-white' : 'text-white hover:bg-white/15')}>
            {t.nav.overview}
          </Link>
          <div>
            <p className="px-3 py-1 text-xs font-semibold text-white/50 uppercase tracking-widest">{t.nav.businessSetup}</p>
            {BUSINESS_SETUP_ITEMS.map((item, i) => (
              <div key={item.key}>
                <Link
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={clsx('flex items-center gap-2 pl-6 pr-3 py-2.5 rounded-lg text-sm font-medium transition-colors', pathname.startsWith(item.href) ? 'bg-white/20 text-white' : 'text-white hover:bg-white/15')}
                >
                  {lang === 'th' ? item.label.th : item.label.en}
                </Link>
                {i === 1 && <div className="border-t border-white/10 my-1 mx-3" />}
              </div>
            ))}
          </div>
          <Link href="/report-analytic" onClick={() => setMobileMenuOpen(false)} className={clsx('flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors', pathname === '/report-analytic' ? 'bg-white/20 text-white' : 'text-white hover:bg-white/15')}>
            {t.nav.reportAnalytic}
          </Link>
          <Link href="/support-setting" onClick={() => setMobileMenuOpen(false)} className={clsx('flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors', pathname === '/support-setting' ? 'bg-white/20 text-white' : 'text-white hover:bg-white/15')}>
            {t.nav.supportSetting}
          </Link>
          <div>
            <p className="px-3 py-1 text-xs font-semibold text-white/50 uppercase tracking-widest">{t.nav.systemManagement}</p>
            <Link href="/administrator/users" onClick={() => setMobileMenuOpen(false)} className={clsx('flex items-center gap-2 pl-6 pr-3 py-2.5 rounded-lg text-sm font-medium transition-colors', pathname.startsWith('/administrator') ? 'bg-white/20 text-white' : 'text-white hover:bg-white/15')}>
              {t.nav.administrator}
            </Link>
            <Link href="/business-setup/service-request" onClick={() => setMobileMenuOpen(false)} className={clsx('flex items-center gap-2 pl-6 pr-3 py-2.5 rounded-lg text-sm font-medium transition-colors', pathname.startsWith('/business-setup/service-request') ? 'bg-white/20 text-white' : 'text-white hover:bg-white/15')}>
              {t.nav.tenantRegistration}
            </Link>
            <Link href="/business-setup/payment-gateway" onClick={() => setMobileMenuOpen(false)} className={clsx('flex items-center gap-2 pl-6 pr-3 py-2.5 rounded-lg text-sm font-medium transition-colors', pathname.startsWith('/business-setup/payment-gateway') ? 'bg-white/20 text-white' : 'text-white hover:bg-white/15')}>
              {t.nav.paymentGateway}
            </Link>
            <Link href="/business-setup/purchasing-order" onClick={() => setMobileMenuOpen(false)} className={clsx('flex items-center gap-2 pl-6 pr-3 py-2.5 rounded-lg text-sm font-medium transition-colors', pathname.startsWith('/business-setup/purchasing-order') ? 'bg-white/20 text-white' : 'text-white hover:bg-white/15')}>
              {t.purchaseCashAdmin.title}
            </Link>
          </div>
        </nav>
      )}
    </header>
  )
}

function AccessLogoIcon({ className = '' }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" className={className}>
      <circle cx="12" cy="12" r="10.5" fill="rgba(255,255,255,0.15)" />
      <path d="M8.5 10.5a5 5 0 017 0M6.5 8.3a8 8 0 0111 0M12 14a1.5 1.5 0 100 3 1.5 1.5 0 000-3z" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  )
}
