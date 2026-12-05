<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'

import SweetAlert from 'sweetalert2'

import BaseBadge from '@/core/components/atoms/BaseBadge.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import BaseSearchSelect from '@/core/components/atoms/BaseSearchSelect.vue'
import FormModal from '@/core/components/molecules/display/FormModal.vue'
import LabeledCheckbox from '@/core/components/molecules/form/LabeledCheckbox.vue'
import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'
import PasswordInput from '@/core/components/molecules/form/PasswordInput.vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import TableToolbar from '@/core/components/molecules/table/TableToolbar.vue'
import DataTable from '@/core/components/organisms/DataTable.vue'

import { useToast } from '@/core/composables/useToast'
import type { SelectOption } from '@/core/types/api_common'
import type { TableHeader } from '@/core/types/type_common'
import { getApiErrorMessage, getApiFieldErrors } from '@/core/utils/apiError'
import { generatePassword } from '@/core/utils/password'

import { useAuthStore } from '@/modules/auth/stores/AuthStore'
import { PERMISSIONS } from '@/modules/auth/types/permissions'
import { useOrganizationStore } from '@/modules/organization/stores/OrganizationStore'
import { fetchOrganization } from '@/modules/organization/types/api'
import { fetchRoles, type Role } from '@/modules/role/types/api'
import {
  fetchAssignUserOrganization,
  fetchChangeUserRole,
  fetchCreateUser,
  fetchDeleteUserAccount,
  fetchRemoveUserFromOrganization,
  fetchUpdateUserProfile,
  fetchUsers,
  type User,
  type UserProfileUpdateRequest,
} from '@/modules/user/types/api'

interface Props {
  /** Route /organizations/:id/members : the members of this organization (superadmin only) */
  id?: string
}

const props = withDefaults(defineProps<Props>(), {
  id: undefined,
})

const { addToast } = useToast()

/** heightAuto: false keeps the scroll position of .dashboard-content when a popup opens */
const Swal = SweetAlert.mixin({ heightAuto: false })

const rowActionIconSize = { width: 17, height: 20 }

const authStore = useAuthStore()
const canCreateUser = computed(() => authStore.hasPermission(PERMISSIONS.userCreate))
const canEditUser = computed(() => authStore.hasPermission(PERMISSIONS.userEdit))
const canDeleteUser = computed(() => authStore.hasPermission(PERMISSIONS.userDelete))

/**
 * Which users are listed :
 * - /organizations/:id/members : the members of that organization
 * - /users : the members of the active organization,
 *   or every account for a superadmin viewing all organizations
 */
const isAllAccounts = computed(() => {
  return !props.id && authStore.isSuperadmin && !authStore.session?.organization
})

/** Organization of the membership requests, empty = the active organization */
const scopeOrganizationUid = computed(() => props.id || '')

const organizationName = ref('')

const pageTitle = computed(() => {
  if (props.id) {
    return organizationName.value ? `${organizationName.value} Members` : 'Organization Members'
  }
  return 'Users'
})

const pageDescription = computed(() => {
  if (isAllAccounts.value) {
    return 'Every account of every organization'
  }
  return 'Manage the members of the organization and their roles'
})

const loadOrganizationName = async () => {
  if (!props.id) {
    return
  }
  try {
    const organization = await fetchOrganization(props.id)
    organizationName.value = organization.name
  } catch (error) {
    console.error('Failed to fetch organization:', error)
  }
}

/** Roles of the listed organization, for the role dropdowns */
const roles = ref<Role[]>([])

const loadRoles = async () => {
  if (isAllAccounts.value) {
    return
  }
  try {
    roles.value = await fetchRoles(scopeOrganizationUid.value)
  } catch (error) {
    console.error('Failed to fetch roles:', error)
  }
}

/**
 * Same rule as the API : a role can only be handed out (or taken away)
 * by someone holding all of its permissions
 */
const canGrantRole = (role: Role | undefined): boolean => {
  if (authStore.isSuperadmin) {
    return true
  }
  if (!role) {
    return false
  }

  const ownPermissions = authStore.session?.permissions || []
  for (const permission of role.permissions) {
    if (permission.onlySuperadminGrant || !ownPermissions.includes(permission.name)) {
      return false
    }
  }
  return true
}

const toRoleOptions = (roleList: Role[]): SelectOption[] => {
  const options: SelectOption[] = []
  for (const role of roleList) {
    if (canGrantRole(role)) {
      options.push({ value: role.uid, label: role.name })
    }
  }
  return options
}

const roleOptions = computed(() => toRoleOptions(roles.value))

/** Your own account, superadmins (for an admin) and more privileged members can't be managed */
const canManageMember = (user: User): boolean => {
  if (isAllAccounts.value) {
    return false
  }
  if (user.uid === authStore.session?.user.uid) {
    return false
  }
  if (authStore.isSuperadmin) {
    return true
  }
  if (user.isSuperadmin || !user.role) {
    return false
  }

  const memberRoleUid = user.role.uid
  return canGrantRole(roles.value.find((role) => role.uid === memberRoleUid))
}

const isOwnAccount = (user: User): boolean => {
  return user.uid === authStore.session?.user.uid
}

/** Table */
const tableHeaders = computed<TableHeader[]>(() => {
  const headers: TableHeader[] = [
    { text: 'Username', key: 'username' },
    { text: 'Full Name', key: 'fullName' },
    { text: 'Email', key: 'email' },
  ]
  if (!isAllAccounts.value) {
    headers.push({ text: 'Role', key: 'role' })
  }
  headers.push({ text: 'Actions', key: 'action' })
  return headers
})

const table = reactive({
  rows: [] as User[],
  search: '',
  currentPage: 1,
  itemsPerPage: 10,
  totalPages: 1,
  totalItems: 0,
  isLoading: false,
})

const loadUsers = async (page = 1) => {
  table.isLoading = true
  try {
    const [users, meta] = await fetchUsers({
      page: page,
      limit: table.itemsPerPage,
      search: table.search,
      organizationUid: scopeOrganizationUid.value,
    })

    table.rows = users
    if (meta) {
      table.currentPage = meta.page
      table.totalPages = meta.totalPages
      table.totalItems = meta.totalResults
    }
  } catch (error) {
    console.error('Failed to fetch users:', error)
  } finally {
    table.isLoading = false
  }
}

let searchTimer: ReturnType<typeof setTimeout> | null = null

watch(
  () => table.search,
  () => {
    if (searchTimer) clearTimeout(searchTimer)
    searchTimer = setTimeout(() => loadUsers(1), 500)
  },
)

/** The same view is reused when going from one organization's members to another */
watch(
  () => props.id,
  () => {
    organizationName.value = ''
    table.search = ''
    loadOrganizationName()
    loadRoles()
    loadUsers()
  },
)

onMounted(() => {
  loadOrganizationName()
  loadRoles()
  loadUsers()
})

const confirmAction = async (text: string, confirmButtonText: string): Promise<boolean> => {
  const result = await Swal.fire({
    title: 'Are you sure?',
    text: text,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: confirmButtonText,
    cancelButtonText: 'Cancel',
    customClass: {
      confirmButton: 'btn btn-primary mx-1',
      cancelButton: 'btn btn-secondary mx-1',
    },
    buttonsStyling: false,
  })
  return result.isConfirmed
}

const showError = (error: unknown, fallback: string) => {
  Swal.fire({
    title: 'Error!',
    text: getApiErrorMessage(error, fallback),
    icon: 'error',
  })
}

/** Create user popup : a new account, added to the organization */
const createModal = reactive({
  isOpen: false,
  username: '',
  email: '',
  fullName: '',
  password: '',
  /** Only asked when listing every account, otherwise the listed organization is used */
  organizationUid: '',
  roleUid: '',
  /** Emails the login details (with the password) to the new user */
  sendEmail: false,
  isSaving: false,
  errorMessage: '',
  fieldErrors: {} as Record<string, string>,
})

/** Organization dropdown, cached in the store (fetched with view = option) */
const organizationStore = useOrganizationStore()
const organizationOptions = computed<SelectOption[]>(() => organizationStore.options)
/** Roles of the organization picked in the create popup */
const createModalRoles = ref<Role[]>([])

const createModalRoleOptions = computed(() => {
  if (isAllAccounts.value) {
    return toRoleOptions(createModalRoles.value)
  }
  return roleOptions.value
})

watch(
  () => createModal.organizationUid,
  async (organizationUid) => {
    createModal.roleUid = ''
    createModalRoles.value = []
    if (!organizationUid) {
      return
    }
    try {
      createModalRoles.value = await fetchRoles(organizationUid)
    } catch (error) {
      console.error('Failed to fetch roles:', error)
    }
  },
)

const openCreateModal = async () => {
  createModal.username = ''
  createModal.email = ''
  createModal.fullName = ''
  createModal.password = ''
  createModal.organizationUid = ''
  createModal.roleUid = ''
  createModal.sendEmail = false
  createModal.errorMessage = ''
  createModal.fieldErrors = {}
  createModal.isOpen = true

  if (isAllAccounts.value) {
    await organizationStore.getOrganizationOptions()
  }
}

/** Fill in a random password and copy it, so it can be handed to the new user */
const handleGeneratePassword = async () => {
  createModal.password = generatePassword()
  createModal.fieldErrors.password = ''

  try {
    await navigator.clipboard.writeText(createModal.password)
    addToast('Password generated and copied to clipboard.', 'success')
  } catch (error) {
    // Clipboard is blocked (e.g. not https), the password is still filled in
    console.error('Failed to copy password:', error)
    addToast('Password generated, use the eye icon to see it.', 'info')
  }
}

const submitCreateModal = async () => {
  const fullName = createModal.fullName.trim()
  const request = {
    username: createModal.username.trim(),
    email: createModal.email.trim(),
    password: createModal.password,
    fullName: fullName === '' ? null : fullName,
    roleUid: createModal.roleUid,
    sendEmail: createModal.sendEmail,
  }

  let organizationUid = scopeOrganizationUid.value
  if (isAllAccounts.value) {
    organizationUid = createModal.organizationUid
  }

  createModal.isSaving = true
  createModal.errorMessage = ''
  createModal.fieldErrors = {}
  try {
    await fetchCreateUser(request, organizationUid)
    addToast('User has been created successfully.', 'success')
    createModal.isOpen = false
    loadUsers(table.currentPage)
  } catch (error) {
    console.error('Failed to create user:', error)
    createModal.fieldErrors = getApiFieldErrors(error)
    createModal.errorMessage = getApiErrorMessage(error, 'Failed to create user, please try again.')
  } finally {
    createModal.isSaving = false
  }
}

/** Add existing user popup (organization members page, superadmin only) */
const assignModal = reactive({
  isOpen: false,
  userUid: '' as string | number | null,
  roleUid: '',
  isSaving: false,
  errorMessage: '',
})

const accountOptions = ref<SelectOption[]>([])

const openAssignModal = async () => {
  assignModal.userUid = ''
  assignModal.roleUid = ''
  assignModal.errorMessage = ''
  assignModal.isOpen = true

  try {
    // limit -1 returns every account
    const [accounts] = await fetchUsers({ page: 1, limit: -1, allAccounts: true })
    const options: SelectOption[] = []
    for (const account of accounts) {
      const name = account.fullName ? `${account.fullName} (${account.username})` : account.username
      options.push({ value: account.uid, label: `${name} · ${account.email}` })
    }
    accountOptions.value = options
  } catch (error) {
    console.error('Failed to fetch accounts:', error)
  }
}

const submitAssignModal = async () => {
  if (!props.id || !assignModal.userUid) {
    assignModal.errorMessage = 'Select a user.'
    return
  }

  assignModal.isSaving = true
  assignModal.errorMessage = ''
  try {
    await fetchAssignUserOrganization(String(assignModal.userUid), props.id, assignModal.roleUid)
    addToast('User has been added to the organization.', 'success')
    assignModal.isOpen = false
    loadUsers(table.currentPage)
  } catch (error) {
    console.error('Failed to add user to organization:', error)
    assignModal.errorMessage = getApiErrorMessage(error, 'Failed to add user, please try again.')
  } finally {
    assignModal.isSaving = false
  }
}

/** Change role popup */
const roleModal = reactive({
  isOpen: false,
  user: null as User | null,
  roleUid: '',
  isSaving: false,
  errorMessage: '',
})

const openRoleModal = (user: User) => {
  roleModal.user = user
  roleModal.roleUid = user.role?.uid || ''
  roleModal.errorMessage = ''
  roleModal.isOpen = true
}

const submitRoleModal = async () => {
  if (!roleModal.user) {
    return
  }

  /** Don't save if role empty */
  if (!roleModal.roleUid) {
    roleModal.errorMessage = 'Please select a role.'
    return
  }

  /** Dont save if role is not change */
  if (roleModal.roleUid === roleModal.user.role?.uid) {
    roleModal.isOpen = false
    return
  }

  roleModal.isSaving = true
  roleModal.errorMessage = ''
  try {
    await fetchChangeUserRole(roleModal.user.uid, roleModal.roleUid, scopeOrganizationUid.value)
    addToast('Role has been changed successfully.', 'success')
    roleModal.isOpen = false
    loadUsers(table.currentPage)
    loadRoles() // member counts changed
  } catch (error) {
    console.error('Failed to change role:', error)
    roleModal.errorMessage = getApiErrorMessage(error, 'Failed to change role, please try again.')
  } finally {
    roleModal.isSaving = false
  }
}

/** Remove from the organization, the account itself stays */
const handleRemove = async (user: User) => {
  const organization =
    organizationName.value || authStore.session?.organization?.name || 'the organization'
  const isConfirmed = await confirmAction(
    `Do you really want to remove "${user.username}" from ${organization}?`,
    'Yes, remove!',
  )
  if (!isConfirmed) {
    return
  }

  try {
    await fetchRemoveUserFromOrganization(user.uid, scopeOrganizationUid.value)
    addToast('User has been removed from the organization.', 'success')
    loadUsers(table.currentPage)
    loadRoles()
  } catch (error) {
    console.error('Failed to remove user:', error)
    showError(error, 'Failed to remove user.')
  }
}

/** Edit account popup (superadmin only) */
const profileModal = reactive({
  isOpen: false,
  uid: '',
  username: '',
  email: '',
  fullName: '',
  /** Empty = keep the current password */
  password: '',
  isSuperadmin: false,
  isOwnAccount: false,
  isSaving: false,
  errorMessage: '',
  fieldErrors: {} as Record<string, string>,
})

const openProfileModal = (user: User) => {
  profileModal.uid = user.uid
  profileModal.username = user.username
  profileModal.email = user.email
  profileModal.fullName = user.fullName || ''
  profileModal.password = ''
  profileModal.isSuperadmin = user.isSuperadmin
  profileModal.isOwnAccount = isOwnAccount(user)
  profileModal.errorMessage = ''
  profileModal.fieldErrors = {}
  profileModal.isOpen = true
}

const submitProfileModal = async () => {
  const fullName = profileModal.fullName.trim()
  const request: UserProfileUpdateRequest = {
    username: profileModal.username.trim(),
    email: profileModal.email.trim(),
    fullName: fullName === '' ? null : fullName,
  }
  if (profileModal.password !== '') {
    request.password = profileModal.password
  }
  // You can't take the superadmin right away from yourself
  if (!profileModal.isOwnAccount) {
    request.isSuperadmin = profileModal.isSuperadmin
  }

  profileModal.isSaving = true
  profileModal.errorMessage = ''
  profileModal.fieldErrors = {}
  try {
    await fetchUpdateUserProfile(profileModal.uid, request)
    addToast('User has been updated successfully.', 'success')
    profileModal.isOpen = false
    loadUsers(table.currentPage)
    if (profileModal.isOwnAccount) {
      authStore.loadSession()
    }
  } catch (error) {
    console.error('Failed to update user:', error)
    profileModal.fieldErrors = getApiFieldErrors(error)
    profileModal.errorMessage = getApiErrorMessage(
      error,
      'Failed to update user, please try again.',
    )
  } finally {
    profileModal.isSaving = false
  }
}

/** Delete the account in every organization (superadmin only) */
const handleDeleteAccount = async (user: User) => {
  const isConfirmed = await confirmAction(
    `Do you really want to delete the account "${user.username}"? It is removed from every organization.`,
    'Yes, delete it!',
  )
  if (!isConfirmed) {
    return
  }

  try {
    await fetchDeleteUserAccount(user.uid)
    addToast('User has been deleted successfully.', 'success')
    loadUsers(table.currentPage)
    loadRoles()
  } catch (error) {
    console.error('Failed to delete user:', error)
    showError(error, 'Failed to delete user.')
  }
}
</script>

<template>
  <div class="dashboard-content">
    <PageHeader :title="pageTitle" :description="pageDescription">
      <template #actions>
        <BaseButton
          v-if="props.id"
          label="Back"
          icon="chevron-left"
          color="muted"
          icon-position="start"
          as-link
          to="/organizations"
        />
        <BaseButton
          v-if="props.id"
          label="Add Existing User"
          icon="user"
          color="outline-primary"
          icon-position="start"
          @click="openAssignModal"
        />
        <BaseButton
          v-if="canCreateUser"
          label="Add User"
          icon="plus"
          color="primary"
          icon-position="start"
          @click="openCreateModal"
        />
      </template>
    </PageHeader>

    <!-- Info Alert : roles and memberships belong to one organization -->
    <div
      v-if="isAllAccounts"
      class="bg-warning/10 border border-warning/40 rounded-md p-4 flex gap-3 mb-4"
    >
      <BaseIcon name="report" class="text-warning mt-0.5" :size="20" />
      <div>
        <h4 class="font-semibold text-gray-800 text-sm mb-1">
          Changing a role or removing a member
        </h4>
        <p class="text-xs text-gray-700">
          This list shows every account of every organization, and a role belongs to one
          organization. To change a user's role or remove them from an organization, open
          <RouterLink to="/organizations" class="font-semibold underline">Organizations</RouterLink>
          and click <span class="font-semibold">Members</span> on that organization.
        </p>
      </div>
    </div>

    <section>
      <TableToolbar
        v-model="table.search"
        search-placeholder="Search username, name or email..."
        :showing-count="table.rows.length"
        :total-count="table.totalItems"
      />
    </section>

    <section>
      <DataTable
        :headers="tableHeaders"
        :data="table.rows"
        show-pagination
        :loading="table.isLoading"
        :current-page="table.currentPage"
        :total-pages="table.totalPages"
        :items-per-page="table.itemsPerPage"
        :total-items="table.totalItems"
        @page-change="loadUsers"
      >
        <template #cell-username="{ row }">
          <div class="flex items-center gap-2">
            <span class="font-medium">{{ row.username }}</span>
            <BaseBadge v-if="row.isSuperadmin" variant="warning" text="Superadmin" />
            <BaseBadge v-if="isOwnAccount(row)" variant="info" text="You" />
          </div>
        </template>

        <template #cell-fullName="{ row }">
          {{ row.fullName || '-' }}
        </template>

        <template #cell-role="{ row }">
          {{ row.role?.name || '-' }}
        </template>

        <template #cell-action="{ row }">
          <div class="flex gap-1 items-center">
            <BaseButton
              v-if="canEditUser && canManageMember(row)"
              color="accent"
              icon="lock"
              :icon-size="rowActionIconSize"
              class-name="rounded-full px-1.5 py-1 h-fit"
              title="Change Role"
              @click="openRoleModal(row)"
            />
            <BaseButton
              v-if="canDeleteUser && canManageMember(row)"
              color="outline-danger"
              icon="minus"
              :icon-size="rowActionIconSize"
              class-name="rounded-full px-1.5 py-1 h-fit"
              title="Remove from Organization"
              @click="handleRemove(row)"
            />
            <BaseButton
              v-if="authStore.isSuperadmin"
              color="outline-warning"
              icon="pencil"
              :icon-size="rowActionIconSize"
              class-name="rounded-full px-1.5 py-1 h-fit"
              title="Edit Account"
              @click="openProfileModal(row)"
            />
            <BaseButton
              v-if="authStore.isSuperadmin && !isOwnAccount(row)"
              color="outline-danger"
              icon="trash"
              :icon-size="rowActionIconSize"
              class-name="rounded-full px-1.5 py-1 h-fit"
              title="Delete Account"
              @click="handleDeleteAccount(row)"
            />
          </div>
        </template>
      </DataTable>
    </section>
  </div>

  <!-- Create User -->
  <FormModal
    v-if="createModal.isOpen"
    title="Create User"
    submit-label="Create"
    submit-icon="plus"
    :is-saving="createModal.isSaving"
    :error-message="createModal.errorMessage"
    @close="createModal.isOpen = false"
    @submit="submitCreateModal"
  >
    <LabeledInput
      v-model="createModal.username"
      label="Username"
      required
      hint="Letters, numbers, dot, dash and underscore"
      :error="createModal.fieldErrors.username"
      wrapper-class="w-full"
      input-class="w-full"
      :input-attributes="{
        id: 'create-username',
        minlength: 3,
        maxlength: 100,
        autocomplete: 'off',
      }"
    />
    <LabeledInput
      v-model="createModal.email"
      label="Email"
      type="email"
      required
      :error="createModal.fieldErrors.email"
      wrapper-class="w-full"
      input-class="w-full"
      :input-attributes="{ id: 'create-email', autocomplete: 'off' }"
    />
    <LabeledInput
      v-model="createModal.fullName"
      label="Full Name"
      :error="createModal.fieldErrors.fullName"
      wrapper-class="w-full"
      input-class="w-full"
      :input-attributes="{ id: 'create-full-name', maxlength: 255 }"
    />
    <div class="flex flex-col gap-2 w-full">
      <div class="flex items-center justify-between">
        <label for="create-password" class="text-sm font-medium text-gray-700">Password *</label>
        <BaseButton
          label="Generate"
          icon="scan"
          color="outline-primary"
          size="sm"
          icon-position="start"
          class-name="gap-1"
          :icon-size="{ width: 16, height: 16 }"
          @click="handleGeneratePassword"
        />
      </div>
      <PasswordInput
        v-model="createModal.password"
        :error="createModal.fieldErrors.password"
        :attributes="{
          id: 'create-password',
          placeholder: 'At least 8 characters',
          autocomplete: 'new-password',
          required: true,
          minlength: 8,
          maxlength: 128,
        }"
        wrapper-class="w-full"
        input-class="w-full"
      />
    </div>
    <LabeledSelect
      v-if="isAllAccounts"
      v-model="createModal.organizationUid"
      label="Organization"
      required
      :options="organizationOptions"
      option-default="Select Organization"
      wrapper-class="w-full"
      input-class="w-full"
      :input-attributes="{ id: 'create-organization' }"
    />
    <LabeledSelect
      v-model="createModal.roleUid"
      label="Role"
      required
      :options="createModalRoleOptions"
      option-default="Select Role"
      :error="createModal.fieldErrors.roleUid"
      wrapper-class="w-full"
      input-class="w-full"
      :input-attributes="{ id: 'create-role' }"
    />
    <LabeledCheckbox
      v-model="createModal.sendEmail"
      id="create-send-email"
      label="Send email to new user"
      description="Emails the username, organization, role and password to the new user"
    />
  </FormModal>

  <!-- Add Existing User -->
  <FormModal
    v-if="assignModal.isOpen"
    title="Add Existing User"
    submit-label="Add"
    submit-icon="plus"
    :is-saving="assignModal.isSaving"
    :error-message="assignModal.errorMessage"
    @close="assignModal.isOpen = false"
    @submit="submitAssignModal"
  >
    <div class="flex flex-col gap-2 w-full">
      <span class="text-sm font-medium text-gray-700">User *</span>
      <BaseSearchSelect
        v-model="assignModal.userUid"
        :options="accountOptions"
        placeholder="Search user..."
        size="md"
        class-name="w-full"
      />
      <p class="text-xs text-gray-400">A user that is already a member gets the new role</p>
    </div>
    <LabeledSelect
      v-model="assignModal.roleUid"
      label="Role"
      required
      :options="roleOptions"
      option-default="Select Role"
      wrapper-class="w-full"
      input-class="w-full"
      :input-attributes="{ id: 'assign-role' }"
    />
  </FormModal>

  <!-- Change Role -->
  <FormModal
    v-if="roleModal.isOpen"
    :title="`Change Role of ${roleModal.user?.username}`"
    :is-saving="roleModal.isSaving"
    :error-message="roleModal.errorMessage"
    @close="roleModal.isOpen = false"
    @submit="submitRoleModal"
  >
    <LabeledSelect
      v-model="roleModal.roleUid"
      label="Role"
      required
      :options="roleOptions"
      option-default="Select Role"
      wrapper-class="w-full"
      input-class="w-full"
      :input-attributes="{ id: 'change-role' }"
    />
  </FormModal>

  <!-- Edit Account (superadmin only) -->
  <FormModal
    v-if="profileModal.isOpen"
    title="Edit Account"
    submit-label="Save Changes"
    :is-saving="profileModal.isSaving"
    :error-message="profileModal.errorMessage"
    @close="profileModal.isOpen = false"
    @submit="submitProfileModal"
  >
    <LabeledInput
      v-model="profileModal.username"
      label="Username"
      required
      :error="profileModal.fieldErrors.username"
      wrapper-class="w-full"
      input-class="w-full"
      :input-attributes="{ id: 'profile-username', minlength: 3, maxlength: 100 }"
    />
    <LabeledInput
      v-model="profileModal.email"
      label="Email"
      type="email"
      required
      :error="profileModal.fieldErrors.email"
      wrapper-class="w-full"
      input-class="w-full"
      :input-attributes="{ id: 'profile-email' }"
    />
    <LabeledInput
      v-model="profileModal.fullName"
      label="Full Name"
      :error="profileModal.fieldErrors.fullName"
      wrapper-class="w-full"
      input-class="w-full"
      :input-attributes="{ id: 'profile-full-name', maxlength: 255 }"
    />
    <div class="flex flex-col gap-2 w-full">
      <label for="profile-password" class="text-sm font-medium text-gray-700">New Password</label>
      <PasswordInput
        v-model="profileModal.password"
        :error="profileModal.fieldErrors.password"
        :attributes="{
          id: 'profile-password',
          placeholder: 'Leave empty to keep the current password',
          autocomplete: 'new-password',
          minlength: 8,
          maxlength: 128,
        }"
        wrapper-class="w-full"
        input-class="w-full"
      />
      <p class="text-xs text-gray-400">A new password logs the user out on every device</p>
    </div>
    <LabeledCheckbox
      v-model="profileModal.isSuperadmin"
      id="profile-is-superadmin"
      label="Superadmin"
      description="Full access to every organization"
      :disabled="profileModal.isOwnAccount"
    />
  </FormModal>
</template>
