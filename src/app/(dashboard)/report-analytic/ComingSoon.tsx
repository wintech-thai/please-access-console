'use client'

import ComingSoon from '@/components/ComingSoon'
import { useLang } from '@/context/LanguageContext'

export default function ReportAnalyticComingSoon() {
  const { t } = useLang()
  return <ComingSoon title={t.nav.reportAnalytic} />
}
