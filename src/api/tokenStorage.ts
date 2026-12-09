/** Keys used in localStorage */
const ACCESS_TOKEN_KEY = 'accessToken'
const REFRESH_TOKEN_KEY = 'refreshToken'
/** Set once the user picked an organization after logging in */
const ORGANIZATION_SELECTED_KEY = 'organizationSelected'
/** Superadmin on a create page : the organization to go back to when leaving it */
const ORGANIZATION_BEFORE_CREATE_KEY = 'organizationBeforeCreate'

export const getAccessToken = (): string | null => {
  return localStorage.getItem(ACCESS_TOKEN_KEY)
}

export const getRefreshToken = (): string | null => {
  return localStorage.getItem(REFRESH_TOKEN_KEY)
}

export const saveTokens = (accessToken: string, refreshToken: string) => {
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken)
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
}

export const isOrganizationSelected = (): boolean => {
  return localStorage.getItem(ORGANIZATION_SELECTED_KEY) === 'true'
}

export const saveOrganizationSelected = (isSelected: boolean) => {
  if (isSelected) {
    localStorage.setItem(ORGANIZATION_SELECTED_KEY, 'true')
  } else {
    localStorage.removeItem(ORGANIZATION_SELECTED_KEY)
  }
}

/** null : nothing to go back to, '' : All Organizations, otherwise the organization uid */
export const getOrganizationBeforeCreate = (): string | null => {
  return localStorage.getItem(ORGANIZATION_BEFORE_CREATE_KEY)
}

export const saveOrganizationBeforeCreate = (organizationUid: string | null) => {
  if (organizationUid === null) {
    localStorage.removeItem(ORGANIZATION_BEFORE_CREATE_KEY)
  } else {
    localStorage.setItem(ORGANIZATION_BEFORE_CREATE_KEY, organizationUid)
  }
}

export const clearTokens = () => {
  localStorage.removeItem(ACCESS_TOKEN_KEY)
  localStorage.removeItem(REFRESH_TOKEN_KEY)
  localStorage.removeItem(ORGANIZATION_SELECTED_KEY)
  localStorage.removeItem(ORGANIZATION_BEFORE_CREATE_KEY)
}
