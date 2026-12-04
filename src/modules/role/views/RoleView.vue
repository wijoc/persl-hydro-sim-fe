<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'

import SweetAlert from 'sweetalert2'

import BaseBadge from '@/core/components/atoms/BaseBadge.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import FormModal from '@/core/components/molecules/display/FormModal.vue'
import LabeledCheckbox from '@/core/components/molecules/form/LabeledCheckbox.vue'
import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'
import LabeledTextarea from '@/core/components/molecules/form/LabeledTextarea.vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import DataTable from '@/core/components/organisms/DataTable.vue'

import { useToast } from '@/core/composables/useToast'
import type { SelectOption } from '@/core/types/api_common'
import type { TableHeader } from '@/core/types/type_common'
import { getApiErrorMessage, getApiFieldErrors } from '@/core/utils/apiError'

import { useAuthStore } from '@/modules/auth/stores/AuthStore'
import { PERMISSIONS } from '@/modules/auth/types/permissions'
import { useOrganizationStore } from '@/modules/organization/stores/OrganizationStore'
import {
  fetchCreateRole,
  fetchDeleteRole,
  fetchPermissions,
  fetchRoles,
  fetchUpdateRole,
  type PermissionItem,
  type Role,
} from '@/modules/role/types/api'

const { addToast } = useToast()

const Swal = SweetAlert.mixin({ heightAuto: false })

const rowActionIconSize = { width: 17, height: 20 }

const authStore = useAuthStore()
const canCreateRole = computed(() => authStore.hasPermission(PERMISSIONS.roleCreate))
const canEditRole = computed(() => authStore.hasPermission(PERMISSIONS.roleEdit))
const canDeleteRole = computed(() => authStore.hasPermission(PERMISSIONS.roleDelete))

/**
 * Roles belong to organization.
 * - superadmin choose organization
 * - admin always sees the active organization
 */
const organizationStore = useOrganizationStore()
const organizationOptions = computed<SelectOption[]>(() => organizationStore.options)
const organizationUid = ref(authStore.session?.organization?.uid || '')

/** Ready to load roles : a superadmin must pick an organization first */
const hasOrganization = computed(() => {
  if (!authStore.isSuperadmin) {
    return true
  }
  return organizationUid.value !== ''
})

const tableHeaders: TableHeader[] = [
  { text: 'Name', key: 'name' },
  { text: 'Description', key: 'description' },
  { text: 'Permissions', key: 'permissions' },
  { text: 'Members', key: 'memberCount' },
  { text: 'Actions', key: 'action' },
]

const roles = ref<Role[]>([])
const isLoading = ref(false)

const loadRoles = async () => {
  if (!hasOrganization.value) {
    roles.value = []
    return
  }

  isLoading.value = true
  try {
    roles.value = await fetchRoles(organizationUid.value)
  } catch (error) {
    console.error('Failed to fetch roles:', error)
    roles.value = []
  } finally {
    isLoading.value = false
  }
}

watch(organizationUid, () => {
  loadRoles()
})

/** permission  grouped by the part before the dot : "basin.read" -> "Basin" */
const permissions = ref<PermissionItem[]>([])

interface PermissionGroup {
  label: string
  permissions: PermissionItem[]
}

const toGroupLabel = (name: string): string => {
  const prefix = name.split('.')[0] || name
  const words = prefix.split('_')
  const capitalized: string[] = []
  for (const word of words) {
    capitalized.push(word.charAt(0).toUpperCase() + word.slice(1))
  }
  return capitalized.join(' ')
}

const permissionGroups = computed<PermissionGroup[]>(() => {
  const groups: PermissionGroup[] = []
  for (const permission of permissions.value) {
    const label = toGroupLabel(permission.name)
    let group = groups.find((item) => item.label === label)
    if (!group) {
      group = { label: label, permissions: [] }
      groups.push(group)
    }
    group.permissions.push(permission)
  }
  return groups
})

const loadPermissions = async () => {
  try {
    permissions.value = await fetchPermissions()
  } catch (error) {
    console.error('Failed to fetch permissions:', error)
  }
}

const canGrant = (permission: PermissionItem): boolean => {
  if (authStore.isSuperadmin) {
    return true
  }
  if (permission.onlySuperadminGrant) {
    return false
  }
  return authStore.session?.permissions.includes(permission.name) === true
}

const canDelete = (role: Role): boolean => {
  if (!canDeleteRole.value) {
    return false
  }

  /** No one should allowed to delete roles create by system (admin & user)
   * not even superadmin
   */
  if (role.isSystem) {
    return false
  }

  return authStore.isSuperadmin
}

onMounted(() => {
  if (authStore.isSuperadmin) {
    organizationStore.getOrganizationOptions()
  }
  loadPermissions()
  loadRoles()
})

/** Create / Edit popup */
const formModal = reactive({
  isOpen: false,
  mode: 'create' as 'create' | 'edit',
  uid: '',
  isSystem: false,
  name: '',
  description: '',
  permissionUids: [] as string[],
  isSaving: false,
  errorMessage: '',
  fieldErrors: {} as Record<string, string>,
})

const resetFormModal = () => {
  formModal.errorMessage = ''
  formModal.fieldErrors = {}
  formModal.isOpen = true
}

const openCreateModal = () => {
  formModal.mode = 'create'
  formModal.uid = ''
  formModal.isSystem = false
  formModal.name = ''
  formModal.description = ''
  formModal.permissionUids = []
  resetFormModal()
}

const openEditModal = (role: Role) => {
  formModal.mode = 'edit'
  formModal.uid = role.uid
  formModal.isSystem = role.isSystem
  formModal.name = role.name
  formModal.description = role.description || ''
  formModal.permissionUids = role.permissions.map((permission) => permission.uid)
  resetFormModal()
}

const closeFormModal = () => {
  formModal.isOpen = false
}

const isPermissionChecked = (permission: PermissionItem): boolean => {
  return formModal.permissionUids.includes(permission.uid)
}

const togglePermission = (permission: PermissionItem, isChecked: boolean) => {
  if (isChecked) {
    formModal.permissionUids.push(permission.uid)
  } else {
    formModal.permissionUids = formModal.permissionUids.filter((uid) => uid !== permission.uid)
  }
}

const submitFormModal = async () => {
  const description = formModal.description.trim()
  const request = {
    name: formModal.name.trim(),
    description: description === '' ? null : description,
    permissionUids: formModal.permissionUids,
  }

  formModal.isSaving = true
  formModal.errorMessage = ''
  formModal.fieldErrors = {}
  try {
    if (formModal.mode === 'create') {
      await fetchCreateRole(request, organizationUid.value)
      addToast('Role has been created successfully.', 'success')
    } else {
      await fetchUpdateRole(formModal.uid, request, organizationUid.value)
      addToast('Role has been updated successfully.', 'success')
    }

    closeFormModal()
    loadRoles()

    /** Edit logged in user role */
    if (formModal.uid !== '' && formModal.uid === authStore.session?.organization?.role?.uid) {
      authStore.loadSession()
    }
  } catch (error) {
    console.error('Failed to save role:', error)
    formModal.fieldErrors = getApiFieldErrors(error)
    formModal.errorMessage = getApiErrorMessage(error, 'Failed to save, please try again.')
  } finally {
    formModal.isSaving = false
  }
}

/** Delete (asks for confirmation first) */
const handleDelete = async (role: Role) => {
  const result = await Swal.fire({
    title: 'Are you sure?',
    text: `Do you really want to delete role "${role.name}"?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes, delete it!',
    cancelButtonText: 'Cancel',
    customClass: {
      confirmButton: 'btn btn-primary mx-1',
      cancelButton: 'btn btn-secondary mx-1',
    },
    buttonsStyling: false,
  })

  if (!result.isConfirmed) {
    return
  }

  try {
    await fetchDeleteRole(role.uid, organizationUid.value)
    addToast('Role has been deleted successfully.', 'success')
    loadRoles()
  } catch (error) {
    console.error('Failed to delete role:', error)
    Swal.fire({
      title: 'Error!',
      text: getApiErrorMessage(error, 'Failed to delete role.'),
      icon: 'error',
    })
  }
}
</script>

<template>
  <div class="dashboard-content">
    <PageHeader title="Roles" description="Manage roles and the permissions they give">
      <template #actions>
        <LabeledSelect
          v-if="authStore.isSuperadmin"
          v-model="organizationUid"
          label="Organization"
          label-layout="inline"
          :options="organizationOptions"
          option-default="Select Organization"
        />
        <BaseButton
          v-if="canCreateRole && hasOrganization"
          label="Add Role"
          icon="plus"
          color="primary"
          icon-position="start"
          @click="openCreateModal"
        />
      </template>
    </PageHeader>

    <section v-if="!hasOrganization">
      <p class="text-sm text-gray-500">Select an organization to manage its roles.</p>
    </section>

    <section v-else>
      <DataTable :headers="tableHeaders" :data="roles" :loading="isLoading">
        <template #cell-name="{ row }">
          <div class="flex items-center gap-2">
            <span class="font-medium">{{ row.name }}</span>
            <BaseBadge v-if="row.isSystem" variant="info" text="System" />
          </div>
        </template>

        <template #cell-description="{ row }">
          {{ row.description || '-' }}
        </template>

        <template #cell-permissions="{ row }">
          {{ row.permissions.length }} of {{ permissions.length }}
        </template>

        <template #cell-action="{ row }">
          <div class="flex gap-1 items-center">
            <BaseButton
              v-if="canEditRole"
              color="outline-warning"
              icon="pencil"
              :icon-size="rowActionIconSize"
              class-name="rounded-full px-1.5 py-1 h-fit"
              title="Edit"
              @click="openEditModal(row)"
            />
            <BaseButton
              v-if="canDelete(row)"
              color="outline-danger"
              icon="trash"
              :icon-size="rowActionIconSize"
              class-name="rounded-full px-1.5 py-1 h-fit"
              title="Delete"
              @click="handleDelete(row)"
            />
          </div>
        </template>
      </DataTable>
    </section>
  </div>

  <FormModal
    v-if="formModal.isOpen"
    :title="formModal.mode === 'create' ? 'Create Role' : 'Edit Role'"
    :submit-label="formModal.mode === 'create' ? 'Create' : 'Save Changes'"
    :submit-icon="formModal.mode === 'create' ? 'plus' : 'save'"
    :is-saving="formModal.isSaving"
    :error-message="formModal.errorMessage"
    width-class="max-w-2xl"
    @close="closeFormModal"
    @submit="submitFormModal"
  >
    <LabeledInput
      v-model="formModal.name"
      label="Name"
      required
      :hint="formModal.isSystem ? 'A system role cannot be renamed' : ''"
      :error="formModal.fieldErrors.name"
      wrapper-class="w-full"
      input-class="w-full"
      :input-attributes="{
        id: 'role-name',
        placeholder: 'e.g. Analyst',
        maxlength: 50,
        readonly: formModal.isSystem,
      }"
    />
    <LabeledTextarea
      v-model="formModal.description"
      label="Description"
      :error="formModal.fieldErrors.description"
      wrapper-class="w-full"
      input-class="w-full"
      :input-attributes="{ id: 'role-description', maxlength: 1000 }"
    />

    <div class="flex flex-col gap-3">
      <p class="text-sm font-medium text-gray-700">Permissions</p>
      <p v-if="formModal.fieldErrors.permissionUids" class="text-xs text-destructive">
        {{ formModal.fieldErrors.permissionUids }}
      </p>
      <div
        v-for="group in permissionGroups"
        :key="group.label"
        class="border border-gray-200 rounded-md p-3"
      >
        <p class="text-xs font-semibold text-gray-500 uppercase mb-2">{{ group.label }}</p>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
          <LabeledCheckbox
            v-for="permission in group.permissions"
            :key="permission.uid"
            :id="`permission-${permission.uid}`"
            :model-value="isPermissionChecked(permission)"
            :label="permission.name"
            :description="permission.description || ''"
            :disabled="!canGrant(permission)"
            @update:model-value="togglePermission(permission, $event)"
          />
        </div>
      </div>
    </div>
  </FormModal>
</template>
