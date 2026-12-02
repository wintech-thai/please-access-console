'use client'

import { usePathname } from 'next/navigation'
import { LanguageProvider } from '@/context/LanguageContext'
import { IsAdminProvider } from '@/context/IsAdminContext'
import { TenantProvider } from '@/context/TenantContext'
import { BlacklistProvider, useBlacklist } from '@/context/BlacklistContext'
import { BlacklistBanner } from '@/components/BlacklistBanner'
import Navbar from '@/components/Navbar'
import NavbarTenant from '@/components/NavbarTenant'

// Never let the banner replace either side's own IP & Blacklist settings page —
// otherwise a blocked user could reach the page (middleware/auth let it through) but
// still never see the form needed to view/undo the policy that's blocking them.
const BLACKLIST_BANNER_EXEMPT_PATHS = ['/support-setting/ip-blacklist', '/business/blacklist']

function DashboardShell({ isTenantMode, children }: { isTenantMode: boolean; children: React.ReactNode }) {
  const { isBlacklisted, clientIp, whitelistIps, blacklistIps } = useBlacklist()
  const pathname = usePathname()
  const isExempt = BLACKLIST_BANNER_EXEMPT_PATHS.some((p) => pathname === p || pathname.startsWith(p + '/'))

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-gray-50">
      {isTenantMode ? <NavbarTenant /> : <Navbar />}
      <main className="flex-1 flex flex-col overflow-hidden p-4 sm:p-6">
        {isBlacklisted && !isExempt
          ? <BlacklistBanner clientIp={clientIp} whitelistIps={whitelistIps} blacklistIps={blacklistIps} />
          : children}
      </main>
    </div>
  )
}

export default function DashboardLayoutClient({
  isTenantMode,
  children,
}: {
  isTenantMode: boolean
  children: React.ReactNode
}) {
  return (
    <IsAdminProvider isAdmin={!isTenantMode}>
      <LanguageProvider>
        <BlacklistProvider>
          {isTenantMode ? (
            <TenantProvider>
              <DashboardShell isTenantMode={isTenantMode}>{children}</DashboardShell>
            </TenantProvider>
          ) : (
            <DashboardShell isTenantMode={isTenantMode}>{children}</DashboardShell>
          )}
        </BlacklistProvider>
      </LanguageProvider>
    </IsAdminProvider>
  )
}
