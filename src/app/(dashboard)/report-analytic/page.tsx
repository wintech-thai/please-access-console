import { redirect } from 'next/navigation'
import { isAdmin } from '@/lib/web-role'
import ReportAnalyticComingSoon from './ComingSoon'

export default function ReportAnalyticPage() {
  if (isAdmin) redirect('/report-analytic/api-monitoring')
  return <ReportAnalyticComingSoon />
}
