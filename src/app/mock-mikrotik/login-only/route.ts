import { NextRequest, NextResponse } from 'next/server'

//จำลอง endpoint link-login-only ของ Mikrotik เฉพาะตอนเทสใน dev เท่านั้น (ไม่มี router จริงให้เทส)
//รับ POST (username/password/dst) แบบที่ Internal Page HTML Template ส่งมาจริง แล้ว redirect ต่อไปหน้า "Connected" เพื่อโชว์ผลแทนที่จะไปโผล่ที่เว็บภายนอกเฉยๆ
export async function POST(req: NextRequest) {
  const formData = await req.formData()
  const username = String(formData.get('username') ?? '')
  const dst = String(formData.get('dst') ?? '')

  //req.url คำนวณจาก address ที่ dev server bind ไว้ (เช่น 0.0.0.0:3000) ไม่ใช่ domain จริงที่ browser เรียกเข้ามา
  //ต้องอ่านจาก Host header แทนเพื่อให้ redirect กลับไปที่ domain เดียวกับที่เปิดอยู่จริง
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || req.nextUrl.host
  const proto = req.headers.get('x-forwarded-proto') || req.nextUrl.protocol.replace(':', '')
  const url = new URL(`${proto}://${host}/mock-mikrotik/connected`)
  if (username) url.searchParams.set('user', username)
  if (dst) url.searchParams.set('dst', dst)

  return NextResponse.redirect(url, 303)
}
