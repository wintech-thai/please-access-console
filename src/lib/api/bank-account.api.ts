import { client } from '@/lib/axios'
import type { BankItem } from './types'

function getOrgId() {
  return typeof window !== 'undefined' ? localStorage.getItem('orgId') || '' : ''
}

export const bankAccountApi = {
  getAvailableSupportQrBanks: () =>
    client.get<{ banks: BankItem[] }>(`/api/BankAccount/org/${getOrgId()}/action/GetAvailableSupportQrBanks`),
}
