import { client } from '@/lib/axios'
import { isAdmin } from '@/lib/web-role'
import type { WalletItem, PointTxItem, AddPointPayload, GetPointTxsPayload } from './types'

// Admin can read any org's wallet via the global admin-api route; a tenant user's token has
// no "global" claim, so that route 401s and forces a logout — tenants must use their own
// org-scoped /api/Point route instead (same org id, just one segment instead of two).
function buildUrl(action: string, orgId: string, walletId?: string) {
  if (isAdmin) {
    return `/admin-api/AdminWallet/org/global/action/${action}/${orgId}${walletId ? `/${walletId}` : ''}`
  }
  return `/api/Point/org/${orgId}/action/${action}${walletId ? `/${walletId}` : ''}`
}

export const walletApi = {
  getPointWalletByOrgId: (orgCustomId: string) =>
    client.get<WalletItem>(buildUrl('GetPointWalletByOrgId', orgCustomId)),

  getPointTxsByWalletId: (orgId: string, walletId: string, payload: GetPointTxsPayload = {}) =>
    client.post<PointTxItem[]>(buildUrl('GetPointTxsByWalletId', orgId, walletId), payload),

  getPointTxsCountByWalletId: (orgId: string, walletId: string, payload: GetPointTxsPayload = {}) =>
    client.post<number>(buildUrl('GetPointTxsCountByWalletId', orgId, walletId), payload),

  addPoint: (orgId: string, walletId: string, payload: AddPointPayload) =>
    client.post(buildUrl('AddPoint', orgId, walletId), payload),

  deductPoint: (orgId: string, walletId: string, payload: AddPointPayload) =>
    client.post(buildUrl('DeductPoint', orgId, walletId), payload),
}
