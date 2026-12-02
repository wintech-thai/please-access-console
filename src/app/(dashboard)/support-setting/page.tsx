import { redirect } from 'next/navigation'
import { isAdmin } from '@/lib/web-role'
import SupportSettingComingSoon from './ComingSoon'

export default function SupportSettingPage() {
  if (isAdmin) redirect('/support-setting/configuration')
  return <SupportSettingComingSoon />
}
