<script setup lang="ts">
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import BaseSelect from '@/core/components/atoms/BaseSelect.vue'
import DataTable from '@/core/components/organisms/DataTable.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'
import Card from '@/core/components/molecules/display/Card.vue'

interface props {
  title: string
  description?: string
}

const props = withDefaults(defineProps<props>(), {
  title: 'Project Management',
  description: 'Manage simulation project and configurations',
})

const tableHeaders = [
  { text: 'Month', key: 'month' },
  { text: 'Obeserved', key: 'observed' },
  { text: 'FJ Mock (m³/s)', key: 'fjMock' },
  { text: 'NRECA (m³/s)', key: 'nreca' },
  { text: 'Difference', key: 'difference' },
  { text: 'Deviation (%)', key: 'deviation' },
]

const tableData = [
  {
    month: 'Jan',
    observed: 85,
    fjMock: 82,
    nreca: 88,
    difference: 3,
    deviation: '3.5%',
  },
  {
    month: 'Feb',
    observed: 72,
    fjMock: 70,
    nreca: 74,
    difference: 2,
    deviation: '2.8%',
  },
  {
    month: 'Mar',
    observed: 115,
    fjMock: 112,
    nreca: 118,
    difference: 3,
    deviation: '2.6%',
  },
  {
    month: 'Apr',
    observed: 145,
    fjMock: 142,
    nreca: 148,
    difference: 3,
    deviation: '2.1%',
  },
  {
    month: 'May',
    observed: 185,
    fjMock: 180,
    nreca: 190,
    difference: 5,
    deviation: '2.7%',
  },
  {
    month: 'Jun',
    observed: 245,
    fjMock: 240,
    nreca: 250,
    difference: 5,
    deviation: '2.0%',
  },
  {
    month: 'Jul',
    observed: 290,
    fjMock: 285,
    nreca: 295,
    difference: 5,
    deviation: '1.7%',
  },
  {
    month: 'Aug',
    observed: 265,
    fjMock: 260,
    nreca: 270,
    difference: 5,
    deviation: '1.9%',
  },
  {
    month: 'Sep',
    observed: 175,
    fjMock: 172,
    nreca: 178,
    difference: 3,
    deviation: '1.7%',
  },
  {
    month: 'Oct',
    observed: 105,
    fjMock: 102,
    nreca: 108,
    difference: 3,
    deviation: '2.9%',
  },
  {
    month: 'Nov',
    observed: 78,
    fjMock: 75,
    nreca: 81,
    difference: 3,
    deviation: '3.8%',
  },
  {
    month: 'Dec',
    observed: 68,
    fjMock: 65,
    nreca: 71,
    difference: 3,
    deviation: '4.4%',
  },
]
</script>

<template>
  <div class="dashboard-content">
    <PageHeader :title="props.title" :description="props.description" />

    <!-- Filter Section -->
    <section class="">
      <Card>
        <template #body>
          <div class="flex gap-4 justify-between items-center px-4 py-3 py-2">
            <div class="flex flex-col gap-2 w-4/12">
              <label class="text-sm font-bold">Basin</label>
              <BaseSelect
                :attributes="{ placeholder: 'All' }"
                :option-default="'Select Basin'"
                :class-name="'w-full'"
              />
            </div>
            <div class="flex flex-col gap-2 w-4/12">
              <label class="text-sm font-bold">Project</label>
              <BaseSelect
                :attributes="{ placeholder: 'All' }"
                :option-default="'Select Project'"
                :class-name="'w-full'"
              />
            </div>
            <div class="flex flex-col gap-2 w-4/12">
              <label class="text-sm font-bold">Periode</label>
              <BaseSelect
                :attributes="{ placeholder: 'All' }"
                :option-default="'2026'"
                :class-name="'w-full'"
              />
            </div>
          </div>
        </template>
      </Card>
    </section>

    <!-- Overall Comparison -->
    <section class="flex gap-4 justify-between items-stretch">
      <Card :class-name="'w-4/12 flex-1 p-2 border border-primary'">
        <template #body>
          <div class="flex flex-col gap-4">
            <div class="flex justify-between">
              <h3>FJ Mock Method</h3>
              <BaseBadge variant="success" text="Better" />
            </div>
            <div class="flex flex-col gap-2">
              <div class="flex justify-between items-center gap-1">
                <span>RMSE</span>
                <div>
                  <span class="mr-2">100 m³/s</span>
                  <BaseBadge variant="success" text="22% Lower" />
                </div>
              </div>
              <div class="flex justify-between items-center gap-1">
                <span>NSE</span>
                <div>
                  <span class="mr-2">0.89</span>
                  <BaseBadge variant="success" text="0.04 Higher" />
                </div>
              </div>
              <div class="flex justify-between items-center gap-1">
                <span>MAE</span>
                <div>
                  <span class="mr-2">2.8 m³/s</span>
                  <BaseBadge variant="success" text="0.7% Lower" />
                </div>
              </div>
            </div>
          </div>
        </template>
      </Card>
      <Card :class-name="'w-4/12 flex-1 p-2 border border-warning'">
        <template #body>
          <div class="flex flex-col gap-4">
            <div class="flex justify-between">
              <h3>NRECA Method</h3>
            </div>
            <div class="flex flex-col gap-2">
              <div class="flex justify-between items-center gap-1">
                <span>RMSE</span>
                <div>
                  <span class="mr-2">4.1 m³/s</span>
                </div>
              </div>
              <div class="flex justify-between items-center gap-1">
                <span>NSE</span>
                <div>
                  <span class="mr-2">0.85</span>
                </div>
              </div>
              <div class="flex justify-between items-center gap-1">
                <span>MAE</span>
                <div>
                  <span class="mr-2">3.5 m³/s</span>
                </div>
              </div>
            </div>
          </div>
        </template>
      </Card>
      <Card :class-name="'w-4/12 flex-1 p-2 bg-info border border-info'" :body-color="'info'">
        <template #body>
          <div class="flex flex-col gap-4">
            <div class="flex justify-between">
              <h3>Analytics</h3>
            </div>
            <div class="font-light">
              <p>FJ Mock performs <span class="font-medium">4.5% better</span> in this basin</p>
              <p>Both methods show good accuracy (<span class="font-medium">NSE >0.8</span>)</p>
              <p>Deviation peaks during <span class="font-medium">high-flow</span> months</p>
            </div>
          </div>
        </template>
      </Card>
    </section>

    <!-- Discharge Comparison : Line Chart -->

    <!-- Method Deviation : Bar Chart -->

    <!-- Detailed Comparison : Table -->
    <DataTable :data="tableData" :headers="tableHeaders" />
  </div>
</template>
