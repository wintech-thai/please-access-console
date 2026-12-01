'use client'

import clsx from 'clsx'

export interface KpiChip {
  label: string
  value: number
  dotClass: string // bg-*
}

export interface KpiGroup {
  title: string
  icon: React.ReactNode
  total: number
  chips: KpiChip[]
  gradientClass: string // tailwind `from-* to-*` pair
}

export function KpiCard({ group }: { group: KpiGroup }) {
  return (
    <div className={clsx('rounded-2xl p-5 shadow-md bg-gradient-to-br flex flex-col gap-4 text-white', group.gradientClass)}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-white/75 uppercase tracking-wide">{group.title}</span>
        <div className="w-10 h-10 rounded-xl bg-white/20 text-white flex items-center justify-center flex-shrink-0">
          {group.icon}
        </div>
      </div>
      <div className="text-3xl font-bold tabular-nums">{group.total.toLocaleString()}</div>
      <div className="flex items-center gap-2 flex-wrap">
        {group.chips.map((c) => (
          <span key={c.label} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-white/15 ring-1 ring-white/20">
            <span className={clsx('w-1.5 h-1.5 rounded-full flex-shrink-0', c.dotClass)} />
            {c.label}
            <span className="font-mono">{c.value.toLocaleString()}</span>
          </span>
        ))}
      </div>
    </div>
  )
}
