export interface UserItem {
  adminUserId: string
  orgUserId?: string | null
  userId: string
  userName: string
  userEmail: string
  tmpUserEmail?: string | null
  userStatus: string
  rolesList?: string | null
  roles?: unknown[]
  customRoleId?: string | null
  customRoleName?: string | null
  customRoleDesc?: string | null
  tags?: string | null
  isOrgInitialUser?: string | null
  createdDate?: string | null
}

export interface GetUsersPayload {
  search?: string
  page?: number
  limit?: number
}

export interface InviteUserPayload {
  UserName: string
  UserEmail: string
}

export interface InviteUserWithLinkPayload {
  userName: string
  userEmail: string
  tmpUserEmail: string
  customRoleId?: string
  CustomRoleId?: string  // PascalCase variant for backends that require it
  Roles?: string[]     // array of role names e.g. ["OWNER", "VIEWER"]
  tags?: string        // comma-separated string
}

export interface UpdateUserPayload {
  name?: string
  lastName?: string
  phoneNumber?: string
  secondaryEmail?: string
  customRoleId?: string
  CustomRoleId?: string
  Roles?: string[]
  tags?: string
}

export interface TenantItem {
  orgId?: string | null
  orgCustomId: string
  orgName?: string | null
  orgDescription?: string | null
  orgType?: string | null
  tags?: string | null
  email?: string | null
  phone?: string | null
  status?: string | null
  statusReason?: string | null
  orgCreatedDate?: string | null
  portalPageCount?: number | null
  realmCount?: number | null
  paymentGatewayId?: string | null
  currentPointBalance?: number | null
}

export interface GetTenantsPayload {
  FullTextSearch?: string
  Status?: string
  Offset?: number
  Limit?: number
}

export interface AddTenantPayload {
  OrgCustomId: string
  OrgType?: string
  OrgName?: string
  Email?: string
  Phone?: string
  Tags?: string
  Status?: string
}

export interface UpdateTenantPayload {
  OrgName?: string
  Email?: string
  Phone?: string
  Tags?: string
  Status?: string
  PaymentGatewayId?: string | null
}

// ─── Payment Gateway ────────────────────────────────────────────────────────

export interface PaymentGatewayItem {
  id: string
  orgId?: string | null
  scheme?: string | null          // "PleasePayment" — กำหนดได้แค่ตอน Add เท่านั้น
  code?: string | null
  description?: string | null
  endpointBaseUrl?: string | null
  endpointOrgId?: string | null
  endpointMerchantId?: string | null
  apiKey?: string | null          // secret, ไม่ return กลับมาตอนแสดง list
  tags?: string | null
  createdDate?: string | null
}

export interface GetPaymentGatewaysPayload {
  FullTextSearch?: string
  Scheme?: string
  Offset?: number
  Limit?: number
}

export interface AddPaymentGatewayPayload {
  Scheme: string
  Code: string
  Description?: string
  EndpointBaseUrl?: string
  EndpointOrgId?: string
  EndpointMerchantId?: string
  ApiKey?: string
  Tags?: string
}

export interface UpdatePaymentGatewayPayload {
  Code: string
  Description?: string
  EndpointBaseUrl?: string
  EndpointOrgId?: string
  EndpointMerchantId?: string
  ApiKey?: string
  Tags?: string
}

// ─── Wallet / Point ─────────────────────────────────────────────────────────

export interface WalletItem {
  id?: string | null
  orgId?: string | null
  refId?: string | null
  pointBalance?: number | null
  pointBalanceDecimal?: number | null
  status?: string | null
  createdDate?: string | null
  name?: string | null
  tags?: string | null
  description?: string | null
}

export interface PointTxItem {
  id?: string | null
  walletId?: string | null
  orgId?: string | null
  createdDate?: string | null
  tags?: string | null
  tags2?: string | null
  description?: string | null
  txAmount?: number | null
  txAmountDecimal?: number | null
  txType?: number | null
  previousBalance?: number | null
  previousBalanceDecimal?: number | null
  currentBalance?: number | null
  currentBalanceDecimal?: number | null
}

export interface AddPointPayload {
  Tags?: string
  Description?: string
  TxAmount?: number
  TxAmountDecimal?: number
}

export interface GetPointTxsPayload {
  Offset?: number
  Limit?: number
}

export interface BankItem {
  bankCode: string
  bankName?: string | null
  bankShortName?: string | null
  bankNameEng?: string | null
  bankNameTh?: string | null
  qrSupportFlag?: boolean | null
  type?: string | null
}

export interface PurchaseCashItem {
  id?: string | null
  orgId?: string | null
  code?: string | null
  documentNo?: string | null
  description?: string | null
  documentType?: string | null
  documentSubType?: string | null
  documentDate?: string | null
  totalPrice?: number | null
  netAmount?: number | null
  grandTotal?: number | null
  status?: string | null
  rejectReason?: string | null
  documentParams?: string | null
  createdDate?: string | null
  updatedDate?: string | null
  approvedDate?: string | null
  statusDate?: string | null
}

export interface PurchaseCashResult {
  status?: string | null
  description?: string | null
  accountDoc?: PurchaseCashItem | null
}

export interface PointTopUpQrParams {
  qrCode?: string | null
  qrCodeImageBase64?: string | null
  paymentUrl?: string | null
  externalPaymentRequestId?: string | null
  generatedAmount?: number | null
  payinBankCode?: string | null
  payinBankAccountNo?: string | null
  payinBankAccountName?: string | null
  payinPromptPayId?: string | null
  slipUploadUrl?: string | null
  paymentStatusUrl?: string | null
  expireAt?: string | null
  websocketPath?: string | null
  sessionId?: string | null
  gatewayBaseUrl?: string | null
}

export interface MVOrganization {
  status?: string
  description?: string
  organization?: TenantItem
}

export interface OrgUserItem {
  orgUserId: string
  userId?: string | null
  userName?: string | null
  userEmail?: string | null
  tmpUserEmail?: string | null
  userStatus?: string | null
  createdDate?: string | null
  invitedDate?: string | null
  tags?: string | null
  rolesList?: string | null
  isOrgInitialUser?: string | null
}

export interface InviteOrgUserPayload {
  UserName: string
  UserEmail: string
}

export interface CompanyProfile {
  orgNameTh?: string | null
  orgNameEn?: string | null
  contactNameTh?: string | null
  contactNameEn?: string | null
  addressTh?: string | null
  addressEn?: string | null
  phone?: string | null
  fax?: string | null
  email?: string | null
  taxId?: string | null
  website?: string | null
  logoImageBase64?: string | null
}

export interface UpdateCompanyProfilePayload {
  OrgNameTh?: string
  OrgNameEn?: string
  ContactNameTh?: string
  ContactNameEn?: string
  AddressTh?: string
  AddressEn?: string
  Phone?: string
  Fax?: string
  Email?: string
  TaxId?: string
  Website?: string
  LogoImageBase64?: string | null
}

// ─── Custom Role ──────────────────────────────────────────────────────────────

export interface PermissionItem {
  controllerName: string
  apiName: string
  isAllowed: boolean
}

export interface ControllerPermissions {
  controllerName: string
  apiPermissions: PermissionItem[]
}

export interface CustomRoleItem {
  roleId: string
  orgId?: string
  roleName: string
  roleDescription?: string
  roleDefinition?: string
  tags?: string
  level?: string
  roleCreatedDate?: string
  permissions?: ControllerPermissions[]
}

export interface GetCustomRolesPayload {
  search?: string
  page?: number
  limit?: number
}

export interface AddCustomRolePayload {
  roleName: string
  roleDescription?: string
  roleDefinition?: string
  tags?: string
  level?: string
  permissions?: ControllerPermissions[]
}

export interface UpdateCustomRolePayload {
  roleName?: string
  roleDescription?: string
  roleDefinition?: string
  tags?: string
  level?: string
  permissions?: ControllerPermissions[]
}

// ─── API Key ─────────────────────────────────────────────────────────────────

export interface ApiKeyItem {
  keyId: string
  apiKey?: string | null
  orgId?: string
  keyName?: string | null
  keyCreatedDate?: string | null
  keyExpiredDate?: string | null
  keyDescription?: string | null
  keyStatus?: string | null
  rolesList?: string | null
  roles?: unknown[]
  customRoleId?: string | null
  customRoleName?: string | null
  customRoleDesc?: string | null
}

export interface GetApiKeysPayload {
  search?: string
  page?: number
  limit?: number
}

export interface AddApiKeyPayload {
  keyName: string
  keyDescription?: string
  customRoleId?: string
  Roles?: string[]
  tags?: string
}

export interface UpdateApiKeyPayload {
  keyName?: string
  keyDescription?: string
  customRoleId?: string
  CustomRoleId?: string
  Roles?: string[]
  tags?: string
}

// ─── Portal Page ─────────────────────────────────────────────────────────────

export interface PortalPageItem {
  portalPageId: string
  orgId?: string | null
  code?: string | null
  authMethod?: string | null
  theme?: string | null
  themeId?: string | null
  themeName?: string | null
  isDefault?: boolean | null
  isEnabled?: boolean | null
  apiKeyId?: string | null
  apiCode?: string | null
  realmId?: string | null
  realmName?: string | null
  realmAuthType?: string | null
  realmAllowAllAuthUsers?: boolean | null
  language?: string | null
  redirectUrlMode?: string | null
  redirectUrlValue?: string | null
  redirectHtmlTemplate?: string | null
  expireMinute?: number | null
  createdDate?: string | null
}

export interface GetPortalPagesPayload {
  Offset?: number
  Limit?: number
  FullTextSearch?: string
  AuthMethod?: string
  Status?: string
}

export interface AddPortalPagePayload {
  Code: string
  AuthMethod?: string
  Theme?: string | null
  ThemeId?: string | null
  RealmId?: string | null
  IsDefault?: boolean
  IsEnabled?: boolean
  Language?: string
  RedirectUrlMode?: string | null
  RedirectUrlValue?: string | null
  RedirectHtmlTemplate?: string | null
  ExpireMinute?: number | null
}

export interface UpdatePortalPagePayload {
  Code: string
  AuthMethod?: string
  Theme?: string | null
  ThemeId?: string | null
  RealmId?: string | null
  Language?: string
  RedirectUrlMode?: string | null
  RedirectUrlValue?: string | null
  RedirectHtmlTemplate?: string | null
  ExpireMinute?: number | null
}

export interface PortalSessionItem {
  portalSessionId: string
  orgId?: string | null
  portalPageCode?: string | null
  authMethod?: string | null
  realmName?: string | null
  macAddress?: string | null
  userName?: string | null
  parametersJson?: string | null
  status?: string | null
  statusDesc?: string | null
  googleClaimsJson?: string | null
  createdDate?: string | null
  loginDate?: string | null
  expiredDate?: string | null
}

export interface GetPortalSessionsPayload {
  Offset?: number
  Limit?: number
  FullTextSearch?: string
  Status?: string
  PortalPageCode?: string
  DateFrom?: string
  DateTo?: string
  OrgIds?: string[]
}

export interface SessionDailyStat {
  date: string
  status?: string | null
  count: number
}

// ─── Portal Realm ────────────────────────────────────────────────────────────

export interface RealmItem {
  realmId: string
  orgId?: string | null
  realmName?: string | null
  authType?: string | null // 'Native' | 'Google'
  description?: string | null
  googleClientId?: string | null
  googleClientSecret?: string | null
  allowAllAuthUsers?: boolean | null
  usernameClaimName?: string | null
  portalPageCount?: number | null
  realmUserCount?: number | null
  blacklistUserCount?: number | null
  createdDate?: string | null
}

export interface GetRealmsPayload {
  Offset?: number
  Limit?: number
  FullTextSearch?: string
  AuthType?: string
}

export interface AddRealmPayload {
  RealmName: string
  AuthType: string
  Description?: string
  GoogleClientId?: string
  GoogleClientSecret?: string
  AllowAllAuthUsers?: boolean
  UsernameClaimName?: string
}

export interface UpdateRealmPayload {
  RealmName: string
  Description?: string
  GoogleClientId?: string
  GoogleClientSecret?: string
  AllowAllAuthUsers?: boolean
  UsernameClaimName?: string
}

export interface BlacklistUserItem {
  blacklistUserId: string
  orgId?: string | null
  realmId?: string | null
  userName?: string | null
  firstName?: string | null
  lastName?: string | null
  email?: string | null
  createdDate?: string | null
}

export interface GetBlacklistUsersPayload {
  Offset?: number
  Limit?: number
  FullTextSearch?: string
}

export interface AddBlacklistUserPayload {
  UserName: string
  FirstName?: string
  LastName?: string
  Email?: string
}

export interface UpdateBlacklistUserPayload {
  FirstName?: string
  LastName?: string
  Email?: string
}

export interface RealmUserItem {
  realmUserId: string
  orgId?: string | null
  realmId?: string | null
  userName?: string | null
  firstName?: string | null
  lastName?: string | null
  email?: string | null
  isEnabled?: boolean | null
  createdDate?: string | null
  lastSeenDate?: string | null
  allowedTimeEnabled?: boolean | null
  allowedTimeFrom?: string | null
  allowedTimeTo?: string | null
  blockedTimeEnabled?: boolean | null
  blockedTimeFrom?: string | null
  blockedTimeTo?: string | null
  loginTimeZone?: string | null
}

export interface GetRealmUsersPayload {
  Offset?: number
  Limit?: number
  FullTextSearch?: string
}

export interface AddRealmUserPayload {
  UserName: string
  FirstName?: string
  LastName?: string
  Email?: string
  Password?: string
}

export interface UpdateRealmUserPayload {
  FirstName?: string
  LastName?: string
  Email?: string
  AllowedTimeEnabled?: boolean
  AllowedTimeFrom?: string | null
  AllowedTimeTo?: string | null
  BlockedTimeEnabled?: boolean
  BlockedTimeFrom?: string | null
  BlockedTimeTo?: string | null
  LoginTimeZone?: string | null
}

export interface ResetRealmUserPasswordPayload {
  Password: string
}

// ─── Portal Page Theme ───────────────────────────────────────────────────────

export interface PortalPageThemeVariable {
  name?: string | null
  value?: string | null
}

export interface PortalPageThemeItem {
  themeId: string
  orgId?: string | null
  themeName?: string | null
  description?: string | null
  authType?: string | null // 'Native' | 'Google'
  language?: string | null // 'Thai' | 'English'
  variables?: PortalPageThemeVariable[] | null
  htmlTemplate?: string | null
  useCount?: number | null
  createdDate?: string | null
}

export interface GetPortalPageThemesPayload {
  Offset?: number
  Limit?: number
  FullTextSearch?: string
  AuthType?: string
  Language?: string
}

export interface AddPortalPageThemePayload {
  ThemeName: string
  Description?: string
  AuthType: string
  Language: string
  Variables?: PortalPageThemeVariable[]
  HtmlTemplate?: string
}

export interface UpdatePortalPageThemePayload {
  ThemeName: string
  Description?: string
  Language: string
  Variables?: PortalPageThemeVariable[]
  HtmlTemplate?: string
}

export interface OrganizationPolicyData {
  id?: string | null
  orgId?: string | null
  webWhitelistIps?: string | null
  apiWhitelistIps?: string | null
  webBlacklistIps?: string | null
  apiBlacklistIps?: string | null
  createdDate?: string | null
}

export interface OrganizationPolicyPayload {
  WebWhitelistIps?: string
  ApiWhitelistIps?: string
  WebBlacklistIps?: string
  ApiBlacklistIps?: string
}

export interface IpPolicyCheckResult {
  status?: string | null
  description?: string | null
  isBlacklisted?: boolean
  clientIp?: string | null
  whitelistIps?: string | null
  blacklistIps?: string | null
}

// x012 : Tenant Registration — reuses onix-api's generic ServiceRequest table/flow,
// just without any bank account / merchant fields (not applicable to PleaseAccess)
export interface ServiceRequestItem {
  id?: string | null
  orgId?: string | null
  serviceType?: string | null
  status?: string | null
  otp?: string | null
  expiredDate?: string | null
  lang?: string | null
  adminDomain?: string | null
  email?: string | null
  firstName?: string | null
  lastName?: string | null
  phone?: string | null
  shopCode?: string | null
  username?: string | null
  rejectReason?: string | null
  createdDate?: string | null
  updatedDate?: string | null
  approvedDate?: string | null
}

export interface ServiceRequestResult {
  status?: string | null
  description?: string | null
  serviceRequest?: ServiceRequestItem | null
  registrationLink?: string | null
}

export interface ServiceRequestJobParameter {
  name?: string | null
  value?: string | null
}

export interface ServiceRequestJob {
  id?: string | null
  orgId?: string | null
  status?: string | null
  jobMessage?: string | null
  name?: string | null
  tags?: string | null
  description?: string | null
  type?: string | null
  succeedCount?: number | null
  failedCount?: number | null
  createdDate?: string | null
  parameters?: ServiceRequestJobParameter[] | null
}
