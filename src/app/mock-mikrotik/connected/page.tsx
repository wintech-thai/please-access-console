'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'

function ConnectedContent() {
  const params = useSearchParams()
  const user = params.get('user') ?? ''
  const dst = params.get('dst') ?? ''
  const [seconds, setSeconds] = useState(3)

  useEffect(() => {
    if (!dst) return
    const interval = setInterval(() => setSeconds(s => Math.max(0, s - 1)), 1000)
    const timeout = setTimeout(() => { window.location.href = dst }, 3000)
    return () => { clearInterval(interval); clearTimeout(timeout) }
  }, [dst])

  return (
    <div style={styles.body}>
      <div style={styles.card}>
        <div style={styles.check}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <path d="M5 13l4 4L19 7" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h1 style={styles.title}>Connected to WiFi</h1>
        {user && <p style={styles.subtitle}>Signed in as <strong>{user}</strong></p>}
        <p style={styles.hint}>
          Mikrotik dev test mock — not a real hotspot server. Represents link-login-only after RADIUS auth succeeds.
        </p>
        {dst && (
          <p style={styles.subtitle}>
            Continuing to your destination in {seconds}s… <a href={dst} style={styles.link}>Continue now</a>
          </p>
        )}
      </div>
    </div>
  )
}

export default function MockMikrotikConnectedPage() {
  return (
    <Suspense>
      <ConnectedContent />
    </Suspense>
  )
}

const styles: Record<string, React.CSSProperties> = {
  body: { margin: 0, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #0f172a, #1e3a8a)', fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', padding: 24 },
  card: { textAlign: 'center', color: '#fff', maxWidth: 420 },
  check: { width: 56, height: 56, margin: '0 auto 16px', borderRadius: '50%', background: 'rgba(56,189,248,0.12)', border: '2px solid rgba(56,189,248,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 20, fontWeight: 600, margin: '0 0 8px', color: '#fff' },
  subtitle: { fontSize: 14, margin: '0 0 8px', color: '#bfdbfe' },
  hint: { fontSize: 12, margin: '16px 0 0', color: '#64748b' },
  link: { color: '#7dd3fc', fontWeight: 600, textDecoration: 'underline' },
}
