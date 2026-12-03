import ReportAnalyticSidebar from '@/components/ReportAnalyticSidebar'

// Resource Monitoring is Admin-only (infra-level, not a Tenant concern); API Monitoring
// is shared. ReportAnalyticSidebar itself hides the Resource Monitoring entry for Tenant.
export default function ReportAnalyticLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 overflow-hidden -m-4 sm:-m-6">
      <ReportAnalyticSidebar />
      <div className="flex-1 overflow-y-auto p-3 sm:p-6">
        {children}
      </div>
    </div>
  )
}
