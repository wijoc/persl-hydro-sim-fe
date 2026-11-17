/** Keys used in localStorage */
const ACCESS_TOKEN_KEY = 'accessToken'
const REFRESH_TOKEN_KEY = 'refreshToken'
/** Set once the user picked an organization after logging in */
const ORGANIZATION_SELECTED_KEY = 'organizationSelected'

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

export const clearTokens = () => {
  localStorage.removeItem(ACCESS_TOKEN_KEY)
  localStorage.removeItem(REFRESH_TOKEN_KEY)
  localStorage.removeItem(ORGANIZATION_SELECTED_KEY)
}
