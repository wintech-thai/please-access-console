function detectWebRole(): string {
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname
    // Production/staging: explicit hostname matching wins
    if (hostname.includes('tenant')) return 'TENANT'
    if (hostname.includes('admin')) return 'ADMIN'
    // Local dev (localhost): respect env var baked at build time
    return (process.env.NEXT_PUBLIC_WEB_ROLE as string) || 'ADMIN'
  }
  // WEB_ROLE is a true runtime env var (per-pod); NEXT_PUBLIC_WEB_ROLE is baked into the
  // JS bundle at Docker build time and is the SAME for every deployment built from that
  // image (admin and tenant share one image — see Dockerfile/cicd.yml), so it must never
  // win over the real runtime value on the server.
  return process.env.WEB_ROLE || process.env.NEXT_PUBLIC_WEB_ROLE || 'ADMIN'
}

export const WEB_ROLE = detectWebRole()
export const isAdmin = WEB_ROLE === 'ADMIN'
export const apiBase = isAdmin ? 'admin-api' : 'api'
