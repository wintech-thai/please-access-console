import SettingSidebar from '@/components/SettingSidebar'
import { isAdmin } from '@/lib/web-role'

// Configuration/Backup are Admin-only; Tenant keeps the plain "Support Case" page.
export default function SupportSettingLayout({ children }: { children: React.ReactNode }) {
  if (!isAdmin) return <>{children}</>
  return (
    <div className="flex flex-1 overflow-hidden -m-4 sm:-m-6">
      <SettingSidebar />
      <div className="flex-1 overflow-y-auto p-3 sm:p-6">
        {children}
      </div>
    </div>
  )
}
