<script setup lang="ts">
import { ref } from 'vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import DataTable from '@/core/components/organisms/DataTable.vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'
import LabeledInput from '@/core/components/molecules/form/LabeledInput.vue'

/** Soil Type Data */
const soilTypeTableHeaders = [
  { text: 'Name', key: 'name' },
  { text: 'Group', key: 'group' },
  { text: 'Date', key: 'createdAt' },
  { text: 'Actions', key: 'action' },
]

const soilTypeTableData = ref([
  {
    uid: 'uuid-1',
    name: 'Soil Type 1',
    group: 'ST001',
    createdAt: '2022-01-01',
  },
  {
    uid: 'uuid-2',
    name: 'Soil Type 2',
    group: 'ST002',
    createdAt: '2022-01-01',
  },
  {
    uid: 'uuid-3',
    name: 'Soil Type 3',
    group: 'ST003',
    createdAt: '2022-01-01',
  },
])

/** Land Usage Data */
const landUsageTableHeaders = [
  { text: 'Name', key: 'name' },
  { text: 'Date', key: 'createdAt' },
  { text: 'Actions', key: 'action' },
]

const landUsageTableData = ref([
  {
    uid: 'uuid-1',
    name: 'Land Use 1',
    createdAt: '2022-01-01',
  },
  {
    uid: 'uuid-2',
    name: 'Land Use 2',
    createdAt: '2022-01-01',
  },
  {
    uid: 'uuid-3',
    name: 'Land Use 3',
    createdAt: '2022-01-01',
  },
])

/** infiltration coefficient Matrix */
const infiltrationCoefficientMatrix = ref({
  'forest-uuid': {
    name: 'Land Use 1',
    matrix: {
      'clay-uuid': {
        name: 'Soil Type 1',
        value: 0.9,
      },
      'sandy-uuid': {
        name: 'Soil Type 2',
        value: 0.8,
      },
      'loam-uuid': {
        name: 'Soil Type 3',
        value: 0.7,
      },
    },
  },
  'plantations-uuid': {
    name: 'Land Use 1',
    matrix: {
      'clay-uuid': {
        name: 'Soil Type 1',
        value: 0.75,
      },
      'sandy-uuid': {
        name: 'Soil Type 2',
        value: 0.65,
      },
      'loam-uuid': {
        name: 'Soil Type 3',
        value: 0.55,
      },
    },
  },
})

// MOCK : Will get data from API
const landUsageOptions: Array<{ value: string; label: string }> = [
  { value: 'forest-uuid', label: 'Forest' },
  { value: 'plantations-uuid', label: 'Plantations' },
  { value: 'rice-fields-uuid', label: 'Rice Fields' },
  { value: 'open-uuid', label: 'Open' },
  { value: 'urban-uuid', label: 'Urban' },
]

// MOCK : Will get data from API
const soilTypeOptions: Array<{ value: string; label: string }> = [
  { value: 'clay-uuid', label: 'Clay' },
  { value: 'sandy-uuid', label: 'Sandy' },
  { value: 'loam-uuid', label: 'Loam' },
  { value: 'silt-uuid', label: 'Silt' },
  { value: 'peat-uuid', label: 'Peat' },
  { value: 'chalk-uuid', label: 'Chalk' },
  { value: 'laterite-uuid', label: 'Laterite' },
  { value: 'alluvial-uuid', label: 'Alluvial' },
]

const addMatrixRow = () => {
  const tempLandUseId = `temp-lu-${Date.now()}`
  const tempSoilTypeId = `temp-st-${Date.now()}`

  infiltrationCoefficientMatrix.value[tempLandUseId] = {
    name: '',
    matrix: {
      [tempSoilTypeId]: {
        name: '',
        value: 0,
      },
    },
  }
}

const removeMatrixRow = (landUseId: string, soilTypeId: string) => {
  if (infiltrationCoefficientMatrix.value[landUseId]?.matrix[soilTypeId]) {
    delete infiltrationCoefficientMatrix.value[landUseId].matrix[soilTypeId]
  }

  if (Object.keys(infiltrationCoefficientMatrix.value[landUseId]?.matrix || {}).length === 0) {
    delete infiltrationCoefficientMatrix.value[landUseId]
  }
}

const updateMatrixLandUse = (oldLandUseId: string, newLandUseId: string, soilTypeId: string) => {
  if (oldLandUseId === newLandUseId) return

  const soilTypeData = infiltrationCoefficientMatrix.value[oldLandUseId].matrix[soilTypeId]

  if (!infiltrationCoefficientMatrix.value[newLandUseId]) {
    const landUseOption = landUsageOptions.find((opt) => opt.value === newLandUseId)
    infiltrationCoefficientMatrix.value[newLandUseId] = {
      name: landUseOption?.label || '',
      matrix: {},
    }
  }

  infiltrationCoefficientMatrix.value[newLandUseId].matrix[soilTypeId] = soilTypeData

  delete infiltrationCoefficientMatrix.value[oldLandUseId].matrix[soilTypeId]
  if (Object.keys(infiltrationCoefficientMatrix.value[oldLandUseId].matrix).length === 0) {
    delete infiltrationCoefficientMatrix.value[oldLandUseId]
  }
}

const updateMatrixSoilType = (landUseId: string, oldSoilTypeId: string, newSoilTypeId: string) => {
  if (oldSoilTypeId === newSoilTypeId) return

  const soilTypeData = infiltrationCoefficientMatrix.value[landUseId].matrix[oldSoilTypeId]
  const soilTypeOption = soilTypeOptions.find((opt) => opt.value === newSoilTypeId)

  soilTypeData.name = soilTypeOption?.label || ''

  infiltrationCoefficientMatrix.value[landUseId].matrix[newSoilTypeId] = soilTypeData

  delete infiltrationCoefficientMatrix.value[landUseId].matrix[oldSoilTypeId]
}

const submitMatrix = () => {
  console.log(infiltrationCoefficientMatrix)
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
              :icon-size="{
                width: 20,
                height: 20,
              }"
              color="accent"
              size="sm"
              icon-position="start"
              class-name="gap-1"
              as-link
              :to="`/admin-settings/create-soil-type`"
            />
          </div>

          <!-- Soild Type Table -->
          <DataTable
            :data="soilTypeTableData"
            :headers="soilTypeTableHeaders"
            show-pagination
            :current-page="1"
            :total-pages="6"
            :items-per-page="10"
            :total-items="50"
          >
            <template #cell-action="{ row }">
              <div class="flex gap-1 items-center">
                <BaseButton
                  color="outline-warning"
                  icon="pencil"
                  :icon-size="{ width: 17, height: 20 }"
                  class-name="rounded-full px-1.5 py-1 h-fit"
                  title="Edit"
                />
                <BaseButton
                  color="outline-danger"
                  icon="trash"
                  :icon-size="{ width: 17, height: 20 }"
                  class-name="rounded-full px-1.5 py-1 h-fit"
                  title="Delete"
                />
              </div>
            </template>
          </DataTable>
        </template>
      </Card>
    </section>

    <!-- Section : land Usage -->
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
              :icon-size="{
                width: 20,
                height: 20,
              }"
              color="accent"
              size="sm"
              icon-position="start"
              class-name="gap-1"
              as-link
              :to="`/admin-settings/create-land-usage`"
            />
          </div>

          <!-- Soild Type Table -->
          <DataTable
            :data="landUsageTableData"
            :headers="landUsageTableHeaders"
            show-pagination
            :current-page="1"
            :total-pages="6"
            :items-per-page="10"
            :total-items="50"
          >
            <template #cell-action="{ row }">
              <div class="flex gap-1 items-center">
                <BaseButton
                  color="outline-warning"
                  icon="pencil"
                  :icon-size="{ width: 17, height: 20 }"
                  class-name="rounded-full px-1.5 py-1 h-fit"
                  title="Edit"
                />
                <BaseButton
                  color="outline-danger"
                  icon="trash"
                  :icon-size="{ width: 17, height: 20 }"
                  class-name="rounded-full px-1.5 py-1 h-fit"
                  title="Delete"
                />
              </div>
            </template>
          </DataTable>
        </template>
      </Card>
    </section>

    <!-- Section : Matrix -->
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
              type="button"
              :icon-size="{
                width: 20,
                height: 20,
              }"
              color="accent"
              size="sm"
              icon-position="start"
              class-name="gap-1"
              @click="addMatrixRow"
            />
          </div>

          <form @submit.prevent="submitMatrix">
            <!-- Matrix Form -->
            <div
              class="flex flex-col gap-4 mb-4"
              v-for="(landUsageMatrix, uuid) in infiltrationCoefficientMatrix"
              :key="uuid"
            >
              <div
                class="flex gap-3 items-end"
                v-for="(item, index) in landUsageMatrix?.matrix"
                :key="index"
              >
                <LabeledSelect
                  label="Land Use"
                  :required="true"
                  :options="landUsageOptions"
                  option-default="Select Land Use"
                  label-layout="stacked"
                  wrapper-class="form-field flex-1"
                  input-class="w-full"
                  :input-attributes="{ id: `land-use-${uuid}-${index}` }"
                  :model-value="String(uuid)"
                  @update:model-value="
                    (val) => updateMatrixLandUse(String(uuid), val, String(index))
                  "
                />
                <LabeledSelect
                  label="Soil Type"
                  :required="true"
                  :options="soilTypeOptions"
                  option-default="Select Soil Type"
                  label-layout="stacked"
                  wrapper-class="form-field flex-1"
                  input-class="w-full"
                  :input-attributes="{ id: `soil-type-${uuid}-${index}` }"
                  :model-value="String(index)"
                  @update:model-value="
                    (val) => updateMatrixSoilType(String(uuid), String(index), val)
                  "
                />
                <LabeledInput
                  label="Coefficient"
                  :required="true"
                  type="number"
                  label-layout="stacked"
                  wrapper-class="form-field flex-1"
                  input-class="w-full"
                  :input-attributes="{ id: `coefficient-${uuid}-${index}`, step: '0.01' }"
                  v-model="item.value"
                />
                <div class="mb-1">
                  <BaseButton
                    color="outline-danger"
                    icon="trash"
                    :icon-size="{ width: 17, height: 20 }"
                    class-name="rounded-full px-1.5 py-1 h-fit"
                    title="Remove Row"
                    @click="removeMatrixRow(String(uuid), String(index))"
                  />
                </div>
              </div>
            </div>

            <div class="flex justify-end">
              <BaseButton
                label="Submit Matrix"
                icon="check"
                type="submit"
                :icon-size="{
                  width: 20,
                  height: 20,
                }"
                color="accent"
                size="sm"
                icon-position="start"
                class-name="gap-1"
                @click="addMatrixRow"
              />
            </div>
          </form>
        </template>
      </Card>
    </section>
  </div>
</template>
