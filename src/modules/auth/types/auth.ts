export interface RoleSummary {
  uid: string
  name: string
}

export interface SessionUser {
  uid: string
  username: string
  email: string
  fullName: string | null
  pictureId: string | null
  isSuperadmin: boolean

  /** "superadmin" for a superadmin, otherwise the role in the active organization */
  role: RoleSummary | null
}

export interface OrganizationMembership {
  uid: string
  name: string
  role: RoleSummary | null
}

/** Who is logged in, in which organization, and what they may do */
export interface AuthSession {
  user: SessionUser

  /** null : no organization selected, or a superadmin viewing all organizations */
  organization: OrganizationMembership | null
  permissions: string[]

  /** Organizations the user can switch to */
  organizations: OrganizationMembership[]
}

export interface TokenResponse extends AuthSession {
  accessToken: string
  tokenType: string
  expiresIn: number
  refreshToken: string
  refreshExpiresIn: number
}

export interface LoginFormData {
  login: string
  password: string
}

export interface ForgotPasswordFormData {
  email: string
}

export interface ResetPasswordFormData {
  newPassword: string
  newPasswordConfirmation: string
}
