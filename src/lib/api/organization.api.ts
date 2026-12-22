import { client } from '@/lib/axios'
import type { CompanyProfile, UpdateCompanyProfilePayload, OrganizationPolicyData, IpPolicyCheckResult, TenantItem } from './types'

function getOrgId() {
  return typeof window !== 'undefined' ? localStorage.getItem('orgId') || '' : ''
}

const BASE = () => `/api/Organization/org/${getOrgId()}/action`

export const organizationApi = {
  getCompanyProfile: () =>
    client.get<CompanyProfile>(`${BASE()}/company-profile`),

  // Self-service equivalent of AdminOrganization's GetOrganizationById — accessible with a tenant portal session token
  getOrganization: () =>
    client.get<TenantItem>(`${BASE()}/GetOrganization`),

  updateCompanyProfile: (payload: UpdateCompanyProfilePayload) =>
    client.post(`${BASE()}/company-profile/update`, payload),

  // View-only on the tenant side — the org's own policy, set by Admin, same logic as Please Payment.
  getOrganizationPolicy: () =>
    client.get<{ organizationPolicy?: OrganizationPolicyData }>(`${BASE()}/GetOrganizationPolicy`),

  getIpPolicyStatus: () =>
    client.get<IpPolicyCheckResult>(`${BASE()}/GetIpPolicyStatus`),
}
