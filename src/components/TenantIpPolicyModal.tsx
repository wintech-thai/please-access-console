'use client'

import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import clsx from 'clsx'
import { X } from 'lucide-react'
import { tenantApi } from '@/lib/api/tenant.api'
import type { OrganizationPolicyData } from '@/lib/api/types'
import { useLang } from '@/context/LanguageContext'

const IPV4_REGEX = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}(\/(3[0-2]|[1-2]?\d))?$/
const IPV6_REGEX = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))(\/(12[0-8]|1[01]\d|\d\d?))?$/

function isValidIpOrCidr(value: string): boolean {
  const v = value.trim()
  return IPV4_REGEX.test(v) || IPV6_REGEX.test(v)
}

function parseCsvList(value?: string | null): string[] {
  if (!value) return []
  return value.split(',').map(s => s.trim()).filter(Boolean)
}

function IpTagInput({ label, value, onChange, disabled, tone }: { label: string; value: string[]; onChange: (next: string[]) => void; disabled?: boolean; tone: 'whitelist' | 'blacklist' }) {
  const [input, setInput] = useState('')
  const [error, setError] = useState('')

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return
    e.preventDefault()
    const v = input.trim()
    if (!v) return
    if (!isValidIpOrCidr(v)) { setError('Invalid IP / CIDR format'); return }
    if (value.includes(v)) { setInput(''); return }
    onChange([...value, v])
    setInput('')
    setError('')
  }

  const tagClass = tone === 'blacklist'
    ? 'bg-red-50 text-red-700 ring-1 ring-red-300'
    : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-300'

  return (
    <div>
      <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wide mb-1">{label}</label>
      <div className="w-full min-h-[42px] px-3 py-1.5 flex flex-wrap gap-1.5 border border-gray-200 rounded-lg focus-within:ring-2 focus-within:ring-primary-500 focus-within:border-transparent">
        {value.map(ip => (
          <span key={ip} className={clsx('inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono font-semibold', tagClass)}>
            {ip}
            {!disabled && (
              <button type="button" onClick={() => onChange(value.filter(x => x !== ip))} className="hover:text-red-900">
                <X className="w-3 h-3" />
              </button>
            )}
          </span>
        ))}
        {!disabled && (
          <input
            value={input}
            onChange={e => { setInput(e.target.value); setError('') }}
            onKeyDown={handleKeyDown}
            placeholder="1.2.3.4 or 1.2.3.0/24"
            className="flex-1 min-w-[140px] text-sm bg-transparent outline-none placeholder-gray-400 font-mono"
          />
        )}
      </div>
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  )
}

export default function TenantIpPolicyModal({ orgId, defaultTab, onClose }: { orgId: string; defaultTab: 'whitelist' | 'blacklist'; onClose: () => void }) {
  const { t } = useLang()
  const m = t.misc
  const tn = t.tenant
  const [tab, setTab] = useState<'whitelist' | 'blacklist'>(defaultTab)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [policy, setPolicy] = useState<OrganizationPolicyData | null>(null)

  const load = async () => {
    setLoading(true)
    try {
      const res = await tenantApi.getOrganizationPolicy(orgId)
      const data = res.data as unknown as { organizationPolicy?: OrganizationPolicyData; OrganizationPolicy?: OrganizationPolicyData }
      setPolicy(data?.organizationPolicy ?? data?.OrganizationPolicy ?? null)
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : m.loadFailed)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const handleUpdate = async (field: 'webWhitelistIps' | 'apiWhitelistIps' | 'webBlacklistIps' | 'apiBlacklistIps', next: string[]) => {
    setSaving(true)
    try {
      const payload = {
        WebWhitelistIps: parseCsvList(policy?.webWhitelistIps).join(','),
        ApiWhitelistIps: parseCsvList(policy?.apiWhitelistIps).join(','),
        WebBlacklistIps: parseCsvList(policy?.webBlacklistIps).join(','),
        ApiBlacklistIps: parseCsvList(policy?.apiBlacklistIps).join(','),
        [field.charAt(0).toUpperCase() + field.slice(1)]: next.join(','),
      }
      const res = await tenantApi.setOrganizationPolicy(orgId, payload)
      const data = res.data as unknown as { organizationPolicy?: OrganizationPolicyData; OrganizationPolicy?: OrganizationPolicyData }
      setPolicy(data?.organizationPolicy ?? data?.OrganizationPolicy ?? null)
      toast.success(m.saveSuccess)
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : m.saveFailed)
    } finally {
      setSaving(false)
    }
  }

  const isBlacklist = tab === 'blacklist'
  const webField = isBlacklist ? 'webBlacklistIps' : 'webWhitelistIps'
  const apiField = isBlacklist ? 'apiBlacklistIps' : 'apiWhitelistIps'

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-base font-bold text-gray-900">{tn.ipPolicySection}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pt-4 flex gap-1">
          <button
            onClick={() => setTab('whitelist')}
            className={clsx('px-4 py-1.5 text-sm font-semibold rounded-full transition-colors',
              tab === 'whitelist' ? 'bg-primary-600 text-white shadow-sm' : 'text-gray-500 border border-gray-200 hover:bg-gray-50')}
          >
            {m.tabWhitelist}
          </button>
          <button
            onClick={() => setTab('blacklist')}
            className={clsx('px-4 py-1.5 text-sm font-semibold rounded-full transition-colors',
              tab === 'blacklist' ? 'bg-primary-600 text-white shadow-sm' : 'text-gray-500 border border-gray-200 hover:bg-gray-50')}
          >
            {m.tabBlacklist}
          </button>
        </div>

        <div className="px-6 py-5">
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
            </div>
          ) : (
            <div className="space-y-5">
              <p className="text-xs text-gray-500">{isBlacklist ? tn.ipPolicyBlacklistDesc : tn.ipPolicyWhitelistDesc}</p>
              <IpTagInput
                label={m.fieldWebIps}
                value={parseCsvList(policy?.[webField])}
                onChange={next => handleUpdate(webField, next)}
                disabled={saving}
                tone={tab}
              />
              <IpTagInput
                label={m.fieldApiIps}
                value={parseCsvList(policy?.[apiField])}
                onChange={next => handleUpdate(apiField, next)}
                disabled={saving}
                tone={tab}
              />
            </div>
          )}
        </div>

        <div className="flex justify-end px-6 pb-5">
          <button onClick={onClose} className="px-5 py-2.5 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors">
            {t.users.close}
          </button>
        </div>
      </div>
    </div>
  )
}
