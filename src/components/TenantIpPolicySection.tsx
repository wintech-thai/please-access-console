'use client'

import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import clsx from 'clsx'
import { X } from 'lucide-react'
import { tenantApi } from '@/lib/api/tenant.api'
import type { OrganizationPolicyData } from '@/lib/api/types'
import { useLang } from '@/context/LanguageContext'

// Not <TenantIpPolicyModal> any more — the client asked for this to be an always-visible
// inline card (like Admin's own self-service IP & Blacklist page), not a popup, so a
// mistakenly-set policy is immediately visible instead of hidden behind a button.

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

function IpTagInput({ label, hint, value, onChange, disabled, tone }: { label: string; hint?: string; value: string[]; onChange: (next: string[]) => void; disabled?: boolean; tone: 'whitelist' | 'blacklist' }) {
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
      {hint && !error && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
    </div>
  )
}

export default function TenantIpPolicySection({ orgId, tab }: { orgId: string; tab: 'whitelist' | 'blacklist' }) {
  const { t } = useLang()
  const m = t.misc
  const tn = t.tenant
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-40 bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200">
        <p className="text-sm font-bold text-gray-900">{isBlacklist ? tn.ipPolicyBlacklistTitle : tn.ipPolicyWhitelistTitle}</p>
        <p className="text-xs text-gray-500 mt-0.5">{isBlacklist ? tn.ipPolicyBlacklistDesc : tn.ipPolicyWhitelistDesc}</p>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <IpTagInput
          label={m.fieldWebIps}
          hint={m.hintIpFormat}
          value={parseCsvList(policy?.[webField])}
          onChange={next => handleUpdate(webField, next)}
          disabled={saving}
          tone={tab}
        />
        <IpTagInput
          label={m.fieldApiIps}
          hint={m.hintIpFormat}
          value={parseCsvList(policy?.[apiField])}
          onChange={next => handleUpdate(apiField, next)}
          disabled={saving}
          tone={tab}
        />
        </div>
      </div>
    </div>
  )
}
