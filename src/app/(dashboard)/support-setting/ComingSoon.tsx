'use client'

import ComingSoon from '@/components/ComingSoon'
import { useLang } from '@/context/LanguageContext'

export default function SupportSettingComingSoon() {
  const { t } = useLang()
  return <ComingSoon title={t.nav.supportCase} />
}
