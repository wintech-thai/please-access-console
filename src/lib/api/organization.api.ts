import { client } from '@/lib/axios'
import type { CompanyProfile, UpdateCompanyProfilePayload, OrganizationPolicyData, IpPolicyCheckResult } from './types'

function getOrgId() {
  return typeof window !== 'undefined' ? localStorage.getItem('orgId') || '' : ''
}

const BASE = () => `/api/Organization/org/${getOrgId()}/action`

export const organizationApi = {
  getCompanyProfile: () =>
    client.get<CompanyProfile>(`${BASE()}/company-profile`),

  updateCompanyProfile: (payload: UpdateCompanyProfilePayload) =>
    client.post(`${BASE()}/company-profile/update`, payload),

  // View-only on the tenant side — the org's own policy, set by Admin, same logic as Please Payment.
  getOrganizationPolicy: () =>
    client.get<{ organizationPolicy?: OrganizationPolicyData }>(`${BASE()}/GetOrganizationPolicy`),

  getIpPolicyStatus: () =>
    client.get<IpPolicyCheckResult>(`${BASE()}/GetIpPolicyStatus`),
}
