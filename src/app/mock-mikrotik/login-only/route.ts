import { NextRequest, NextResponse } from 'next/server'

//จำลอง endpoint link-login-only ของ Mikrotik เฉพาะตอนเทสใน dev เท่านั้น (ไม่มี router จริงให้เทส)
//รับ POST (username/password/dst) แบบที่ Internal Page HTML Template ส่งมาจริง แล้ว redirect ต่อไปหน้า "Connected" เพื่อโชว์ผลแทนที่จะไปโผล่ที่เว็บภายนอกเฉยๆ
export async function POST(req: NextRequest) {
  const formData = await req.formData()
  const username = String(formData.get('username') ?? '')
  const dst = String(formData.get('dst') ?? '')

  const params = new URLSearchParams()
  if (username) params.set('user', username)
  if (dst) params.set('dst', dst)

  //ตั้งใจไม่ต่อ domain เองจาก req.headers/req.nextUrl - เบื้องหลัง Cloudflare/ingress อาจส่ง Host
  //ที่ pod เห็นเป็น internal hostname (เจอเป็น .local มาแล้วจริงในเคสนี้) ไม่ตรงกับ domain สาธารณะที่ browser เปิดอยู่
  //ใช้ relative Location แทน ให้ browser resolve เองจาก origin ที่มันเปิดอยู่จริงเสมอ
  const path = `/mock-mikrotik/connected${params.toString() ? `?${params}` : ''}`

  return new NextResponse(null, { status: 303, headers: { Location: path } })
}
