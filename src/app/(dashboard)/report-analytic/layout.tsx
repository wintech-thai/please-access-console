import ReportAnalyticSidebar from '@/components/ReportAnalyticSidebar'
import { isAdmin } from '@/lib/web-role'

// Operation Reports are Admin-only; Tenant keeps the plain ComingSoon page.
export default function ReportAnalyticLayout({ children }: { children: React.ReactNode }) {
  if (!isAdmin) return <>{children}</>
  return (
    <div className="flex flex-1 overflow-hidden -m-4 sm:-m-6">
      <ReportAnalyticSidebar />
      <div className="flex-1 overflow-y-auto p-3 sm:p-6">
        {children}
      </div>
    </div>
  )
}
