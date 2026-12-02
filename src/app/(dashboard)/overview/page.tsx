'use client'

import { isAdmin } from '@/lib/web-role'
import AdminOverviewDashboard from './AdminOverviewDashboard'
import TenantOverviewDashboard from './TenantOverviewDashboard'

export default function OverviewPage() {
  return isAdmin ? <AdminOverviewDashboard /> : <TenantOverviewDashboard />
}
