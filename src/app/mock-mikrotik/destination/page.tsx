//หน้า mock จำลอง "เว็บไซต์ที่ guest อยากไปตั้งแต่แรก" (link-org/dst) สำหรับเทส Internal Page HTML Template เท่านั้น
//ของจริงปลายทางนี้คือเว็บไซต์ภายนอกอะไรก็ได้ที่ guest พิมพ์ก่อนโดน Mikrotik ดักไปหน้า login
//ใช้โทนสี/เลย์เอาต์เดียวกับหน้า connected ในชุด mock นี้ ให้ดูเป็น flow เดียวกันต่อเนื่องกัน
export default function MockDestinationPage() {
  return (
    <div style={styles.body}>
      <div style={styles.card}>
        <div style={styles.icon}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="9" stroke="#38bdf8" strokeWidth="2" />
            <path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18" stroke="#38bdf8" strokeWidth="2" />
          </svg>
        </div>
        <h1 style={styles.title}>Welcome to the internet</h1>
        <p style={styles.subtitle}>
          You&apos;ve successfully connected to WiFi and reached the site you originally wanted to visit.
        </p>
        <p style={styles.hint}>
          Mikrotik dev test mock — in production this is whatever external website the guest typed
          before being intercepted (the <code style={styles.code}>link-org</code> / <code style={styles.code}>dst</code> parameter).
        </p>
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  body: { margin: 0, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #0f172a, #1e3a8a)', fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', padding: 24 },
  card: { textAlign: 'center', color: '#fff', maxWidth: 420 },
  icon: { width: 56, height: 56, margin: '0 auto 16px', borderRadius: '50%', background: 'rgba(56,189,248,0.12)', border: '2px solid rgba(56,189,248,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 20, fontWeight: 600, margin: '0 0 8px', color: '#fff' },
  subtitle: { fontSize: 14, margin: '0 0 8px', lineHeight: 1.6, color: '#bfdbfe' },
  hint: { fontSize: 12, margin: '16px 0 0', lineHeight: 1.6, color: '#64748b' },
  code: { background: 'rgba(56,189,248,0.12)', color: '#7dd3fc', borderRadius: 4, padding: '1px 5px', fontFamily: 'ui-monospace, monospace' },
}
