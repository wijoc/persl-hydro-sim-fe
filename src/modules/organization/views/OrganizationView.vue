<script setup lang="ts">
import { onMounted, reactive, watch } from 'vue'

import SweetAlert from 'sweetalert2'

import BaseButton from '@/core/components/atoms/BaseButton.vue'
import FormModal from '@/core/components/molecules/display/FormModal.vue'
import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import TableToolbar from '@/core/components/molecules/table/TableToolbar.vue'
import DataTable from '@/core/components/organisms/DataTable.vue'

import { useToast } from '@/core/composables/useToast'
import type { TableHeader } from '@/core/types/type_common'
import { getApiErrorMessage, getApiFieldErrors } from '@/core/utils/apiError'

import { useOrganizationStore } from '@/modules/organization/stores/OrganizationStore'
import {
  fetchCreateOrganization,
  fetchDeleteOrganization,
  fetchOrganizations,
  fetchUpdateOrganization,
  type Organization,
} from '@/modules/organization/types/api'

const { addToast } = useToast()

/** The cached dropdown options must be refreshed after a change */
const organizationStore = useOrganizationStore()

const Swal = SweetAlert.mixin({ heightAuto: false })

const rowActionIconSize = { width: 17, height: 20 }

const tableHeaders: TableHeader[] = [
  { text: 'Name', key: 'name' },
  { text: 'Actions', key: 'action' },
]

const table = reactive({
  rows: [] as Organization[],
  search: '',
  currentPage: 1,
  itemsPerPage: 10,
  totalPages: 1,
  totalItems: 0,
  isLoading: false,
})

const loadOrganizations = async (page = 1) => {
  table.isLoading = true
  try {
    const [organizations, meta] = await fetchOrganizations({
      page: page,
      limit: table.itemsPerPage,
      search: table.search,
    })

    table.rows = organizations
    if (meta) {
      table.currentPage = meta.page
      table.totalPages = meta.totalPages
      table.totalItems = meta.totalResults
    }
  } catch (error) {
    console.error('Failed to fetch organizations:', error)
  } finally {
    table.isLoading = false
  }
}

let searchTimer: ReturnType<typeof setTimeout> | null = null

watch(
  () => table.search,
  () => {
    if (searchTimer) clearTimeout(searchTimer)
    searchTimer = setTimeout(() => loadOrganizations(1), 500)
  },
)

onMounted(() => {
  loadOrganizations()
})

/** Create / Edit popup */
const formModal = reactive({
  isOpen: false,
  mode: 'create' as 'create' | 'edit',
  uid: '',
  name: '',
  isSaving: false,
  errorMessage: '',
  fieldErrors: {} as Record<string, string>,
})

const openCreateModal = () => {
  formModal.mode = 'create'
  formModal.uid = ''
  formModal.name = ''
  formModal.errorMessage = ''
  formModal.fieldErrors = {}
  formModal.isOpen = true
}

const openEditModal = (row: Organization) => {
  formModal.mode = 'edit'
  formModal.uid = row.uid
  formModal.name = row.name
  formModal.errorMessage = ''
  formModal.fieldErrors = {}
  formModal.isOpen = true
}

const closeFormModal = () => {
  formModal.isOpen = false
}

const submitFormModal = async () => {
  const request = { name: formModal.name.trim() }

  formModal.isSaving = true
  formModal.errorMessage = ''
  formModal.fieldErrors = {}
  try {
    if (formModal.mode === 'create') {
      await fetchCreateOrganization(request)
      addToast('Organization has been created successfully.', 'success')
    } else {
      await fetchUpdateOrganization(formModal.uid, request)
      addToast('Organization has been updated successfully.', 'success')
    }

    closeFormModal()
    organizationStore.invalidateCache()
    loadOrganizations(table.currentPage)
  } catch (error) {
    console.error('Failed to save organization:', error)
    formModal.fieldErrors = getApiFieldErrors(error)
    formModal.errorMessage = getApiErrorMessage(error, 'Failed to save, please try again.')
  } finally {
    formModal.isSaving = false
  }
}

const handleDelete = async (row: Organization) => {
  const result = await Swal.fire({
    title: 'Are you sure?',
    text: `Do you really want to delete organization "${row.name}"? Its members lose access to it.`,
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
    await fetchDeleteOrganization(row.uid)
    addToast('Organization has been deleted successfully.', 'success')
    organizationStore.invalidateCache()
    loadOrganizations(table.currentPage)
  } catch (error) {
    console.error('Failed to delete organization:', error)
    Swal.fire({
      title: 'Error!',
      text: getApiErrorMessage(error, 'Failed to delete organization.'),
      icon: 'error',
    })
  }
}
</script>

<template>
  <div class="dashboard-content">
    <PageHeader title="Organizations" description="Manage organizations and their members">
      <template #actions>
        <BaseButton
          label="Add Organization"
          icon="plus"
          color="primary"
          icon-position="start"
          @click="openCreateModal"
        />
      </template>
    </PageHeader>

    <section>
      <TableToolbar
        v-model="table.search"
        search-placeholder="Search Organization..."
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
        @page-change="loadOrganizations"
      >
        <template #cell-action="{ row }">
          <div class="flex gap-1 items-center">
            <BaseButton
              color="accent"
              icon="user"
              :icon-size="rowActionIconSize"
              class-name="rounded-full px-1.5 py-1 h-fit"
              title="Members"
              as-link
              :to="`/organizations/${row.uid}/members`"
            />
            <BaseButton
              color="outline-warning"
              icon="pencil"
              :icon-size="rowActionIconSize"
              class-name="rounded-full px-1.5 py-1 h-fit"
              title="Edit"
              @click="openEditModal(row)"
            />
            <BaseButton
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
    :title="formModal.mode === 'create' ? 'Create Organization' : 'Edit Organization'"
    :submit-label="formModal.mode === 'create' ? 'Create' : 'Save Changes'"
    :submit-icon="formModal.mode === 'create' ? 'plus' : 'save'"
    :is-saving="formModal.isSaving"
    :error-message="formModal.errorMessage"
    @close="closeFormModal"
    @submit="submitFormModal"
  >
    <LabeledInput
      v-model="formModal.name"
      label="Name"
      required
      :error="formModal.fieldErrors.name"
      wrapper-class="w-full"
      input-class="w-full"
      :input-attributes="{
        id: 'organization-name',
        placeholder: 'e.g. Water Resources Agency',
        maxlength: 100,
      }"
    />
  </FormModal>
</template>
