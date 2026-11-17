<script setup lang="ts">
import type { ButtonGroupItem, SummaryWidgetCardItem } from '@/core/types/type_common'
import { ref, computed, onMounted, watch } from 'vue'
import { isAxiosError } from 'axios'
import Swal from 'sweetalert2'

import BaseButton from '@/core/components/atoms/BaseButton.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'

import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import SummaryWidgetCard from '@/core/components/molecules/display/SummaryWidgetCard.vue'
import TableToolbar from '@/core/components/molecules/table/TableToolbar.vue'
import TableRowActions from '@/core/components/molecules/table/TableRowActions.vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'
import DataTable from '@/core/components/organisms/DataTable.vue'

import {
  PROJECT_STATUS_OPTIONS,
  PROJECT_TABLE_HEADERS,
  getProjectStatusVariant,
  isProjectEditable,
  type TableHeader,
} from '@/modules/project/types/constants'
import {
  fetchDeleteProject,
  fetchProjects,
  fetchProjectSummary,
  type ProjectOverviewRequest,
  type ProjectSummaryResponse,
} from '@/modules/project/types/api'
import type { ProjectStatus, ProjectOverview } from '@/modules/project/types/project'

import type { SelectOption } from '@/core/types/api_common'
import { METHOD_LABELS, type Methods } from '@/core/types/constant'

import { useBasinStore } from '@/modules/basin/stores/BasinStore'

import { useAuthStore } from '@/modules/auth/stores/AuthStore'
import { PERMISSIONS } from '@/modules/auth/types/permissions'

interface props {
  title: string
  description?: string
}

const props = withDefaults(defineProps<props>(), {
  title: 'Project Management',
  description: 'Manage simulation project and configurations',
})

const authStore = useAuthStore()
const canCreateProject = computed(() => authStore.hasPermission(PERMISSIONS.projectCreate))
const canEditProject = computed(() => authStore.hasPermission(PERMISSIONS.projectEdit))
const canDeleteProject = computed(() => authStore.hasPermission(PERMISSIONS.projectDelete))

/** The create button needs the create permission */
const buttonGroup = computed<ButtonGroupItem[]>(() => {
  if (!canCreateProject.value) {
    return []
  }

  return [
    {
      label: 'New Project',
      color: 'primary',
      size: 'md',
      icon: 'plus',
      iconPosition: 'start',
      type: 'button',
      asLink: true,
      to: '/projects/create',
    },
  ]
})

const summary = ref<ProjectSummaryResponse | null>(null)

// Show '-' until the summary has loaded (or if it failed)
const summaryWidgetCardGroup = computed<SummaryWidgetCardItem[]>(() => [
  {
    title: 'Total Project',
    variant: 'accent',
    class: 'w-2/12',
    value: summary.value?.totalProjects ?? '-',
  },
  {
    title: 'Ready to Run',
    variant: 'info',
    class: 'w-2/12',
    value: summary.value?.totalReadyToRun ?? '-',
  },
  {
    title: 'Running Simulation',
    variant: 'accent',
    class: 'w-2/12',
    value: summary.value?.totalRunning ?? '-',
  },
  {
    title: 'Draft',
    variant: 'warning',
    class: 'w-2/12',
    value: summary.value?.totalDraft ?? '-',
  },
  {
    title: 'Completed',
    variant: 'success',
    class: 'w-2/12',
    value: summary.value?.totalCompleted ?? '-',
  },
  {
    title: 'Failed',
    variant: 'danger',
    class: 'w-2/12',
    value: summary.value?.totalFailed ?? '-',
  },
])

const statusOptions: SelectOption<ProjectStatus | ''>[] = [
  { label: 'All Status', value: '' },
  ...PROJECT_STATUS_OPTIONS,
]

const basinStore = useBasinStore()
const basinOptions = computed<SelectOption<string>[]>(() => [
  { label: 'All Basin', value: '' },
  ...basinStore.options,
])

const loadBasinOptions = async () => {
  try {
    await basinStore.getBasinOptions()
  } catch (error) {
    console.error('Failed to fetch basin options:', error)
  }
}

const tableHeaders: TableHeader[] = PROJECT_TABLE_HEADERS

const tableData = ref<ProjectOverview[]>([])
const currentPage = ref(1)
const itemsPerPage = ref(10)
const totalPages = ref(1)
const totalItems = ref(0)
const isLoading = ref(false)

const request = ref<ProjectOverviewRequest>({
  page: 1,
  limit: 10,
  search: '',
  status: undefined,
  basin: undefined,
})

const loadProjects = async () => {
  isLoading.value = true
  try {
    const [data, meta] = await fetchProjects(request.value)
    tableData.value = data

    if (meta) {
      currentPage.value = meta.page
      itemsPerPage.value = meta.perPage
      totalPages.value = meta.totalPages
      totalItems.value = meta.totalResults
    }
  } catch (error) {
    console.error('Failed to fetch projects:', error)
  } finally {
    isLoading.value = false
  }
}

const loadSummary = async () => {
  try {
    summary.value = await fetchProjectSummary()
  } catch (error) {
    console.error('Failed to fetch project summary:', error)
  }
}

const handleDelete = async (row: ProjectOverview) => {
  const result = await Swal.fire({
    title: 'Delete project?',
    html: `
      <div class="flex flex-col gap-3 text-left text-sm text-gray-700">
        <p>Do you really want to delete project "<strong id="delete-project-name"></strong>"?</p>
        <div class="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-700">
          This will also permanently remove everything that belongs to this project:
          <ul class="mt-1 list-disc pl-5">
            <li>All sub-projects</li>
            <li>All calibrations</li>
            <li>All simulation runs and their results</li>
          </ul>
          <p class="mt-1 font-semibold">This action cannot be undone.</p>
        </div>
      </div>
    `,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes, delete it!',
    cancelButtonText: 'Cancel',
    customClass: {
      confirmButton: 'btn btn-danger mx-1',
      cancelButton: 'btn btn-secondary mx-1',
    },
    buttonsStyling: false,
    /** Deleting is destructive, so Cancel gets the focus */
    focusCancel: true,
    didOpen: (popup) => {
      const nameElement = popup.querySelector('#delete-project-name')
      if (nameElement) {
        nameElement.textContent = row.name
      }
    },
  })

  if (!result.isConfirmed) {
    return
  }

  try {
    await fetchDeleteProject(row.uid)
    await Swal.fire({
      title: 'Deleted!',
      text: 'Project has been deleted successfully.',
      icon: 'success',
      timer: 1500,
      showConfirmButton: false,
    })
    loadProjects()
    loadSummary()
  } catch (error) {
    console.error('Failed to delete project:', error)

    /** Prefer the backend's own message (e.g. a project that can't be deleted right now) */
    let message = 'Failed to delete project.'
    if (isAxiosError(error) && error.response?.data?.message) {
      message = error.response.data.message
    }

    Swal.fire({
      title: 'Error!',
      text: message,
      icon: 'error',
    })
  }
}

const handlePageChange = (page: number) => {
  request.value.page = page
}

let debounceTimer: ReturnType<typeof setTimeout> | null = null

watch(
  () => request.value.search,
  () => {
    if (debounceTimer) clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => {
      request.value.page = 1
      loadProjects()
    }, 500)
  },
)

watch(
  () => [request.value.status, request.value.basin],
  () => {
    request.value.page = 1
    loadProjects()
  },
)

watch(
  () => [request.value.page, request.value.limit],
  () => {
    loadProjects()
  },
)

onMounted(() => {
  loadBasinOptions()
  loadProjects()
  loadSummary()
})

const getMethodLabel = (method: Methods | string): string => {
  return METHOD_LABELS[method as Methods] || method
}

const METHOD_VARIANTS: Record<Methods, 'primary' | 'info'> = {
  'fj-mock': 'primary',
  nreca: 'info',
}

const getMethodVariant = (method: Methods | string): 'primary' | 'info' | 'secondary' => {
  return METHOD_VARIANTS[method as Methods] || 'secondary'
}

const getMethodList = (row: ProjectOverview): (Methods | string)[] => {
  if (Array.isArray(row.methods) && row.methods.length > 0) return row.methods
  const rawMethod = (row as Record<string, any>).method
  if (Array.isArray(rawMethod)) return rawMethod
  if (typeof rawMethod === 'string' && rawMethod) return [rawMethod]
  return []
}
</script>

<template>
  <div class="dashboard-content">
    <PageHeader :title="props.title" :description="props.description">
      <template #actions>
        <BaseButton
          v-for="(button, index) in buttonGroup"
          :key="index"
          v-bind="button"
          :as-link="button.asLink"
          :to="button.to"
        />
      </template>
    </PageHeader>

    <!-- Summary Widget Card -->
    <section class="flex gap-2">
      <SummaryWidgetCard
        v-for="(card, index) in summaryWidgetCardGroup"
        :key="index"
        :title="card.title"
        :variant="card.variant"
        :icon="card.icon"
        :class="card.class"
      >
        <template #value>
          <div>{{ card.value }}</div>
        </template>
      </SummaryWidgetCard>
    </section>

    <!-- Search Section -->
    <section class="">
      <TableToolbar
        v-model="request.search"
        search-placeholder="Search Project..."
        :showing-count="tableData.length"
        :total-count="totalItems"
      >
        <template #filters>
          <LabeledSelect
            v-model="request.status"
            :options="statusOptions"
            :label="'Status'"
            :label-layout="'inline'"
          />
          <LabeledSelect
            v-model="request.basin"
            :options="basinOptions"
            :label="'Basin'"
            :label-layout="'inline'"
          />
          <BaseButton
            label="More Filter"
            color="muted"
            icon="filter"
            icon-position="start"
            size="md"
            class-name="rounded-sm bg-white hover:text-gray-700"
          />
        </template>
      </TableToolbar>
    </section>

    <!-- Table -->
    <section>
      <DataTable
        :headers="tableHeaders"
        :data="tableData"
        show-pagination
        :current-page="currentPage"
        :total-pages="totalPages"
        :items-per-page="itemsPerPage"
        :total-items="totalItems"
        @page-change="handlePageChange"
      >
        <template #cell-status="{ row }">
          <BaseBadge :variant="getProjectStatusVariant(row.status)" :text="row.status" />
        </template>

        <template #cell-parent="{ row }">
          <router-link
            v-if="row.parent?.uid"
            :to="`/projects/${row.parent.uid}`"
            class="hover:text-primary transition-colors"
          >
            {{ row.parent.name }}
          </router-link>
          <span v-else-if="row.parent?.name">{{ row.parent.name }}</span>
          <span v-else class="text-gray-400">-</span>
        </template>

        <template #cell-basin="{ row }">
          <router-link
            v-if="row.basin?.uid"
            :to="`/basins/${row.basin.uid}`"
            class="hover:text-primary transition-colors"
          >
            {{ row.basin.name }}
          </router-link>
          <span v-else-if="row.basin?.name">{{ row.basin.name }}</span>
          <span v-else class="text-gray-400">-</span>
        </template>

        <template #cell-dataset="{ row }">
          <router-link
            v-if="row.dataset?.uid"
            :to="`/datasets/${row.dataset.uid}`"
            class="hover:text-primary transition-colors"
          >
            {{ row.dataset.name }}
          </router-link>
          <span v-else-if="row.dataset?.name">{{ row.dataset.name }}</span>
          <span v-else class="text-gray-400">-</span>
        </template>

        <template #cell-method="{ row }">
          <div v-if="getMethodList(row).length" class="flex flex-wrap gap-1">
            <BaseBadge
              v-for="method in getMethodList(row)"
              :key="method"
              :variant="getMethodVariant(method)"
              :text="getMethodLabel(method)"
            />
          </div>
          <span v-else class="text-gray-400">-</span>
        </template>

        <template #cell-action="{ row }">
          <!-- Ready, running, completed and archived projects are locked, so no Edit button.
               Edit and delete also need their permission -->
          <TableRowActions
            :view-to="`/projects/${row.uid}`"
            :edit-to="`/projects/${row.uid}/edit`"
            :show-edit="canEditProject && isProjectEditable(row.status)"
            :show-delete="canDeleteProject"
            @delete="handleDelete(row)"
          />
        </template>
      </DataTable>
    </section>
  </div>
</template>
