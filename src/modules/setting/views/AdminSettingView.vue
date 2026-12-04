<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'

import { isAxiosError } from 'axios'
import SweetAlert from 'sweetalert2'

import BaseButton from '@/core/components/atoms/BaseButton.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'
import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'

import DataTable from '@/core/components/organisms/DataTable.vue'

import { useToast } from '@/core/composables/useToast'

import {
  fetchInfiltrationCoefficientMatrix,
  fetchUpdateInfiltrationCoefficientMatrix,
  type InfiltrationCoefficientMatrixForm,
} from '@/modules/setting/types/infiltration-coefficient-matrix-api'
import {
  fetchSoilTypes,
  fetchCreateSoilType,
  fetchUpdateSoilType,
  fetchDeleteSoilType,
  type SoilType,
} from '@/modules/setting/types/soil-type-api'
import {
  fetchLandUsages,
  fetchCreateLandUsage,
  fetchUpdateLandUsage,
  fetchDeleteLandUsage,
  type LandUsage,
} from '@/modules/setting/types/land-usage-api'
import { useSoilTypeStore } from '@/modules/setting/stores/SoilTypeStore'
import { useLandUsageStore } from '@/modules/setting/stores/LandUsageStore'
import {
  fetchDefaultParameters,
  fetchUpdateDefaultParameters,
  type DefaultParameterPayload,
} from '@/modules/setting/types/default-parameter-api'
import type { SelectOption } from '@/core/types/api_common'

const { addToast } = useToast()

/**
 * heightAuto: false keeps the scroll position when a popup opens.
 * By default SweetAlert sets the page height to auto, and because this page
 * scrolls inside .dashboard-content, that resets the scroll to the top.
 */
const Swal = SweetAlert.mixin({ heightAuto: false })

/** Shared UI config */
const headerButtonIconSize = { width: 20, height: 20 }
const rowActionIconSize = { width: 17, height: 20 }

/** Soil Type Data */
const soilTypeTableHeaders = [
  { text: 'Name', key: 'name' },
  { text: 'Actions', key: 'action' },
]

const soilTypeTable = reactive({
  rows: [] as SoilType[],
  currentPage: 1,
  itemsPerPage: 10,
  totalPages: 1,
  totalItems: 0,
  isLoading: false,
})

const loadSoilTypes = async (page = 1) => {
  soilTypeTable.isLoading = true
  try {
    const [soilTypes, meta] = await fetchSoilTypes({
      page: page,
      limit: soilTypeTable.itemsPerPage,
    })

    soilTypeTable.rows = soilTypes
    if (meta) {
      soilTypeTable.currentPage = meta.page
      soilTypeTable.itemsPerPage = meta.perPage
      soilTypeTable.totalPages = meta.totalPages
      soilTypeTable.totalItems = meta.totalResults
    }
  } catch (error) {
    console.error('Failed to fetch soil types:', error)
  } finally {
    soilTypeTable.isLoading = false
  }
}

/** Land Usage Data */
const landUsageTableHeaders = [
  { text: 'Name', key: 'name' },
  { text: 'Actions', key: 'action' },
]

const landUsageTable = reactive({
  rows: [] as LandUsage[],
  currentPage: 1,
  itemsPerPage: 10,
  totalPages: 1,
  totalItems: 0,
  isLoading: false,
})

const loadLandUsages = async (page = 1) => {
  landUsageTable.isLoading = true
  try {
    const [landUsages, meta] = await fetchLandUsages({
      page: page,
      limit: landUsageTable.itemsPerPage,
    })

    landUsageTable.rows = landUsages
    if (meta) {
      landUsageTable.currentPage = meta.page
      landUsageTable.itemsPerPage = meta.perPage
      landUsageTable.totalPages = meta.totalPages
      landUsageTable.totalItems = meta.totalResults
    }
  } catch (error) {
    console.error('Failed to fetch land usages:', error)
  } finally {
    landUsageTable.isLoading = false
  }
}

onMounted(() => {
  loadSoilTypeOptions()
  loadLandUsageOptions()
  loadMatrix()
  loadSoilTypes()
  loadLandUsages()
  loadDefaultParameters()
})

/** Form Popup (create & edit, shared by the soil type and land usage tables) */
const formModal = reactive({
  isOpen: false,
  mode: 'create' as 'create' | 'edit',
  type: 'soil-type' as 'soil-type' | 'land-usage',
  uid: '',
  name: '',
  isSaving: false,
  errorMessage: '',
})

const formModalTitle = computed(() => {
  const action = formModal.mode === 'create' ? 'Create' : 'Edit'
  const subject = formModal.type === 'soil-type' ? 'Soil Type' : 'Land Usage'
  return `${action} ${subject}`
})

const formModalPlaceholder = computed(() => {
  if (formModal.type === 'soil-type') {
    return 'e.g. Sand'
  }
  return 'e.g. Forest'
})

const openCreateModal = (type: 'soil-type' | 'land-usage') => {
  formModal.errorMessage = ''
  formModal.mode = 'create'
  formModal.type = type
  formModal.uid = ''
  formModal.name = ''
  formModal.isOpen = true
}

const openEditModal = (type: 'soil-type' | 'land-usage', row: SoilType | LandUsage) => {
  formModal.errorMessage = ''
  formModal.mode = 'edit'
  formModal.type = type
  formModal.uid = row.uid
  formModal.name = row.name
  formModal.isOpen = true
}

const closeFormModal = () => {
  formModal.isOpen = false
}

/** Read the message the backend sent back, or use the fallback text */
const getApiErrorMessage = (error: unknown, fallback: string): string => {
  if (isAxiosError(error) && error.response?.data?.message) {
    return error.response.data.message
  }
  return fallback
}

const submitFormModal = async () => {
  const request = { name: formModal.name }

  formModal.isSaving = true
  formModal.errorMessage = ''
  try {
    if (formModal.type === 'soil-type') {
      if (formModal.mode === 'create') {
        await fetchCreateSoilType(request)
      } else {
        await fetchUpdateSoilType(formModal.uid, request)
      }
      loadSoilTypes(soilTypeTable.currentPage)
      loadSoilTypeOptions(true)
    } else {
      if (formModal.mode === 'create') {
        await fetchCreateLandUsage(request)
      } else {
        await fetchUpdateLandUsage(formModal.uid, request)
      }
      loadLandUsages(landUsageTable.currentPage)
      loadLandUsageOptions(true)
    }

    const subject = formModal.type === 'soil-type' ? 'Soil type' : 'Land usage'
    const action = formModal.mode === 'create' ? 'created' : 'updated'
    addToast(`${subject} has been ${action} successfully.`, 'success')

    closeFormModal()
  } catch (error) {
    console.error('Failed to save:', error)
    formModal.errorMessage = getApiErrorMessage(error, 'Failed to save, please try again.')
  } finally {
    formModal.isSaving = false
  }
}

/** Delete (asks for confirmation first) */
const handleDelete = async (type: 'soil-type' | 'land-usage', row: SoilType | LandUsage) => {
  const subject = type === 'soil-type' ? 'soil type' : 'land usage'

  const result = await Swal.fire({
    title: 'Are you sure?',
    text: `Do you really want to delete ${subject} "${row.name}"?`,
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
    if (type === 'soil-type') {
      await fetchDeleteSoilType(row.uid)
      loadSoilTypes(soilTypeTable.currentPage)
      loadSoilTypeOptions(true)
    } else {
      await fetchDeleteLandUsage(row.uid)
      loadLandUsages(landUsageTable.currentPage)
      loadLandUsageOptions(true)
    }
    loadMatrix() // matrix rows of a deleted item are no longer returned

    addToast(`The ${subject} has been deleted successfully.`, 'success')
  } catch (error) {
    console.error('Failed to delete:', error)
    // e.g. 409 when a basin still uses it, the backend message explains why
    Swal.fire({
      title: 'Error!',
      text: getApiErrorMessage(error, `Failed to delete ${subject}.`),
      icon: 'error',
    })
  }
}

/** Infiltration Coefficient Matrix */
// One row on screen = one soil type + land usage pair
interface MatrixRow {
  key: number // only for v-for, the API does not use it
  landUsageUid: string
  soilTypeUid: string
  infiltrationCoefficient: number
}

const matrixRows = ref<MatrixRow[]>([])
const isMatrixLoading = ref(false)
const isMatrixSaving = ref(false)
let nextMatrixRowKey = 1

const loadMatrix = async () => {
  isMatrixLoading.value = true
  try {
    const coefficients = await fetchInfiltrationCoefficientMatrix()

    const rows: MatrixRow[] = []
    for (const coefficient of coefficients) {
      rows.push({
        key: nextMatrixRowKey++,
        landUsageUid: coefficient.landUsageUid,
        soilTypeUid: coefficient.soilTypeUid,
        infiltrationCoefficient: Number(coefficient.infiltrationCoefficient), // API sends text
      })
    }
    matrixRows.value = rows
  } catch (error) {
    console.error('Failed to fetch infiltration coefficient matrix:', error)
  } finally {
    isMatrixLoading.value = false
  }
}

/** Dropdown options for the matrix (cached in the store, fetched with view = option) */
const soilTypeStore = useSoilTypeStore()
const landUsageStore = useLandUsageStore()
const soilTypeOptions = computed<SelectOption[]>(() => soilTypeStore.options)
const landUsageOptions = computed<SelectOption[]>(() => landUsageStore.options)

/** forceRefresh = true skips the cache, use it after the data changed */
const loadSoilTypeOptions = async (forceRefresh = false) => {
  try {
    await soilTypeStore.getSoilTypeOptions(forceRefresh)
  } catch (error) {
    console.error('Failed to fetch soil type options:', error)
  }
}

const loadLandUsageOptions = async (forceRefresh = false) => {
  try {
    await landUsageStore.getLandUsageOptions(forceRefresh)
  } catch (error) {
    console.error('Failed to fetch land usage options:', error)
  }
}

const addMatrixRow = () => {
  matrixRows.value.push({
    key: nextMatrixRowKey++,
    landUsageUid: '',
    soilTypeUid: '',
    infiltrationCoefficient: 0,
  })
}

const removeMatrixRow = (index: number) => {
  matrixRows.value.splice(index, 1)
}

/** Check the rows before sending, returns an error message or '' when everything is fine */
const validateMatrix = (): string => {
  if (matrixRows.value.length === 0) {
    return 'Add at least one row before saving.'
  }

  const usedPairs: string[] = []
  for (const row of matrixRows.value) {
    const pair = `${row.landUsageUid}|${row.soilTypeUid}`
    if (usedPairs.includes(pair)) {
      const landUsage = landUsageOptions.value.find((opt) => opt.value === row.landUsageUid)
      const soilType = soilTypeOptions.value.find((opt) => opt.value === row.soilTypeUid)
      return `"${landUsage?.label} + ${soilType?.label}" is listed more than once.`
    }
    usedPairs.push(pair)
  }

  return ''
}

const submitMatrix = async () => {
  const validationError = validateMatrix()
  if (validationError) {
    Swal.fire({ title: 'Cannot save', text: validationError, icon: 'warning' })
    return
  }

  const coefficients: InfiltrationCoefficientMatrixForm[] = []
  for (const row of matrixRows.value) {
    coefficients.push({
      soilTypeUid: row.soilTypeUid,
      landUsageUid: row.landUsageUid,
      infiltrationCoefficient: row.infiltrationCoefficient,
    })
  }

  isMatrixSaving.value = true
  try {
    await fetchUpdateInfiltrationCoefficientMatrix({ coefficients: coefficients })
    await loadMatrix()

    addToast('Infiltration coefficient matrix has been saved successfully.', 'success')
  } catch (error) {
    console.error('Failed to save infiltration coefficient matrix:', error)
    Swal.fire({
      title: 'Error!',
      text: getApiErrorMessage(error, 'Failed to save the matrix.'),
      icon: 'error',
    })
  } finally {
    isMatrixSaving.value = false
  }
}

/** Evapotranspiration Default Parameters (fallback for the ET calculation) */
interface DefaultParameterField {
  key: string
  label: string
  description: string
  defaultValue: string // FAO value the backend uses when the field is empty
  value: string // what the user types, '' = use defaultValue
}

const defaultParameterFields = ref<DefaultParameterField[]>([])
const defaultParameterErrors = ref<Record<string, string>>({}) // key -> error message
const isDefaultParameterLoading = ref(false)
const isDefaultParameterSaving = ref(false)

/** Nicer labels for the setting keys, unknown keys fall back to the key itself */
const defaultParameterLabels: Record<string, string> = {
  soil_heat_flux_density: 'Soil Heat Flux Density (G)',
  shortcut_constant: 'Psychrometric Shortcut Constant',
  correction_factor: 'Correction Factor (c)',
  aerodynamic_roughness_multiplier: 'Aerodynamic Roughness Multiplier',
  static_buoyancy_constant: 'Static Buoyancy Constant',
  wind_sensitivity_scaling_factor: 'Wind Sensitivity Scaling Factor',
  angstrom_regression_constant: 'Angstrom Regression Constant (as)',
  albedo: 'Albedo',
}

/** "0.230000" -> "0.23", null -> '' */
const formatDecimal = (value: string | null): string => {
  if (value === null || value === '') {
    return ''
  }
  return String(Number(value))
}

const loadDefaultParameters = async () => {
  isDefaultParameterLoading.value = true
  try {
    const settings = await fetchDefaultParameters('evapotranspiration')

    const fields: DefaultParameterField[] = []
    for (const setting of settings) {
      fields.push({
        key: setting.key,
        label: defaultParameterLabels[setting.key] || setting.key,
        description: setting.description,
        defaultValue: formatDecimal(setting.defaultValue),
        value: formatDecimal(setting.value),
      })
    }
    defaultParameterFields.value = fields
  } catch (error) {
    console.error('Failed to fetch default parameters:', error)
  } finally {
    isDefaultParameterLoading.value = false
  }
}

const defaultParameterInputAttributes = (field: DefaultParameterField) => {
  // The shortcut constant is very small (0.000665), the others use 4 decimals
  let step = 0.0001
  if (field.key === 'shortcut_constant') {
    step = 0.000001
  }

  return {
    id: `default-parameter-${field.key}`,
    placeholder: `Default: ${field.defaultValue}`,
    step: step,
  }
}

/** Put every field back to its FAO default value (still needs Save) */
const resetDefaultParameters = () => {
  for (const field of defaultParameterFields.value) {
    field.value = field.defaultValue
  }
  defaultParameterErrors.value = {}
}

/** Read the per-field errors of a 422, e.g. { "settings.albedo.value": ["..."] } */
const getDefaultParameterErrors = (error: unknown): Record<string, string> => {
  const fieldErrors: Record<string, string> = {}
  if (!isAxiosError(error) || !error.response?.data?.errors) {
    return fieldErrors
  }

  const errors: Record<string, string[]> = error.response.data.errors
  for (const field of defaultParameterFields.value) {
    const messages = errors[`settings.${field.key}.value`] || errors[`settings.${field.key}.key`]
    if (messages && messages.length > 0) {
      fieldErrors[field.key] = messages[0] as string
    }
  }
  return fieldErrors
}

const submitDefaultParameters = async () => {
  const settings: DefaultParameterPayload[] = []
  for (const field of defaultParameterFields.value) {
    // v-model on a number input can give a number, send it as text to keep exact digits
    const value = String(field.value ?? '').trim()
    settings.push({ key: field.key, value: value === '' ? null : value })
  }

  isDefaultParameterSaving.value = true
  defaultParameterErrors.value = {}
  try {
    await fetchUpdateDefaultParameters({ group: 'evapotranspiration', settings: settings })
    await loadDefaultParameters()

    addToast('Evapotranspiration default parameters have been saved successfully.', 'success')
  } catch (error) {
    // e.g. 422 when a value is out of range, nothing is saved
    defaultParameterErrors.value = getDefaultParameterErrors(error)
    Swal.fire({
      title: 'Failed to save',
      text: getApiErrorMessage(error, 'Could not save the default parameters.'),
      icon: 'error',
    })
  } finally {
    isDefaultParameterSaving.value = false
  }
}
</script>

<template>
  <div class="dashboard-content">
    <PageHeader title="Admin PlayGround" description="Manage app setting and admin control" />

    <!-- Section : Soil Type -->
    <section>
      <Card>
        <template #body>
          <!-- Header -->
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-2">
              <div class="bg-category-1/10 p-1.5 rounded">
                <BaseIcon name="layer" :size="16" class="text-category-1" />
              </div>
              <div>
                <p class="font-semibold text-sm">Soil Types</p>
                <p class="text-xs text-gray-400 font-light">basin soil-type option</p>
              </div>
            </div>
            <BaseButton
              label="Add New"
              icon="plus"
              :icon-size="headerButtonIconSize"
              color="accent"
              size="sm"
              icon-position="start"
              class-name="gap-1"
              @click="openCreateModal('soil-type')"
            />
          </div>

          <!-- Soil Type Table -->
          <DataTable
            :data="soilTypeTable.rows"
            :headers="soilTypeTableHeaders"
            show-pagination
            :loading="soilTypeTable.isLoading"
            :current-page="soilTypeTable.currentPage"
            :total-pages="soilTypeTable.totalPages"
            :items-per-page="soilTypeTable.itemsPerPage"
            :total-items="soilTypeTable.totalItems"
            @page-change="loadSoilTypes"
          >
            <template #cell-action="{ row }">
              <div class="flex gap-1 items-center">
                <BaseButton
                  color="outline-warning"
                  icon="pencil"
                  :icon-size="rowActionIconSize"
                  class-name="rounded-full px-1.5 py-1 h-fit"
                  title="Edit"
                  @click="openEditModal('soil-type', row)"
                />
                <BaseButton
                  color="outline-danger"
                  icon="trash"
                  :icon-size="rowActionIconSize"
                  class-name="rounded-full px-1.5 py-1 h-fit"
                  title="Delete"
                  @click="handleDelete('soil-type', row)"
                />
              </div>
            </template>
          </DataTable>
        </template>
      </Card>
    </section>

    <!-- Section : Land Usage -->
    <section>
      <Card>
        <template #body>
          <!-- Header -->
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-2">
              <div class="bg-category-2/10 p-1.5 rounded">
                <BaseIcon name="layer" :size="16" class="text-category-2" />
              </div>
              <div>
                <p class="font-semibold text-sm">Land Usage</p>
                <p class="text-xs text-gray-400 font-light">basin land usage option</p>
              </div>
            </div>
            <BaseButton
              label="Add New"
              icon="plus"
              :icon-size="headerButtonIconSize"
              color="accent"
              size="sm"
              icon-position="start"
              class-name="gap-1"
              @click="openCreateModal('land-usage')"
            />
          </div>

          <!-- Land Usage Table -->
          <DataTable
            :data="landUsageTable.rows"
            :headers="landUsageTableHeaders"
            show-pagination
            :loading="landUsageTable.isLoading"
            :current-page="landUsageTable.currentPage"
            :total-pages="landUsageTable.totalPages"
            :items-per-page="landUsageTable.itemsPerPage"
            :total-items="landUsageTable.totalItems"
            @page-change="loadLandUsages"
          >
            <template #cell-action="{ row }">
              <div class="flex gap-1 items-center">
                <BaseButton
                  color="outline-warning"
                  icon="pencil"
                  :icon-size="rowActionIconSize"
                  class-name="rounded-full px-1.5 py-1 h-fit"
                  title="Edit"
                  @click="openEditModal('land-usage', row)"
                />
                <BaseButton
                  color="outline-danger"
                  icon="trash"
                  :icon-size="rowActionIconSize"
                  class-name="rounded-full px-1.5 py-1 h-fit"
                  title="Delete"
                  @click="handleDelete('land-usage', row)"
                />
              </div>
            </template>
          </DataTable>
        </template>
      </Card>
    </section>

    <!-- Section : Infiltration Coefficient Matrix -->
    <section>
      <Card>
        <template #body>
          <!-- Header -->
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-2">
              <div class="bg-category-2/10 p-1.5 rounded">
                <BaseIcon name="layer" :size="16" class="text-category-2" />
              </div>
              <div>
                <p class="font-semibold text-sm">Infiltration Coefficient Matrix</p>
                <p class="text-xs text-gray-400 font-light">
                  basin infiltration coefficient options
                </p>
              </div>
            </div>
            <BaseButton
              label="Add New Row"
              icon="plus"
              :icon-size="headerButtonIconSize"
              color="accent"
              size="sm"
              icon-position="start"
              class-name="gap-1"
              @click="addMatrixRow"
            />
          </div>

          <form @submit.prevent="submitMatrix">
            <!-- Only on the first load : hiding the rows while reloading would make the page jump -->
            <p v-if="isMatrixLoading && matrixRows.length === 0" class="text-sm text-gray-400 mb-4">
              Loading matrix...
            </p>
            <p v-else-if="matrixRows.length === 0" class="text-sm text-gray-400 mb-4">
              No coefficient yet, click "Add New Row" to start.
            </p>

            <!-- Matrix Form : one row per land use + soil type pair -->
            <div
              v-for="(row, index) in matrixRows"
              :key="row.key"
              class="flex gap-3 items-end mb-4"
            >
              <LabeledSelect
                v-model="row.landUsageUid"
                label="Land Use"
                required
                :options="landUsageOptions"
                option-default="Select Land Use"
                label-layout="stacked"
                wrapper-class="form-field flex-1"
                input-class="w-full"
                :input-attributes="{ id: `land-use-${row.key}` }"
              />
              <LabeledSelect
                v-model="row.soilTypeUid"
                label="Soil Type"
                required
                :options="soilTypeOptions"
                option-default="Select Soil Type"
                label-layout="stacked"
                wrapper-class="form-field flex-1"
                input-class="w-full"
                :input-attributes="{ id: `soil-type-${row.key}` }"
              />
              <LabeledInput
                v-model.number="row.infiltrationCoefficient"
                label="Coefficient"
                required
                type="number"
                label-layout="stacked"
                wrapper-class="form-field flex-1"
                input-class="w-full"
                :input-attributes="{
                  id: `coefficient-${row.key}`,
                  step: 0.0001,
                  min: 0,
                  max: 1,
                }"
              />
              <div class="mb-1">
                <BaseButton
                  color="outline-danger"
                  icon="trash"
                  :icon-size="rowActionIconSize"
                  class-name="rounded-full px-1.5 py-1 h-fit"
                  title="Remove Row"
                  @click="removeMatrixRow(index)"
                />
              </div>
            </div>

            <div class="flex justify-end">
              <BaseButton
                type="submit"
                label="Submit Matrix"
                icon="check"
                :icon-size="headerButtonIconSize"
                color="accent"
                size="sm"
                icon-position="start"
                class-name="gap-1"
                :disabled="isMatrixSaving || isMatrixLoading"
              />
            </div>
          </form>
        </template>
      </Card>
    </section>

    <!-- Section : Evapotranspiration Default Parameters -->
    <section>
      <Card>
        <template #body>
          <!-- Header -->
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-2">
              <div class="bg-category-1/10 p-1.5 rounded">
                <BaseIcon name="layer" :size="16" class="text-category-1" />
              </div>
              <div>
                <p class="font-semibold text-sm">Evapotranspiration Default Parameters</p>
                <p class="text-xs text-gray-400 font-light">
                  fallback values for evapotranspiration calculation
                </p>
              </div>
            </div>
          </div>

          <!-- Info Alert -->
          <div class="bg-blue-50 border border-blue-200 rounded-md p-4 flex gap-3 mb-4">
            <BaseIcon name="report" class="text-blue-500 mt-0.5" :size="20" />
            <div>
              <h4 class="font-semibold text-blue-800 text-sm mb-1">How these values are used</h4>
              <ul class="list-disc list-inside text-xs text-blue-700 space-y-1">
                <li>
                  Used as
                  <span class="font-semibold"
                    >fallback values for evapotranspiration calculation</span
                  >
                  when a basin or project has no value of its own
                </li>
                <li>Leave a field empty to use its FAO default value (shown as placeholder)</li>
                <li>Changes affect every calculation that relies on the fallback</li>
              </ul>
            </div>
          </div>

          <!-- Only on the first load : hiding the form while reloading would make the page jump -->
          <p
            v-if="isDefaultParameterLoading && defaultParameterFields.length === 0"
            class="text-sm text-gray-400 mb-4"
          >
            Loading...
          </p>
          <p v-else-if="defaultParameterFields.length === 0" class="text-sm text-gray-400 mb-4">
            No default parameters found.
          </p>

          <form v-else @submit.prevent="submitDefaultParameters">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-8 mb-4">
              <LabeledInput
                v-for="field in defaultParameterFields"
                :key="field.key"
                v-model="field.value"
                :label="field.label"
                type="number"
                :hint="field.description"
                :error="defaultParameterErrors[field.key]"
                :input-attributes="defaultParameterInputAttributes(field)"
                wrapper-class="w-full"
                input-class="w-full"
              />
            </div>

            <div class="flex justify-end gap-2">
              <BaseButton
                label="Reset to FAO Defaults"
                color="muted"
                size="sm"
                :disabled="isDefaultParameterSaving"
                @click="resetDefaultParameters"
              />
              <BaseButton
                type="submit"
                label="Save Default Parameters"
                icon="save"
                :icon-size="headerButtonIconSize"
                :disabled="isDefaultParameterSaving"
                color="accent"
                size="sm"
                icon-position="start"
                class-name="gap-1"
              />
            </div>
          </form>
        </template>
      </Card>
    </section>
  </div>

  <!-- Create / Edit Pop-up Modal -->
  <Teleport to="body">
    <div
      v-if="formModal.isOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs"
      @click.self="closeFormModal"
    >
      <div
        class="bg-white rounded-xl shadow-2xl border border-gray-200 w-full max-w-md overflow-hidden"
      >
        <form @submit.prevent="submitFormModal">
          <!-- Modal Header -->
          <div class="flex items-center justify-between px-5 py-4 border-b border-gray-200">
            <h3 class="text-base font-semibold text-gray-900">{{ formModalTitle }}</h3>
            <button
              type="button"
              class="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
              @click="closeFormModal"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <!-- Modal Body -->
          <div class="px-5 py-4">
            <LabeledInput
              v-model="formModal.name"
              label="Name"
              type="text"
              required
              wrapper-class="w-full"
              input-class="w-full"
              :input-attributes="{ id: 'form-modal-name', placeholder: formModalPlaceholder }"
            />
            <p v-if="formModal.errorMessage" class="text-xs text-destructive mt-2">
              {{ formModal.errorMessage }}
            </p>
          </div>

          <!-- Modal Footer -->
          <div class="flex justify-end gap-2 px-5 py-4 border-t border-gray-200">
            <BaseButton label="Cancel" color="muted" @click="closeFormModal" />
            <BaseButton
              type="submit"
              :label="formModal.mode === 'create' ? 'Create' : 'Save Changes'"
              :icon="formModal.mode === 'create' ? 'plus' : 'save'"
              :disabled="formModal.isSaving"
              color="primary"
              class-name="gap-1"
            />
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>
