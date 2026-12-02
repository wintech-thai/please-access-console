'use client'

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { organizationApi } from '@/lib/api/organization.api'

interface BlacklistContextValue {
  isBlacklisted: boolean
  clientIp?: string
  whitelistIps?: string
  blacklistIps?: string
  loading: boolean
}

const defaultValue: BlacklistContextValue = { isBlacklisted: false, loading: true }

const BlacklistContext = createContext<BlacklistContextValue>(defaultValue)

export function BlacklistProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<BlacklistContextValue>(defaultValue)
  const pathname = usePathname()

  const check = useCallback(async () => {
    try {
      const res = await organizationApi.getIpPolicyStatus()
      const d = res.data ?? {}
      setStatus({
        isBlacklisted: Boolean(d.isBlacklisted),
        clientIp: d.clientIp ?? undefined,
        whitelistIps: d.whitelistIps ?? undefined,
        blacklistIps: d.blacklistIps ?? undefined,
        loading: false,
      })
    } catch {
      // Fail-open: never block the portal just because the check itself failed.
      setStatus(s => ({ ...s, loading: false }))
    }
  }, [])

  // Re-check on first load and whenever the user navigates to a different page.
  useEffect(() => {
    check()
  }, [check, pathname])

  return (
    <BlacklistContext.Provider value={status}>
      {children}
    </BlacklistContext.Provider>
  )
}

export function useBlacklist() {
  return useContext(BlacklistContext)
}
