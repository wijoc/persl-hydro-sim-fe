<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'
import DateRangePicker from '@/core/components/molecules/form/DateRangePicker.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import DataTable from '@/core/components/organisms/DataTable.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import SectionHeader from '@/core/components/molecules/page/SectionHeader.vue'

interface Props {
  datasetId: string
  /** False while loading or once normalization has started : add / edit / delete row buttons are hidden */
  canEdit?: boolean
  statusOptions: Array<{ label: string; value: string }>
  basinOptions?: Array<{ label: string; value: string }>
  tableHeaders: Array<{ text: string; key: string }>
  tableData: any[]
  dateRange: { start: string; end: string }
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'update:dateRange', value: { start: string; end: string }): void
  /** The parent confirms, calls the API and reloads the dataset */
  (e: 'delete', row: any): void
}>()

const localDateRange = computed({
  get: () => props.dateRange,
  set: (val) => emit('update:dateRange', val),
})

/** Rows can be expanded to show their climate data; keyed by date */
const expandedDates = ref<Set<string>>(new Set())

const isRowExpanded = (row: any): boolean => {
  return expandedDates.value.has(row.date)
}

const toggleRow = (row: any) => {
  /** Replace the Set so Vue notices the change */
  const next = new Set(expandedDates.value)
  if (next.has(row.date)) {
    next.delete(row.date)
  } else {
    next.add(row.date)
  }
  expandedDates.value = next
}

const getStatusVariant = (status: string) => {
  const statusMap: Record<
    string,
    'success' | 'warning' | 'danger' | 'info' | 'primary' | 'secondary' | 'accent'
  > = {
    valid: 'success',
    invalid: 'danger',
    missing: 'warning',
    pending: 'secondary',
  }
  return statusMap[status?.toLowerCase()] || 'secondary'
}

const selectedMonth = ref<string>('')

interface MonthOption {
  value: string
  label: string
  count: number
}

// In-memory extraction of available months from existing dataset timeseries
const availableMonths = computed<MonthOption[]>(() => {
  const monthMap = new Map<string, MonthOption>()
  props.tableData.forEach((row) => {
    if (!row.date || typeof row.date !== 'string') return
    const key = row.date.slice(0, 7) // "YYYY-MM"
    if (!/^\d{4}-\d{2}$/.test(key)) return
    if (!monthMap.has(key)) {
      const [yearStr, monthStr] = key.split('-')
      const year = parseInt(yearStr, 10)
      const month = parseInt(monthStr, 10) - 1
      const dateObj = new Date(year, month, 1)
      const label = isNaN(dateObj.getTime())
        ? key
        : dateObj.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      const existing = monthMap.get(key)
      if (existing) {
        existing.count++
      } else {
        monthMap.set(key, { value: key, label, count: 1 })
      }
    } else {
      const existing = monthMap.get(key)
      if (existing) {
        existing.count++
      }
    }
  })
  return Array.from(monthMap.values()).sort((a, b) => a.value.localeCompare(b.value))
})

watch(
  availableMonths,
  (months) => {
    if (months.length > 0) {
      if (!selectedMonth.value || !months.some((m) => m.value === selectedMonth.value)) {
        selectedMonth.value = months[0]?.value || ''
      }
    } else {
      selectedMonth.value = ''
    }
  },
  { immediate: true },
)

const currentMonthIndex = computed(() =>
  availableMonths.value.findIndex((m) => m.value === selectedMonth.value),
)

const currentMonth = computed(() =>
  availableMonths.value.find((m) => m.value === selectedMonth.value),
)

const handlePrevMonth = () => {
  if (currentMonthIndex.value > 0) {
    const prev = availableMonths.value[currentMonthIndex.value - 1]
    if (prev) selectedMonth.value = prev.value
  }
}

const handleNextMonth = () => {
  if (currentMonthIndex.value < availableMonths.value.length - 1) {
    const next = availableMonths.value[currentMonthIndex.value + 1]
    if (next) selectedMonth.value = next.value
  }
}

// Filter dataset in-memory for the selected month without API request
const monthlyTableData = computed(() => {
  if (!selectedMonth.value || availableMonths.value.length === 0) {
    return props.tableData
  }
  return props.tableData.filter((row) => row.date && row.date.startsWith(selectedMonth.value))
})

const selectedStatus = ref<string>('')

const filteredTableData = computed(() => {
  let data = monthlyTableData.value
  if (selectedStatus.value) {
    data = data.filter((row) => row.status?.toLowerCase() === selectedStatus.value.toLowerCase())
  }
  return data
})

const monthlyStats = computed(() => {
  const data = monthlyTableData.value
  const validCount = data.filter((d) => d.status?.toLowerCase() === 'valid').length
  const missingCount = data.filter((d) => d.status?.toLowerCase() === 'missing').length
  const invalidCount = data.filter((d) => d.status?.toLowerCase() === 'invalid').length
  const pendingCount = data.filter((d) => d.status?.toLowerCase() === 'pending').length
  return { total: data.length, validCount, missingCount, invalidCount, pendingCount }
})

const getStatusCount = (statusValue: string) => {
  if (!statusValue) return monthlyTableData.value.length
  return monthlyTableData.value.filter((d) => d.status?.toLowerCase() === statusValue.toLowerCase())
    .length
}

const getActiveFilterClass = (status: string) => {
  const map: Record<string, string> = {
    valid: 'bg-emerald-600 text-white border-emerald-600 shadow-xs font-semibold',
    missing: 'bg-amber-600 text-white border-amber-600 shadow-xs font-semibold',
    invalid: 'bg-rose-600 text-white border-rose-600 shadow-xs font-semibold',
    pending: 'bg-slate-600 text-white border-slate-600 shadow-xs font-semibold',
  }
  return map[status.toLowerCase()] || 'bg-primary text-white border-primary shadow-xs font-semibold'
}

const getInactiveFilterClass = (status: string) => {
  const map: Record<string, string> = {
    valid: 'bg-emerald-50/70 text-emerald-800 border-emerald-200/70 hover:bg-emerald-100/80',
    missing: 'bg-amber-50/70 text-amber-800 border-amber-200/70 hover:bg-amber-100/80',
    invalid: 'bg-rose-50/70 text-rose-800 border-rose-200/70 hover:bg-rose-100/80',
    pending: 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200/70',
  }
  return (
    map[status.toLowerCase()] || 'bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-200/70'
  )
}

const getStatusDotClass = (status: string, isActive: boolean) => {
  if (isActive) return 'bg-white'
  const map: Record<string, string> = {
    valid: 'bg-emerald-500',
    missing: 'bg-amber-500',
    invalid: 'bg-rose-500',
    pending: 'bg-slate-400',
  }
  return map[status.toLowerCase()] || 'bg-primary'
}
</script>

<template>
  <Card>
    <template #body>
      <div class="card-body flex flex-col bg-gray-100/40 gap-4">
        <!-- Sub-Section Title -->
        <SectionHeader
          title="Raw Time-Series Data"
          description="Daily rainfall, evapotranspiration, climate, and discharge measurements"
          icon="database"
          badge-text="Raw Data"
          variant="primary"
        >
          <template #actions>
            <div class="flex items-center gap-2">
              <span
                class="inline-flex items-center gap-2 text-xs font-semibold text-primary bg-primary/10 px-3 py-1.5 rounded-lg border border-primary/20 shadow-xs"
              >
                <span class="relative flex h-2 w-2">
                  <span
                    class="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"
                  ></span>
                  <span class="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                <span>{{ tableData.length.toLocaleString() }} Total Records</span>
              </span>
            </div>
          </template>
        </SectionHeader>

        <!-- Search / Filter Toolbar -->
        <div
          class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-gray-200/80 shadow-xs"
        >
          <!-- Left: Filter Controls -->
          <div class="flex flex-wrap items-center gap-2">
            <div
              class="flex items-center gap-1.5 text-xs font-bold text-gray-400 uppercase tracking-wider mr-1"
            >
              <BaseIcon name="filter" :size="14" class="text-gray-400" />
              <span>Status:</span>
            </div>

            <!-- Filter Status Chips -->
            <div class="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                @click="selectedStatus = ''"
                :class="[
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 cursor-pointer border',
                  selectedStatus === ''
                    ? 'bg-primary text-white border-primary shadow-xs font-semibold'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200/70 border-transparent',
                ]"
              >
                <span>All</span>
                <span
                  :class="[
                    'px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none',
                    selectedStatus === '' ? 'bg-white/25 text-white' : 'bg-gray-200 text-gray-700',
                  ]"
                >
                  {{ monthlyStats.total }}
                </span>
              </button>

              <button
                v-for="opt in statusOptions"
                :key="opt.value"
                type="button"
                @click="selectedStatus = selectedStatus === opt.value ? '' : opt.value"
                :class="[
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 cursor-pointer border',
                  selectedStatus === opt.value
                    ? getActiveFilterClass(opt.value)
                    : getInactiveFilterClass(opt.value),
                ]"
              >
                <span
                  class="w-1.5 h-1.5 rounded-full shrink-0"
                  :class="getStatusDotClass(opt.value, selectedStatus === opt.value)"
                ></span>
                <span>{{ opt.label }}</span>
                <span
                  :class="[
                    'px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none',
                    selectedStatus === opt.value
                      ? 'bg-white/25 text-white'
                      : 'bg-black/5 text-gray-700',
                  ]"
                >
                  {{ getStatusCount(opt.value) }}
                </span>
              </button>

              <button
                v-if="selectedStatus"
                type="button"
                @click="selectedStatus = ''"
                class="text-xs text-gray-400 hover:text-gray-600 underline ml-1 cursor-pointer transition-colors"
                title="Clear status filter"
              >
                Reset
              </button>
            </div>
          </div>

          <!-- Right: Actions -->
          <div v-if="canEdit" class="flex items-center gap-2 shrink-0 self-end sm:self-auto">
            <BaseButton
              label="Add Row"
              color="outline-secondary"
              icon="plus"
              icon-position="start"
              size="md"
              :as-link="true"
              :to="`/datasets/${datasetId}/input`"
            />
            <!-- The upload page has the CSV template for this dataset's ET source -->
            <BaseButton
              label="Upload CSV"
              color="primary"
              icon="upload"
              icon-position="start"
              size="md"
              :as-link="true"
              :to="`/datasets/${datasetId}/upload`"
            />
          </div>
        </div>

        <!-- Table -->
        <section>
          <!-- Monthly Header Ribbon -->
          <div v-if="availableMonths.length > 0" class="table-ribbon">
            <span class="font-medium flex items-center gap-1.5">
              <span class="inline-block w-2 h-2 rounded-full bg-primary"></span>
              Monthly Scope: <strong class="text-gray-900">{{ currentMonth?.label }}</strong>
            </span>
            <span class="italic text-gray-500">
              Showing daily records per month ({{ filteredTableData.length }} displayed of
              {{ tableData.length }} total rows)
            </span>
          </div>

          <DataTable
            :headers="tableHeaders"
            :data="filteredTableData"
            :show-pagination="false"
            :is-row-expanded="isRowExpanded"
            :class="availableMonths.length > 0 ? 'rounded-t-none rounded-b-none' : ''"
          >
            <template #cell-et="{ row }">
              <span v-if="row.isEtCalculated" class="text-sm italic text-gray-500">{{
                row.et
              }}</span>
              <span v-else>{{ row.et }}</span>
            </template>

            <template #cell-status="{ row }">
              <BaseBadge :variant="getStatusVariant(row.status)" :text="row.status" />
            </template>

            <template #cell-action="{ row }">
              <div class="flex gap-1 items-center">
                <!-- Filled while open, outlined while closed; same round style as Edit / Delete -->
                <BaseButton
                  :color="isRowExpanded(row) ? 'primary' : 'outline-primary'"
                  icon="cloud-rain-alt"
                  :icon-size="{ width: 17, height: 20 }"
                  class-name="rounded-full px-1.5 py-1 h-fit"
                  :title="isRowExpanded(row) ? 'Hide climate data' : 'Show climate data'"
                  :attributes="{
                    'aria-expanded': isRowExpanded(row),
                    'aria-label': isRowExpanded(row) ? 'Hide climate data' : 'Show climate data',
                  }"
                  @click="toggleRow(row)"
                />
                <!-- Hidden once normalization has started : rows can't change then.
                     Edit works on missing rows too : the input endpoint is an upsert by date -->
                <BaseButton
                  v-if="canEdit"
                  color="outline-warning"
                  icon="pencil"
                  :icon-size="{ width: 17, height: 20 }"
                  class-name="rounded-full px-1.5 py-1 h-fit"
                  title="Edit"
                  :as-link="true"
                  :to="`/datasets/${datasetId}/input?date=${row.date.slice(0, 10)}`"
                />
                <!-- Disabled until the backend sends a uid per row and has the delete endpoint -->
                <BaseButton
                  v-if="canEdit"
                  color="outline-danger"
                  icon="trash"
                  :icon-size="{ width: 17, height: 20 }"
                  class-name="rounded-full px-1.5 py-1 h-fit"
                  :title="row.uid ? 'Delete' : 'Delete is not available yet'"
                  :attributes="{ disabled: !row.uid }"
                  @click="emit('delete', row)"
                />
              </div>
            </template>

            <!-- Expanded : the climate data ET is calculated from -->
            <template #row-detail="{ row }">
              <div class="grid grid-cols-2 gap-3 p-3 sm:grid-cols-4 xl:grid-cols-7">
                <div
                  v-for="item in row.climate"
                  :key="item.label"
                  class="rounded-lg border px-3 py-2"
                  :class="
                    item.value === '-'
                      ? 'border-dashed border-gray-200 bg-gray-50'
                      : 'border-gray-200 bg-white'
                  "
                >
                  <div class="text-xs text-gray-500">{{ item.label }}</div>
                  <div
                    class="font-semibold"
                    :class="item.value === '-' ? 'text-gray-400' : 'text-gray-900'"
                  >
                    {{ item.value }}
                    <span v-if="item.value !== '-'" class="text-xs font-normal text-gray-500">
                      {{ item.unit }}
                    </span>
                  </div>
                  <div v-if="item.range" class="text-xs text-gray-500">
                    Min – max: {{ item.range }}
                  </div>
                </div>
              </div>
            </template>
          </DataTable>

          <!-- Month Navigation & Pagination Bar -->
          <div
            v-if="availableMonths.length > 0"
            class="flex flex-wrap items-center justify-between gap-3 bg-white px-4 py-3 border border-t-0 border-gray-300 rounded-b-lg"
          >
            <!-- Monthly UX Information Pill -->
            <div class="flex flex-wrap items-center gap-2.5 text-xs text-gray-600">
              <span class="font-medium bg-gray-100 text-gray-700 px-2.5 py-1 rounded">
                Month {{ currentMonthIndex + 1 }} of {{ availableMonths.length }}
              </span>
              <span class="text-gray-300">|</span>
              <span>
                Showing <strong class="text-gray-800">{{ currentMonth?.label }}</strong
                >: <strong class="text-gray-800">{{ monthlyStats.total }}</strong> days recorded
              </span>
              <template v-if="monthlyStats.validCount > 0">
                <span class="text-gray-300">&bull;</span>
                <span class="text-green-600 font-medium">{{ monthlyStats.validCount }} Valid</span>
              </template>
              <template v-if="monthlyStats.missingCount > 0">
                <span class="text-gray-300">&bull;</span>
                <span class="text-amber-600 font-medium"
                  >{{ monthlyStats.missingCount }} Missing</span
                >
              </template>
              <template v-if="monthlyStats.invalidCount > 0">
                <span class="text-gray-300">&bull;</span>
                <span class="text-red-600 font-medium"
                  >{{ monthlyStats.invalidCount }} Invalid</span
                >
              </template>
            </div>

            <!-- Month Navigation -->
            <div class="flex items-center gap-2">
              <BaseButton
                color="outline-primary"
                size="sm"
                icon="chevron-left"
                :class-name="
                  'timeseries-month-navigation ' +
                  (currentMonthIndex <= 0 ? 'btn-outline-secondary disable' : '')
                "
                :attributes="{ disabled: currentMonthIndex <= 0 }"
                @click="handlePrevMonth"
                title="Previous Month"
              />

              <div class="flex items-center gap-2">
                <span class="text-xs font-semibold text-gray-500 uppercase tracking-wide"
                  >Period:</span
                >
                <select
                  v-model="selectedMonth"
                  class="text-sm font-semibold text-gray-800 bg-gray-50 border border-gray-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer hover:bg-white transition-colors"
                >
                  <option v-for="m in availableMonths" :key="m.value" :value="m.value">
                    {{ m.label }} ({{ m.count }} records)
                  </option>
                </select>
              </div>

              <BaseButton
                color="outline-primary"
                size="sm"
                icon="chevron-right"
                :class-name="
                  'timeseries-month-navigation ' +
                  (currentMonthIndex >= availableMonths.length - 1
                    ? 'btn-outline-secondary disable'
                    : '')
                "
                :attributes="{ disabled: currentMonthIndex >= availableMonths.length - 1 }"
                @click="handleNextMonth"
                title="Next Month"
              />
            </div>
          </div>
        </section>
      </div>
    </template>
  </Card>
</template>
