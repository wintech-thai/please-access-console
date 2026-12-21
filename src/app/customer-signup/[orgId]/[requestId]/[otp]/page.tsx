'use client'

import { useState, useEffect, Suspense } from 'react'
import { useParams } from 'next/navigation'
import { Loader2, CheckCircle2, AlertCircle, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import clsx from 'clsx'
import NavbarClean from '@/components/NavbarClean'
import { LanguageProvider, useLang } from '@/context/LanguageContext'

const SHOP_CODE_REGEX = /^[a-z0-9_-]{3,20}$/
const USERNAME_REGEX = /^[a-zA-Z0-9._:-]{4,80}$/

const BASE = '/api/proxy/admin-api/AdminServiceRequest/org/global/action'

function pick<T>(d: any, camel: string, pascal: string): T | undefined {
  return d?.[camel] ?? d?.[pascal]
}

type PageState = 'loading' | 'invalid' | 'expired' | 'form' | 'approved' | 'rejected' | 'submitting' | 'success'

// x012 4.a : เหมือนหน้า customer-signup ของ Please Payment ทุกอย่าง แต่ไม่มีขั้นตอน
// บัญชีธนาคารเลยตาม 3.d — เหลือแค่ Tenant Code + Username (ShopCode/Username ใน
// ตารางเดิมถูกใช้แทนความหมาย Tenant Code สำหรับ PleaseAccess)
function CustomerSignupContent() {
  const params = useParams()
  const requestId = params?.requestId as string
  const otp = params?.otp as string
  const { t } = useLang()
  const m = (t as any).customerSignup

  const [pageState, setPageState] = useState<PageState>('loading')
  const [email, setEmail] = useState('')

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phone, setPhone] = useState('')
  const [shopCode, setShopCode] = useState('')
  const [username, setUsername] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!requestId || !otp) { setPageState('invalid'); return }
    // credentials: 'omit' — ถ้า admin เผลอเปิดลิงก์นี้ใน browser ที่ login ค้างอยู่ ต้องไม่ส่ง
    // accessToken cookie ไปด้วย ไม่งั้น proxy จะแนบ token ของ admin เข้าไปปนกับ request
    // ที่ควร anonymous (ยืนยันตัวด้วย OTP ในลิงก์เท่านั้น) ทำให้ backend error กลายเป็น Invalid Link
    fetch(`${BASE}/GetPleaseAccessServiceRequestByRequestIdOtp/${requestId}/${otp}`, { credentials: 'omit' })
      .then(r => r.json())
      .then(data => {
        const status = pick<string>(data, 'status', 'Status')
        const sr = pick<any>(data, 'serviceRequest', 'ServiceRequest')
        if (status === 'EXPIRED') { setPageState('expired'); return }
        if (status !== 'OK' || !sr) { setPageState('invalid'); return }

        const srStatus = pick<string>(sr, 'status', 'Status') || ''
        setEmail(pick(sr, 'email', 'Email') || '')
        setFirstName(pick(sr, 'firstName', 'FirstName') || '')
        setLastName(pick(sr, 'lastName', 'LastName') || '')
        setPhone(pick(sr, 'phone', 'Phone') || '')
        setShopCode(pick(sr, 'shopCode', 'ShopCode') || '')
        setUsername(pick(sr, 'username', 'Username') || '')

        if (srStatus === 'Approved') setPageState('approved')
        else if (srStatus === 'Rejected') setPageState('rejected')
        else setPageState('form')
      })
      .catch(() => setPageState('invalid'))
  }, [requestId, otp])

  const clearErr = (k: string) => setErrors(p => ({ ...p, [k]: '' }))

  const validate = () => {
    const errs: Record<string, string> = {}
    if (!firstName.trim()) errs.firstName = m.errRequired
    if (!lastName.trim()) errs.lastName = m.errRequired
    if (!shopCode.trim() || !SHOP_CODE_REGEX.test(shopCode.trim())) errs.shopCode = m.errShopCode
    if (!username.trim() || !USERNAME_REGEX.test(username.trim())) errs.username = m.errUsername
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    try {
      const res = await fetch(`${BASE}/SavePleaseAccessServiceRequest/${requestId}/${otp}`, {
        method: 'POST',
        credentials: 'omit',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          FirstName: firstName.trim(),
          LastName: lastName.trim(),
          Phone: phone.trim(),
          ShopCode: shopCode.trim(),
          Username: username.trim(),
        }),
      })
      const data = await res.json()
      if (pick<string>(data, 'status', 'Status') === 'OK') {
        toast.success(m.successTitle)
        setPageState('success')
      } else {
        toast.error(pick(data, 'description', 'Description') || m.errorDefault)
      }
    } catch {
      toast.error(m.errorDefault)
    } finally {
      setSubmitting(false)
    }
  }

  const gradientStyle = { background: 'linear-gradient(135deg, rgb(var(--color-primary-800)) 0%, rgb(var(--color-primary-700)) 40%, rgb(var(--color-primary-500)) 100%)' }
  const showForm = pageState === 'form' || pageState === 'submitting'

  return (
    <>
      <NavbarClean />
      <div className="min-h-[calc(100vh-4rem)] bg-gray-50 px-4 py-10 mt-16">
        <div className="w-full max-w-lg mx-auto">
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="px-8 pt-8 pb-6 text-white" style={gradientStyle}>
              <h1 className="text-xl font-bold mb-1">{m.title}</h1>
              <p className="text-sm text-orange-200">{m.subtitle}</p>
            </div>

            <div className="px-8 py-7">
              {pageState === 'loading' && (
                <div className="flex flex-col items-center py-10 text-gray-400">
                  <Loader2 className="w-8 h-8 animate-spin mb-3" />
                  <p className="text-sm">{m.loading}</p>
                </div>
              )}

              {pageState === 'invalid' && <StateMessage variant="error" title={m.invalidTitle} desc={m.invalidDesc} />}
              {pageState === 'expired' && <StateMessage variant="error" title={m.expiredTitle} desc={m.expiredDesc} />}
              {pageState === 'approved' && <StateMessage variant="success" title={m.approvedTitle} desc={m.approvedDesc} />}
              {pageState === 'rejected' && <StateMessage variant="error" title={m.rejectedTitle} desc={m.rejectedDesc} />}
              {pageState === 'success' && <StateMessage variant="success" title={m.successTitle} desc={m.successDesc} />}

              {showForm && (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <Field label={m.email}>
                    <input type="text" value={email} readOnly className={clsx(inputCls, 'bg-gray-50 text-gray-500')} />
                  </Field>

                  <div className="grid grid-cols-2 gap-4">
                    <Field label={m.firstName} required error={errors.firstName}>
                      <input
                        type="text"
                        value={firstName}
                        onChange={e => { setFirstName(e.target.value); clearErr('firstName') }}
                        disabled={submitting}
                        className={clsx(inputCls, errors.firstName && 'border-red-400 focus:ring-red-400')}
                      />
                    </Field>
                    <Field label={m.lastName} required error={errors.lastName}>
                      <input
                        type="text"
                        value={lastName}
                        onChange={e => { setLastName(e.target.value); clearErr('lastName') }}
                        disabled={submitting}
                        className={clsx(inputCls, errors.lastName && 'border-red-400 focus:ring-red-400')}
                      />
                    </Field>
                  </div>

                  <Field label={m.phone}>
                    <input type="text" value={phone} onChange={e => setPhone(e.target.value)} disabled={submitting} className={inputCls} />
                  </Field>

                  <div className="border-t border-gray-100" />

                  <Field label={m.shopCode} required error={errors.shopCode}>
                    <input
                      type="text"
                      value={shopCode}
                      onChange={e => { setShopCode(e.target.value.toLowerCase()); clearErr('shopCode') }}
                      disabled={submitting}
                      placeholder={m.shopCodePlaceholder}
                      className={clsx(inputCls, errors.shopCode && 'border-red-400 focus:ring-red-400')}
                    />
                    <p className="text-[11px] text-gray-400 mt-1">{m.shopCodeHint}</p>
                  </Field>

                  <Field label={m.username} required error={errors.username}>
                    <input
                      type="text"
                      value={username}
                      onChange={e => { setUsername(e.target.value); clearErr('username') }}
                      disabled={submitting}
                      placeholder={m.usernamePlaceholder}
                      className={clsx(inputCls, errors.username && 'border-red-400 focus:ring-red-400')}
                    />
                    <p className="text-[11px] text-gray-400 mt-1">{m.usernameHint}</p>
                  </Field>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full flex items-center justify-center gap-2 py-3 text-sm font-semibold text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-60 rounded-xl transition-colors shadow-sm"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        {m.submitting}
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        {m.submit}
                      </>
                    )}
                  </button>

                  <p className="text-xs text-gray-400 text-center pt-1">{m.footer}</p>
                </form>
              )}
            </div>
          </div>
          <p className="text-center text-xs text-gray-400 mt-6">Secure &bull; Reliable &bull; Fast</p>
        </div>
      </div>
    </>
  )
}

export default function CustomerSignupPage() {
  return (
    <LanguageProvider>
      <Suspense fallback={
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-gray-400">
            <Loader2 className="w-8 h-8 animate-spin" />
            <p className="text-sm">Loading...</p>
          </div>
        </div>
      }>
        <CustomerSignupContent />
      </Suspense>
    </LanguageProvider>
  )
}

function StateMessage({ variant, title, desc }: { variant: 'success' | 'error'; title: string; desc: string }) {
  const isSuccess = variant === 'success'
  return (
    <div className="flex flex-col items-center py-10 text-center">
      <div className={clsx('w-14 h-14 rounded-full flex items-center justify-center mb-4', isSuccess ? 'bg-green-50' : 'bg-red-50')}>
        {isSuccess ? <CheckCircle2 className="w-7 h-7 text-green-500" /> : <AlertCircle className="w-7 h-7 text-red-400" />}
      </div>
      <p className="text-gray-800 font-semibold text-base mb-1">{title}</p>
      <p className="text-xs text-gray-400 mt-3">{desc}</p>
    </div>
  )
}

function Field({ label, required, error, children }: {
  label: string
  required?: boolean
  error?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wide mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  )
}

const inputCls = 'w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white transition-colors'
