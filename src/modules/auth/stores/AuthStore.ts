import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import {
  clearTokens,
  getAccessToken,
  getOrganizationBeforeCreate,
  getRefreshToken,
  isOrganizationSelected,
  saveOrganizationBeforeCreate,
  saveOrganizationSelected,
  saveTokens,
} from '@/api/tokenStorage'

import {
  fetchLogin,
  fetchLogout,
  fetchSession,
  fetchSwitchOrganization,
  fetchUpdateProfile,
  fetchUpdatePicture,
  fetchDeletePicture,
} from '@/modules/auth/types/api'
import type { UpdateProfileRequest } from '@/modules/auth/types/api'
import type { AuthSession, LoginFormData, TokenResponse } from '@/modules/auth/types/auth'
import type { Permission } from '@/modules/auth/types/permissions'
import { useBasinStore } from '@/modules/basin/stores/BasinStore'
import { useProjectStore } from '@/modules/project/stores/ProjectStore'

export const useAuthStore = defineStore('auth', () => {
  const session = ref<AuthSession | null>(null)

  /** Stored in localStorage */
  const hasSelectedOrganization = ref(isOrganizationSelected())

  const setOrganizationSelected = (isSelected: boolean) => {
    hasSelectedOrganization.value = isSelected
    saveOrganizationSelected(isSelected)
  }

  const isLoggedIn = computed(() => session.value !== null)

  const isSuperadmin = computed(() => session.value?.user.isSuperadmin === true)

  /** Flag if user already select organization
   * For superadmin -> set true
   */
  const hasOrganization = computed(() => {
    if (!session.value) {
      return false
    }

    if (!hasSelectedOrganization.value) {
      return false
    }

    return session.value.organization !== null || isSuperadmin.value
  })

  /** flag if user has > 1 organization */
  const canChooseOrganization = computed(() => {
    if (!session.value) {
      return false
    }

    return isSuperadmin.value || session.value.organizations.length > 1
  })

  /** A superadmin holds every permission */
  const hasPermission = (permission: Permission): boolean => {
    if (!session.value) {
      return false
    }

    if (isSuperadmin.value) {
      return true
    }

    return session.value.permissions.includes(permission)
  }

  /**
   * Basins and projects belong to one organization, so their cached data
   * must not be shown to the next user or after switching organization.
   * Soil types and land usages are shared by all organizations, so they stay cached
   */
  const clearOrganizationData = () => {
    useBasinStore().reset()
    useProjectStore().reset()
  }

  const saveTokenResponse = (response: TokenResponse) => {
    clearOrganizationData()
    saveTokens(response.accessToken, response.refreshToken)
    session.value = {
      user: response.user,
      organization: response.organization,
      permissions: response.permissions,
      organizations: response.organizations,
    }
  }

  /**
   * The user lost access to the active organization (4019).
   * Keeps the refreshed session, but for user to select organization.
   */
  const handleOrganizationRevoked = (response: TokenResponse) => {
    saveTokenResponse(response)
    setOrganizationSelected(false)
  }

  const login = async (form: LoginFormData) => {
    const response = await fetchLogin(form)
    saveTokenResponse(response)

    const isOnlyChoice = !canChooseOrganization.value && response.organization !== null
    setOrganizationSelected(isOnlyChoice)
  }

  /** Restores the session after a page reload
   * Does nothing without a stored token */
  const loadSession = async () => {
    if (!getAccessToken()) return

    try {
      session.value = await fetchSession()
    } catch (error) {
      console.error('Failed to load session:', error)

      if (session.value) return

      clearSession()
    }
  }

  const switchOrganization = async (organizationUid: string | null) => {
    const response = await fetchSwitchOrganization(organizationUid)
    saveTokenResponse(response)
    setOrganizationSelected(true)
  }

  /**
   * A superadmin picks the organization on every create page (new data needs an active organization),
   * and goes back to the organization they were in when leaving the page (see the router).
   * null : no create page switched, '' : they were in All Organizations
   */
  const organizationBeforeCreate = ref<string | null>(getOrganizationBeforeCreate())

  const setOrganizationBeforeCreate = (organizationUid: string | null) => {
    organizationBeforeCreate.value = organizationUid
    saveOrganizationBeforeCreate(organizationUid)
  }

  const selectOrganizationForCreate = async (organizationUid: string) => {
    let previousOrganizationUid = organizationBeforeCreate.value
    if (previousOrganizationUid === null) {
      previousOrganizationUid = session.value?.organization?.uid || ''
    }

    await switchOrganization(organizationUid)
    setOrganizationBeforeCreate(previousOrganizationUid)
  }

  const restoreOrganizationAfterCreate = async () => {
    const previousOrganizationUid = organizationBeforeCreate.value
    if (previousOrganizationUid === null) return

    await switchOrganization(previousOrganizationUid || null)
    setOrganizationBeforeCreate(null)
  }

  const updateProfile = async (request: UpdateProfileRequest) => {
    session.value = await fetchUpdateProfile(request)
  }

  const updatePicture = async (picture: File) => {
    session.value = await fetchUpdatePicture(picture)
  }

  const removePicture = async () => {
    session.value = await fetchDeletePicture()
  }

  const clearSession = () => {
    clearOrganizationData()
    clearTokens()
    session.value = null
    hasSelectedOrganization.value = false
    organizationBeforeCreate.value = null
  }

  const logout = async () => {
    const refreshToken = getRefreshToken()
    try {
      await restoreOrganizationAfterCreate()

      if (refreshToken) {
        await fetchLogout(refreshToken)
      }
    } catch (error) {
      // The local session is cleared anyway
      console.error('Failed to log out on the server:', error)
    } finally {
      clearSession()
    }
  }

  return {
    session,
    isLoggedIn,
    isSuperadmin,
    hasOrganization,
    canChooseOrganization,
    hasPermission,
    login,
    loadSession,
    switchOrganization,
    organizationBeforeCreate,
    selectOrganizationForCreate,
    restoreOrganizationAfterCreate,
    updateProfile,
    updatePicture,
    removePicture,
    handleOrganizationRevoked,
    clearSession,
    logout,
  }
})
