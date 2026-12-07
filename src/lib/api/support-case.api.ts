import { client } from '@/lib/axios'
import { isAdmin } from '@/lib/web-role'

export interface SupportCaseItem {
  id?: string
  orgId?: string
  ref?: string
  subject?: string
  priority?: string
  status?: string
  description?: string
  createdBy?: string
  createdDate?: string
  updatedBy?: string
  updatedDate?: string
  closedBy?: string
  closedDate?: string
}

export interface SupportCaseCommentItem {
  id?: string
  caseId?: string
  orgId?: string
  content?: string
  authorType?: string
  createdBy?: string
  createdDate?: string
}

export interface GetCasesPayload {
  FullTextSearch?: string
  Status?: string
  Priority?: string
  OrgIdFilter?: string
  Limit?: number
  Offset?: number
  FromDate?: string
  ToDate?: string
}

const getOrgId = () => (typeof window !== 'undefined' ? localStorage.getItem('orgId') || '' : '')

//Admin ยิง /admin-api (global, เห็นทุก org) — Tenant ยิง /api โดยส่ง orgId ของตัวเองทาง path
function buildPath(action: string, rest: string[] = []): string {
  if (isAdmin) {
    return ['/admin-api/AdminCaseManagement/org/global/action', action, ...rest].join('/')
  }
  return [`/api/CaseManagement/org/${getOrgId()}/action`, action, ...rest].join('/')
}

export const supportCaseApi = {
  getCases: (payload: GetCasesPayload = {}) =>
    client.post<SupportCaseItem[]>(buildPath('GetCases'), payload),

  getCaseCount: (payload: GetCasesPayload = {}) =>
    client.post<number>(buildPath('GetCaseCount'), payload),

  getCaseById: (caseId: string) =>
    client.get<{ status: string; description: string; caseManagement: SupportCaseItem }>(buildPath('GetCaseById', [caseId])),

  //Tenant เท่านั้น — Admin ไม่สร้าง case เอง
  addCase: (payload: { Subject: string; Priority: string; Description: string }) =>
    client.post<{ status: string; description: string; caseManagement: SupportCaseItem }>(buildPath('AddCase'), payload),

  //Admin เท่านั้น — Tenant เปลี่ยนสถานะเองไม่ได้
  updateCaseStatus: (caseId: string, status: string) =>
    client.post(buildPath('UpdateCaseStatus', [caseId, status]), {}),

  addComment: (caseId: string, content: string) =>
    client.post(buildPath('AddComment', [caseId]), { Content: content }),

  getComments: (caseId: string) =>
    client.get<{ status: string; comments: SupportCaseCommentItem[] }>(buildPath('GetComments', [caseId])),
}
