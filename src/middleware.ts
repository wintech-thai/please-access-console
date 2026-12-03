import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Pages reachable regardless of the Web IP policy, mirroring Please Payment's
// ALWAYS_PUBLIC_PATHS: unauthenticated flows (sign-up/confirm/invite/reset links)
// that a visitor must be able to finish even while this gate would otherwise apply.
const ALWAYS_PUBLIC_PATHS = ['/login-portal', '/admin-signup-confirm', '/forgot-password', '/user-signup-confirm', '/user-invite-confirm', '/theme-preview', '/access-blocked']

// Always reachable even when the Web IP policy would otherwise block this visitor:
// /login so a mistakenly-blocked admin/tenant user can still authenticate, and each
// side's own IP & Blacklist settings page so they can then view/undo the policy
// that's blocking them. Mirrors onix-api's own exemption of GetIpPolicyStatus/
// GetOrganizationPolicy/SetOrganizationPolicy from BlacklistMiddleware — the check
// must never be able to lock out the only path that can undo it.
const WEB_BLOCK_EXEMPT_PATHS = ['/login', '/support-setting/ip-blacklist', '/business/blacklist']

const BACKEND_URL = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || ''
const FORWARD_HEADERS = ['cf-connecting-ip', 'x-forwarded-for', 'x-forwarded-host']
const IS_TENANT_MODE = process.env.WEB_ROLE?.toUpperCase() === 'TENANT'

// Admin's own Web IP policy always lives under org "global" on this app's onix-api —
// there is no per-visitor org to resolve before login. That only holds for the Admin
// build: a Tenant build's anonymous visitors could belong to any of many different
// tenant orgs that can't be resolved pre-auth, so this pre-login gate only runs for
// Admin. Tenant-side blacklisting is still enforced after login by
// BlacklistContext/BlacklistBanner against the tenant's own org.
async function isWebIpBlocked(request: NextRequest): Promise<boolean> {
  if (IS_TENANT_MODE) return false

  const headers: Record<string, string> = {}
  for (const h of FORWARD_HEADERS) {
    const v = request.headers.get(h)
    if (v) headers[h] = v
  }
  if (process.env.MUTUAL_KEY) {
    headers['X-Forward-Mutual-Key'] = process.env.MUTUAL_KEY
  }

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 3000)
  try {
    const res = await fetch(
      `${BACKEND_URL}/public-api/PublicOrganization/action/GetAdminWebIpPolicyStatus`,
      { headers, signal: controller.signal }
    )
    if (!res.ok) return false
    const data = (await res.json()) as Record<string, unknown>
    return Boolean(data.isBlacklisted ?? data.IsBlacklisted)
  } catch {
    return false
  } finally {
    clearTimeout(timeoutId)
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/favicon')
  ) {
    return NextResponse.next()
  }

  if (ALWAYS_PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + '/'))) {
    return NextResponse.next()
  }

  // Only gate anonymous visitors here — a session that's already logged in gets the
  // same policy re-checked client-side on every navigation by BlacklistContext/
  // BlacklistBanner instead, which renders inside the normal dashboard shell (Navbar
  // intact) rather than bouncing to the bare /access-blocked page.
  const token = request.cookies.get('accessToken')?.value
  if (!token) {
    const isExempt = WEB_BLOCK_EXEMPT_PATHS.some((p) => pathname === p || pathname.startsWith(p + '/'))
    if (!isExempt && (await isWebIpBlocked(request))) {
      return NextResponse.redirect(new URL('/access-blocked', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
