'use client'

import { useState } from 'react'
import { Mail, Phone, X, ChevronRight, ChevronLeft as ChevronLeftIcon, Check } from 'lucide-react'
import clsx from 'clsx'
import { toast } from 'sonner'
import type { ServiceRequestItem } from '@/lib/api/types'
import { serviceRequestApi } from '@/lib/api/service-request.api'

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-2.5 text-sm font-bold text-gray-900 mb-5">
      <span className="w-1 h-5 bg-primary-500 rounded-full flex-shrink-0" />
      {children}
    </h2>
  )
}

function FormField({ label, required, hint, error, children }: {
  label: string; required?: boolean; hint?: string; error?: string; children: React.ReactNode
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between mb-1.5">
        <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wide">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        {hint && <span className="text-[11px] text-gray-400 normal-case tracking-normal">{hint}</span>}
      </div>
      {children}
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  )
}

const inputCls = (hasError: boolean, locked?: boolean) =>
  clsx(
    'w-full px-3 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent transition-colors',
    locked ? 'bg-gray-50 text-gray-500 cursor-not-allowed' : 'bg-white',
    hasError ? 'border-red-400 focus:ring-red-400' : 'border-gray-200 focus:ring-primary-500'
  )

// x012 3.e : wizard chrome เลียนแบบ ApproveWizardModal ของ Please Payment ทุกอย่าง
// (step indicator, SectionHeader, Summary & Confirm) แต่เหลือแค่ 2 step เพราะไม่มี
// Merchant/BankAccount — แค่ยืนยันข้อมูล Organization ที่จำเป็นสำหรับสร้าง tenant เท่านั้น
export default function ApproveModal({ item, onClose, onSuccess, m, cancelLabel }: {
  item: ServiceRequestItem
  onClose: () => void
  onSuccess: (signupLink: string) => void
  m: any
  cancelLabel: string
}) {
  const [step, setStep] = useState<1 | 2>(1)
  const [name, setName] = useState(item.shopCode ?? '')
  const [email, setEmail] = useState(item.email ?? '')
  const [phone, setPhone] = useState(item.phone ?? '')
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const clearErr = (key: string) => setErrors(p => ({ ...p, [key]: '' }))

  const validateStep1 = () => {
    const errs: Record<string, string> = {}
    if (!name.trim()) errs.name = m.createModalErrRequired
    if (!email.trim()) errs.email = m.createModalErrRequired
    if (!phone.trim()) errs.phone = m.createModalErrRequired
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const goNext = () => {
    if (!validateStep1()) return
    setErrors({})
    setStep(2)
  }
  const goPrev = () => { setErrors({}); setStep(1) }

  const handleSubmit = async () => {
    if (!validateStep1()) { setStep(1); return }
    setSubmitting(true)
    try {
      const res = await serviceRequestApi.approveServiceRequestById(item.id!, {
        OrgCustomId: item.shopCode ?? undefined,
        OrgName: name.trim(),
        Email: email.trim(),
        Phone: phone.trim(),
      })
      const data = res.data as any
      if (data?.status === 'OK' || data?.Status === 'OK') {
        toast.success(m.approveSuccess)
        onSuccess(data.registrationLink ?? data.RegistrationLink ?? '')
      } else {
        toast.error(data?.description ?? data?.Description ?? m.approveFailed)
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : m.approveFailed)
    } finally {
      setSubmitting(false)
    }
  }

  const steps = [m.wizardStepTenant, m.wizardStepSummary]

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => !submitting && onClose()}>
      <div className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-2xl shadow-2xl bg-white" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-gray-100 flex-shrink-0">
          <h3 className="text-base font-bold text-gray-900">{m.approveModalTitle}</h3>
          {!submitting && (
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 transition-colors">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2 px-6 py-3 border-b border-gray-50 flex-shrink-0">
          {steps.map((label, i) => {
            const n = (i + 1) as 1 | 2
            const active = step === n
            const done = step > n
            return (
              <div key={n} className="flex items-center gap-2 flex-1">
                <div className={clsx(
                  'w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0',
                  done ? 'bg-emerald-500 text-white' : active ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-400'
                )}>
                  {done ? <Check className="w-3.5 h-3.5" /> : n}
                </div>
                <span className={clsx('text-xs font-semibold', active ? 'text-gray-900' : 'text-gray-400')}>{label}</span>
                {n < 2 && <div className="flex-1 h-px bg-gray-100" />}
              </div>
            )
          })}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 custom-scrollbar">
          {step === 1 && (
            <div className="space-y-4">
              <SectionHeader>{m.wizardStepTenant}</SectionHeader>
              <FormField label={m.approveFieldOrgId} hint={m.approveLockedFromRequest}>
                <input value={item.shopCode ?? ''} disabled className={inputCls(false, true)} />
              </FormField>
              <FormField label={m.approveFieldOrgName} required error={errors.name}>
                <input value={name} onChange={e => { setName(e.target.value); clearErr('name') }} disabled={submitting} className={inputCls(!!errors.name)} />
              </FormField>
              <FormField label={m.fieldEmail} required error={errors.email}>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  <input type="email" value={email} onChange={e => { setEmail(e.target.value); clearErr('email') }} disabled={submitting} className={clsx(inputCls(!!errors.email), 'pl-9')} />
                </div>
              </FormField>
              <FormField label={m.fieldPhone} required error={errors.phone}>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  <input value={phone} onChange={e => { setPhone(e.target.value); clearErr('phone') }} disabled={submitting} className={clsx(inputCls(!!errors.phone), 'pl-9')} />
                </div>
              </FormField>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <SectionHeader>{m.wizardStepSummary}</SectionHeader>
              <div className="rounded-xl border border-gray-100 p-4 space-y-1.5">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">{m.wizardStepTenant}</p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                  <span className="text-gray-400">{m.approveFieldOrgId}</span><span className="text-gray-800 font-medium">{item.shopCode}</span>
                  <span className="text-gray-400">{m.approveFieldOrgName}</span><span className="text-gray-800 font-medium">{name}</span>
                  <span className="text-gray-400">{m.fieldEmail}</span><span className="text-gray-800 font-medium">{email}</span>
                  <span className="text-gray-400">{m.fieldPhone}</span><span className="text-gray-800 font-medium">{phone}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 px-6 py-4 border-t border-gray-100 flex-shrink-0">
          {step > 1 ? (
            <button onClick={goPrev} disabled={submitting} className="flex items-center gap-1 px-4 py-2.5 text-sm font-semibold text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-60">
              <ChevronLeftIcon className="w-4 h-4" />
              {m.wizardPrevious}
            </button>
          ) : (
            <button onClick={onClose} disabled={submitting} className="px-4 py-2.5 text-sm font-semibold text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-60">
              {cancelLabel}
            </button>
          )}
          <div className="ml-auto">
            {step < 2 ? (
              <button onClick={goNext} className="flex items-center gap-1 px-5 py-2.5 text-sm font-semibold text-white bg-primary-600 rounded-xl hover:bg-primary-700 transition-colors">
                {m.wizardNext}
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button onClick={handleSubmit} disabled={submitting} className="px-5 py-2.5 text-sm font-semibold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 disabled:opacity-60 transition-colors">
                {submitting ? '...' : m.approveSubmit}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
