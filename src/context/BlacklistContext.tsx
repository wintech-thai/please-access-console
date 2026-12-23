'use client'

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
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

  // Re-check on first load, then on an interval — NOT on every pathname change.
  // GetIpPolicyStatus does 2+ uncached DB round-trips (seen taking up to ~10s in dev),
  // and this provider wraps the whole dashboard, so depending on `pathname` fired it on
  // every single menu click app-wide, contending with that page's own real fetch for
  // DB/thread-pool capacity and making every navigation feel sluggish.
  useEffect(() => {
    check()
    const interval = setInterval(check, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [check])

  return (
    <BlacklistContext.Provider value={status}>
      {children}
    </BlacklistContext.Provider>
  )
}

export function useBlacklist() {
  return useContext(BlacklistContext)
}
