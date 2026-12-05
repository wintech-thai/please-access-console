import { redirect } from 'next/navigation'
import { isAdmin } from '@/lib/web-role'
import SupportCaseTenantList from './SupportCaseTenantList'

export default function SupportSettingPage() {
  if (isAdmin) redirect('/support-setting/configuration')
  return <SupportCaseTenantList />
}
