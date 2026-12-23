'use client'

import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { useLang } from '@/context/LanguageContext'
import { organizationApi } from '@/lib/api/organization.api'
import type { OrganizationPolicyData, IpPolicyCheckResult } from '@/lib/api/types'
import clsx from 'clsx'
import { useOrgChange } from '@/hooks/useOrgChange'

function parseCsvList(value?: string | null): string[] {
  if (!value) return []
  return value.split(',').map(s => s.trim()).filter(Boolean)
}

function SectionHeader({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-100 to-primary-50 border border-primary-200 shadow-sm flex items-center justify-center flex-shrink-0">
        {icon}
      </div>
      <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">{title}</p>
    </div>
  )
}

function IpList({ label, value, tone }: { label: string; value?: string | null; tone: 'whitelist' | 'blacklist' }) {
  const { t } = useLang()
  const ips = parseCsvList(value)
  const tagClass = tone === 'blacklist'
    ? 'bg-red-50 text-red-700 ring-1 ring-red-300'
    : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-300'
  return (
    <div>
      <label className="block text-[10px] font-bold text-primary-600 uppercase tracking-widest mb-1.5">{label}</label>
      {ips.length === 0 ? (
        <p className="text-sm text-gray-400 italic">{t.tenantBlacklist.noneSet}</p>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {ips.map(ip => (
            <span key={ip} className={clsx('inline-flex items-center px-2.5 py-1 rounded-full text-xs font-mono font-semibold', tagClass)}>{ip}</span>
          ))}
        </div>
      )}
    </div>
  )
}

export default function TenantBlacklistPage() {
  const { t } = useLang()
  const tb = t.tenantBlacklist

  const [loading, setLoading] = useState(true)
  const [policy, setPolicy] = useState<OrganizationPolicyData | null>(null)
  const [ipStatus, setIpStatus] = useState<IpPolicyCheckResult | null>(null)

  const fetchData = () => {
    setLoading(true)
    Promise.all([organizationApi.getOrganizationPolicy(), organizationApi.getIpPolicyStatus()])
      .then(([policyRes, statusRes]) => {
        const data = policyRes.data as any
        setPolicy(data?.organizationPolicy ?? data?.OrganizationPolicy ?? null)
        setIpStatus(statusRes.data)
      })
      .catch((err: unknown) => toast.error(err instanceof Error ? err.message : tb.loadFailed))
      .finally(() => setLoading(false))
  }

  useEffect(fetchData, []) // eslint-disable-line react-hooks/exhaustive-deps
  useOrgChange(fetchData)

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-400">
        <svg className="w-5 h-5 animate-spin mr-2" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
        <span className="text-sm">{t.admin.loading}</span>
      </div>
    )
  }

  const isBlacklisted = Boolean(ipStatus?.isBlacklisted)

  return (
    <div className="flex flex-col h-full overflow-y-auto gap-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">{tb.title}</h1>
        <p className="text-sm text-gray-500 mt-0.5">{tb.subtitle}</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-3.5 bg-gray-50 border-b border-gray-100">
          <SectionHeader icon={
            <svg className="w-3.5 h-3.5 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" /></svg>
          } title={tb.yourIpTitle} />
        </div>
        <div className="px-6 py-5 flex items-center justify-between gap-4 flex-wrap">
          <p className="text-lg font-mono font-semibold text-gray-900">{ipStatus?.clientIp || '—'}</p>
          <span className={clsx('inline-flex items-center px-3 py-1 rounded-full text-xs font-bold',
            isBlacklisted ? 'bg-red-50 text-red-700 ring-1 ring-red-200' : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200')}>
            {isBlacklisted ? tb.statusBlacklisted : tb.statusAllowed}
          </span>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-3.5 bg-gray-50 border-b border-gray-100">
          <SectionHeader icon={
            <svg className="w-3.5 h-3.5 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          } title={tb.whitelistTitle} />
        </div>
        <div className="px-6 py-5">
          <p className="text-xs text-gray-400 mb-4">{tb.whitelistDesc}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <IpList label={tb.fieldWebIps} value={policy?.webWhitelistIps} tone="whitelist" />
            <IpList label={tb.fieldApiIps} value={policy?.apiWhitelistIps} tone="whitelist" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-3.5 bg-gray-50 border-b border-gray-100">
          <SectionHeader icon={
            <svg className="w-3.5 h-3.5 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg>
          } title={tb.blacklistTitle} />
        </div>
        <div className="px-6 py-5">
          <p className="text-xs text-gray-400 mb-4">{tb.blacklistDesc}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <IpList label={tb.fieldWebIps} value={policy?.webBlacklistIps} tone="blacklist" />
            <IpList label={tb.fieldApiIps} value={policy?.apiBlacklistIps} tone="blacklist" />
          </div>
        </div>
      </div>
    </div>
  )
}
