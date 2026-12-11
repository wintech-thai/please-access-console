'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { RefreshCcw, Activity, Building2, Globe, ShieldCheck } from 'lucide-react'
import clsx from 'clsx'
import { toast } from 'sonner'
import { useLang } from '@/context/LanguageContext'
import { portalSessionApi } from '@/lib/api/portal-session.api'
import { tenantApi } from '@/lib/api/tenant.api'
import { portalPageApi } from '@/lib/api/portal-page.api'
import { portalRealmApi } from '@/lib/api/portal-realm.api'
import { AdvancedTimeRangeSelector, type TimeRangeValue } from '@/components/AdvancedTimeRangeSelector'
import { MultiSelectDropdown, type MultiSelectOption } from '@/components/MultiSelectDropdown'
import { SessionStatusStackedBar, type SessionDailyBucket } from '@/components/SessionStatusStackedBar'
import { KpiCard, type KpiGroup } from '@/components/KpiCard'

function getTimeFilter(tr: TimeRangeValue): { dateFrom: string; dateTo: string } {
  if (tr.type === 'absolute' && tr.start && tr.end) {
    return { dateFrom: new Date(tr.start * 1000).toISOString(), dateTo: new Date(tr.end * 1000).toISOString() }
  }
  const num = parseInt(tr.value)
  const unit = tr.value.replace(/\d/g, '')
  const now = Date.now()
  let startMs = now
  if (unit === 'm') startMs = now - num * 60_000
  else if (unit === 'h') startMs = now - num * 3_600_000
  else startMs = now - num * 86_400_000
  return { dateFrom: new Date(startMs).toISOString(), dateTo: new Date(now).toISOString() }
}

// fills in zero-count days so the chart has no gaps
function buildDayRange(dateFrom: string, dateTo: string): string[] {
  const days: string[] = []
  const start = new Date(dateFrom.slice(0, 10))
  const end = new Date(dateTo.slice(0, 10))
  for (let d = start; d <= end; d.setDate(d.getDate() + 1)) {
    days.push(d.toISOString().slice(0, 10))
  }
  return days
}

export default function AdminOverviewDashboard() {
  const { t } = useLang()
  const ov = t.overview.admin
  const ts = t.session

  const [loadingKpi, setLoadingKpi] = useState(true)
  const [sessionKpi, setSessionKpi] = useState({ Authorized: 0, Pending: 0, Failed: 0 })
  const [tenantKpi, setTenantKpi] = useState({ Active: 0, Pending: 0, Disabled: 0 })
  const [portalPageKpi, setPortalPageKpi] = useState({ Active: 0, Disabled: 0 })
  const [realmKpi, setRealmKpi] = useState({ Native: 0, Google: 0 })

  const [timeRange, setTimeRange] = useState<TimeRangeValue>({ type: 'relative', value: '30d' })
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [tenantOptions, setTenantOptions] = useState<MultiSelectOption[]>([])
  const [selectedTenantIds, setSelectedTenantIds] = useState<string[]>([])
  const [loadingChart, setLoadingChart] = useState(true)
  const [dailyData, setDailyData] = useState<SessionDailyBucket[]>([])

  const fetchKpis = useCallback(async () => {
    setLoadingKpi(true)
    try {
      const [sAuth, sPending, sFailed, tActive, tPending, tDisabled, ppActive, ppDisabled, rNative, rGoogle] = await Promise.all([
        portalSessionApi.getPortalSessionCount('global', { Status: 'Authorized' }),
        portalSessionApi.getPortalSessionCount('global', { Status: 'Pending' }),
        portalSessionApi.getPortalSessionCount('global', { Status: 'Failed' }),
        tenantApi.getTenantCount({ Status: 'Active' }),
        tenantApi.getTenantCount({ Status: 'Pending' }),
        tenantApi.getTenantCount({ Status: 'Disabled' }),
        portalPageApi.getPortalPageCount('global', { Status: 'Active' }),
        portalPageApi.getPortalPageCount('global', { Status: 'Disabled' }),
        portalRealmApi.getRealmCount('global', { AuthType: 'Native' }),
        portalRealmApi.getRealmCount('global', { AuthType: 'Google' }),
      ])
      setSessionKpi({ Authorized: sAuth.data, Pending: sPending.data, Failed: sFailed.data })
      setTenantKpi({ Active: tActive.data, Pending: tPending.data, Disabled: tDisabled.data })
      setPortalPageKpi({ Active: ppActive.data, Disabled: ppDisabled.data })
      setRealmKpi({ Native: rNative.data, Google: rGoogle.data })
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : ov.failedToLoad)
    } finally {
      setLoadingKpi(false)
    }
  }, [ov.failedToLoad])

  const fetchDailyStats = useCallback(async () => {
    setLoadingChart(true)
    try {
      const { dateFrom, dateTo } = getTimeFilter(timeRange)
      const res = await portalSessionApi.getPortalSessionDailyStats('global', {
        DateFrom: dateFrom,
        DateTo: dateTo,
        Status: statusFilter || undefined,
        OrgIds: selectedTenantIds.length > 0 ? selectedTenantIds : undefined,
      })
      const rows = res.data || []
      const byDate = new Map<string, Record<string, number>>()
      rows.forEach((r) => {
        const key = r.date.slice(0, 10)
        if (!byDate.has(key)) byDate.set(key, {})
        byDate.get(key)![r.status ?? 'Unknown'] = r.count
      })
      const days = buildDayRange(dateFrom, dateTo)
      setDailyData(days.map((d) => ({ date: d, counts: byDate.get(d) ?? {} })))
    } catch (err: unknown) {
      setDailyData([])
      toast.error(err instanceof Error ? err.message : ov.failedToLoad)
    } finally {
      setLoadingChart(false)
    }
  }, [timeRange, statusFilter, selectedTenantIds, ov.failedToLoad])

  useEffect(() => { fetchKpis() }, [fetchKpis])
  useEffect(() => { fetchDailyStats() }, [fetchDailyStats])

  // load tenant list once; MultiSelectDropdown handles search/filter itself
  useEffect(() => {
    tenantApi.getTenants({ Limit: 200 }).then((res) => {
      const list = res.data || []
      setTenantOptions(list.map((tn) => ({ value: tn.orgCustomId, label: tn.orgName || tn.orgCustomId })))
    }).catch(() => {})
  }, [])

  const refreshAll = () => { fetchKpis(); fetchDailyStats() }

  const kpiGroups: KpiGroup[] = useMemo(() => [
    {
      title: ov.kpiSessions,
      icon: <Activity className="w-5 h-5" />,
      total: sessionKpi.Authorized + sessionKpi.Pending + sessionKpi.Failed,
      gradientClass: 'from-primary-500 to-primary-700',
      chips: [
        { label: ts.statusAuthorized, value: sessionKpi.Authorized, dotClass: 'bg-emerald-400' },
        { label: ts.statusPending, value: sessionKpi.Pending, dotClass: 'bg-amber-400' },
        { label: ts.statusFailed, value: sessionKpi.Failed, dotClass: 'bg-red-400' },
      ],
    },
    {
      title: ov.kpiTenants,
      icon: <Building2 className="w-5 h-5" />,
      total: tenantKpi.Active + tenantKpi.Pending + tenantKpi.Disabled,
      gradientClass: 'from-indigo-500 to-indigo-700',
      chips: [
        { label: ov.statusActive, value: tenantKpi.Active, dotClass: 'bg-emerald-400' },
        { label: ts.statusPending, value: tenantKpi.Pending, dotClass: 'bg-amber-400' },
        { label: ov.statusDisabled, value: tenantKpi.Disabled, dotClass: 'bg-gray-300' },
      ],
    },
    {
      title: ov.kpiPortalPages,
      icon: <Globe className="w-5 h-5" />,
      total: portalPageKpi.Active + portalPageKpi.Disabled,
      gradientClass: 'from-cyan-500 to-cyan-700',
      chips: [
        { label: ov.statusActive, value: portalPageKpi.Active, dotClass: 'bg-emerald-400' },
        { label: ov.statusDisabled, value: portalPageKpi.Disabled, dotClass: 'bg-gray-300' },
      ],
    },
    {
      title: ov.kpiRealms,
      icon: <ShieldCheck className="w-5 h-5" />,
      total: realmKpi.Native + realmKpi.Google,
      gradientClass: 'from-rose-500 to-rose-700',
      chips: [
        { label: ov.authTypeNative, value: realmKpi.Native, dotClass: 'bg-sky-400' },
        { label: ov.authTypeGoogle, value: realmKpi.Google, dotClass: 'bg-amber-400' },
      ],
    },
  ], [ov, ts, sessionKpi, tenantKpi, portalPageKpi, realmKpi])

  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar bg-gradient-to-b from-slate-50 to-primary-50/50 -m-4 sm:-m-6">
      <div className="p-4 sm:p-6 space-y-5">
        {/* Header */}
        <div
          className="rounded-2xl px-6 py-5 shadow-md flex flex-wrap items-center justify-between gap-3"
          style={{ background: 'linear-gradient(135deg, rgb(var(--color-primary-600)) 0%, rgb(var(--color-primary-700)) 100%)' }}
        >
          <h1 className="text-xl font-bold text-white">{ov.title}</h1>
          <button
            onClick={refreshAll}
            disabled={loadingKpi || loadingChart}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-white/20 hover:bg-white/30 rounded-xl transition-colors disabled:opacity-50 border border-white/25"
          >
            <RefreshCcw className={clsx('w-4 h-4', (loadingKpi || loadingChart) && 'animate-spin')} />
            {ov.refresh}
          </button>
        </div>

        {/* KPI cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {kpiGroups.map((g) => (
            <KpiCard key={g.title} group={g} />
          ))}
        </div>

        {/* Daily sessions stacked bar chart */}
        <div className="bg-slate-50/70 rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="h-1.5" style={{ background: 'linear-gradient(90deg, rgb(var(--color-primary-400)), rgb(var(--color-primary-600)))' }} />
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-gradient-to-r from-primary-50/70 to-transparent border-b border-gray-100">
            <h3 className="text-sm font-bold text-gray-900">{ov.chartTitle}</h3>
            <div className="flex items-center gap-2 flex-wrap">
              <MultiSelectDropdown
                options={tenantOptions}
                selected={selectedTenantIds}
                onChange={setSelectedTenantIds}
                label={ov.filterTenantLabel}
                allLabel={ov.filterTenantAll}
                searchPlaceholder={ov.filterTenantSearchPlaceholder}
                clearAllLabel={ov.clearAllLabel}
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-300 cursor-pointer"
              >
                <option value="">{ov.filterStatusAll}</option>
                <option value="Authorized">{ts.statusAuthorized}</option>
                <option value="Pending">{ts.statusPending}</option>
                <option value="Failed">{ts.statusFailed}</option>
              </select>
              <AdvancedTimeRangeSelector value={timeRange} onChange={setTimeRange} disabled={loadingChart} />
            </div>
          </div>

          <div className="p-5">
            <SessionStatusStackedBar
              data={dailyData}
              loading={loadingChart}
              emptyLabel={ov.noData}
              totalLabel={ov.totalLabel}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
