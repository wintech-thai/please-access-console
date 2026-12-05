'use client'

import { useEffect, useMemo, useState } from 'react'
import clsx from 'clsx'

export interface SessionDailyBucket {
  date: string // yyyy-mm-dd
  counts: Record<string, number>
}

interface StatusSpec {
  key: string
  label: string
  colorClass: string // bg-*
  hex: string
}

// stack order bottom-to-top; Failed on top so it stands out
const STATUS_ORDER: StatusSpec[] = [
  { key: 'Authorized', label: 'Authorized', colorClass: 'bg-emerald-500', hex: '#10b981' },
  { key: 'Pending', label: 'Pending', colorClass: 'bg-amber-400', hex: '#fbbf24' },
  { key: 'Rejected', label: 'Rejected', colorClass: 'bg-gray-400', hex: '#9ca3af' },
  { key: 'Failed', label: 'Failed', colorClass: 'bg-red-500', hex: '#ef4444' },
]

function fmtDay(dateStr: string): string {
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' })
}

export function SessionStatusStackedBar({
  data,
  loading,
  height = 220,
  emptyLabel = 'No data',
  totalLabel = 'Total',
}: {
  data: SessionDailyBucket[]
  loading?: boolean
  height?: number
  emptyLabel?: string
  totalLabel?: string
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)

  // Forces the bars to fully remount on every fresh `data` (refresh, login, filter change),
  // so the grow-in CSS animation below replays from a real DOM insert every time — a React-state
  // + rAF-driven transition raced with how fast the fetch resolved and sometimes never painted
  // the "0%" frame before flipping to the target height, so it silently skipped the animation.
  const [revision, setRevision] = useState(0)
  useEffect(() => { setRevision((v) => v + 1) }, [data])

  const maxTotal = useMemo(() => {
    const totals = data.map((d) => STATUS_ORDER.reduce((s, st) => s + (d.counts[st.key] ?? 0), 0))
    return Math.max(1, ...totals)
  }, [data])

  // skip labels so they don't overlap when there are many days
  const labelStep = Math.max(1, Math.ceil(data.length / 10))

  return (
    <div className="w-full">
      <style>{`@keyframes pa-bar-grow { from { height: 0%; } to { height: var(--bar-h); } }`}</style>

      {/* Legend */}
      <div className="flex items-center gap-4 mb-3 flex-wrap">
        {STATUS_ORDER.map((s) => (
          <span key={s.key} className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-600">
            <span className={clsx('w-2.5 h-2.5 rounded-full flex-shrink-0', s.colorClass)} />
            {s.label}
          </span>
        ))}
      </div>

      <div className="relative" style={{ height }}>
        {loading ? (
          <div className="h-full flex items-center justify-center text-xs text-gray-400">...</div>
        ) : data.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs text-gray-300">{emptyLabel}</div>
        ) : (
          <div key={revision} className="h-full flex items-end gap-[2px]">
            {data.map((d, idx) => {
              const total = STATUS_ORDER.reduce((s, st) => s + (d.counts[st.key] ?? 0), 0)
              const colHeightPct = total > 0 ? Math.max(2, (total / maxTotal) * 100) : 0
              return (
                <div
                  key={d.date}
                  className="relative flex-1 min-w-[2px] h-full flex flex-col justify-end items-center group"
                  onMouseEnter={() => setHoverIdx(idx)}
                  onMouseLeave={() => setHoverIdx((v) => (v === idx ? null : v))}
                >
                  <div
                    className="w-full flex flex-col-reverse rounded-t-[4px] overflow-hidden"
                    style={{
                      height: `${colHeightPct}%`,
                      ['--bar-h' as string]: `${colHeightPct}%`,
                      animation: `pa-bar-grow 700ms ease-out ${Math.min(idx * 12, 300)}ms both`,
                    }}
                  >
                    {STATUS_ORDER.map((s) => {
                      const c = d.counts[s.key] ?? 0
                      if (c <= 0) return null
                      const segPct = total > 0 ? (c / total) * 100 : 0
                      return (
                        <div
                          key={s.key}
                          className={clsx(s.colorClass, 'w-full')}
                          style={{ height: `${segPct}%`, borderBottom: '2px solid white' }}
                        />
                      )
                    })}
                  </div>

                  {hoverIdx === idx && (
                    <div
                      className="absolute left-1/2 -translate-x-1/2 z-20 bg-white border border-gray-200 rounded-xl shadow-lg px-3.5 py-2.5 text-xs whitespace-nowrap"
                      // past this height there isn't room above the bar, so pin near the container top instead of escaping it
                      style={colHeightPct > 60 ? { top: 8 } : { bottom: `calc(${colHeightPct}% + 8px)` }}
                    >
                      <div className="font-semibold text-gray-700 mb-1.5 pb-1.5 border-b border-gray-100">{fmtDay(d.date)}</div>
                      {STATUS_ORDER.map((s) => (
                        <div key={s.key} className="flex items-center justify-between gap-4 py-0.5">
                          <span className="inline-flex items-center gap-1.5 text-gray-600">
                            <span className={clsx('w-2 h-2 rounded-full', s.colorClass)} />
                            {s.label}
                          </span>
                          <span className="font-mono font-bold text-gray-900">{(d.counts[s.key] ?? 0).toLocaleString()}</span>
                        </div>
                      ))}
                      <div className="flex items-center justify-between gap-4 pt-1.5 mt-1 border-t border-gray-100">
                        <span className="text-gray-500">{totalLabel}</span>
                        <span className="font-mono font-bold text-gray-900">{total.toLocaleString()}</span>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* X axis labels */}
      {!loading && data.length > 0 && (
        <div className="flex gap-[2px] mt-1.5">
          {data.map((d, idx) => (
            <div key={d.date} className="flex-1 min-w-[2px] text-center">
              {idx % labelStep === 0 && (
                <span className="text-[10px] text-gray-400 whitespace-nowrap">{fmtDay(d.date)}</span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
