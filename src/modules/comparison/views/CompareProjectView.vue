<script setup lang="ts">
import DataTable from '@/core/components/organisms/DataTable.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'
import Card from '@/core/components/molecules/display/Card.vue'

const tableHeaders = [
  { text: 'Month', key: 'month' },
  { text: 'Observed', key: 'observed' },
  { text: 'Project 1 - FJ Mock (m³/s)', key: 'p1FjMock' },
  { text: 'Project 1 - NRECA (m³/s)', key: 'p1Nreca' },
  { text: 'Project 2 - NRECA (m³/s)', key: 'p2Nreca' },
  { text: 'Best Diff', key: 'bestDiff' },
]

const tableData = [
  { month: 'Jan', observed: 85, p1FjMock: 82, p1Nreca: 84, p2Nreca: 88, bestDiff: 1 },
  { month: 'Feb', observed: 72, p1FjMock: 70, p1Nreca: 71, p2Nreca: 74, bestDiff: 1 },
  { month: 'Mar', observed: 115, p1FjMock: 112, p1Nreca: 114, p2Nreca: 118, bestDiff: 1 },
  { month: 'Apr', observed: 145, p1FjMock: 142, p1Nreca: 143, p2Nreca: 148, bestDiff: 2 },
  { month: 'May', observed: 185, p1FjMock: 180, p1Nreca: 182, p2Nreca: 190, bestDiff: 3 },
  { month: 'Jun', observed: 245, p1FjMock: 240, p1Nreca: 242, p2Nreca: 250, bestDiff: 3 },
  { month: 'Jul', observed: 290, p1FjMock: 285, p1Nreca: 288, p2Nreca: 295, bestDiff: 2 },
  { month: 'Aug', observed: 265, p1FjMock: 260, p1Nreca: 262, p2Nreca: 270, bestDiff: 3 },
  { month: 'Sep', observed: 175, p1FjMock: 172, p1Nreca: 173, p2Nreca: 178, bestDiff: 2 },
  { month: 'Oct', observed: 105, p1FjMock: 102, p1Nreca: 104, p2Nreca: 108, bestDiff: 1 },
  { month: 'Nov', observed: 78, p1FjMock: 75, p1Nreca: 77, p2Nreca: 81, bestDiff: 1 },
  { month: 'Dec', observed: 68, p1FjMock: 65, p1Nreca: 67, p2Nreca: 71, bestDiff: 1 },
]
</script>

<template>
  <div class="flex flex-col gap-6">
    <!-- Overall Comparison -->
    <section class="flex gap-4 justify-between items-stretch">
      <!-- Project 1 FJ Mock -->
      <Card :class-name="'w-1/4 flex-1 p-2 border border-primary'">
        <template #body>
          <div class="flex flex-col gap-4">
            <div class="flex flex-col">
              <h3 class="text-sm text-gray-500">Project 1</h3>
              <h3 class="font-bold">FJ Mock</h3>
              <div class="mt-2">
                <BaseBadge variant="success" text="Best Fit" />
              </div>
            </div>
            <div class="flex flex-col gap-2">
              <div class="flex justify-between items-center gap-1">
                <span>RMSE</span>
                <span class="mr-2 font-medium">9.8</span>
              </div>
              <div class="flex justify-between items-center gap-1">
                <span>NSE</span>
                <span class="mr-2 font-medium">0.91</span>
              </div>
            </div>
          </div>
        </template>
      </Card>
      
      <!-- Project 1 NRECA -->
      <Card :class-name="'w-1/4 flex-1 p-2 border border-gray-200'">
        <template #body>
          <div class="flex flex-col gap-4">
            <div class="flex flex-col">
              <h3 class="text-sm text-gray-500">Project 1</h3>
              <h3 class="font-bold">NRECA</h3>
            </div>
            <div class="flex flex-col gap-2 mt-7">
              <div class="flex justify-between items-center gap-1">
                <span>RMSE</span>
                <span class="mr-2 font-medium">10.5</span>
              </div>
              <div class="flex justify-between items-center gap-1">
                <span>NSE</span>
                <span class="mr-2 font-medium">0.89</span>
              </div>
            </div>
          </div>
        </template>
      </Card>

      <!-- Project 2 NRECA -->
      <Card :class-name="'w-1/4 flex-1 p-2 border border-warning'">
        <template #body>
          <div class="flex flex-col gap-4">
            <div class="flex flex-col">
              <h3 class="text-sm text-gray-500">Project 2</h3>
              <h3 class="font-bold">NRECA</h3>
            </div>
            <div class="flex flex-col gap-2 mt-7">
              <div class="flex justify-between items-center gap-1">
                <span>RMSE</span>
                <span class="mr-2 font-medium">11.5</span>
              </div>
              <div class="flex justify-between items-center gap-1">
                <span>NSE</span>
                <span class="mr-2 font-medium">0.87</span>
              </div>
            </div>
          </div>
        </template>
      </Card>
      
      <!-- Analytics -->
      <Card :class-name="'w-1/4 flex-1 p-2 bg-info border border-info'" :body-color="'info'">
        <template #body>
          <div class="flex flex-col gap-4">
            <div class="flex justify-between">
              <h3 class="font-bold">Analytics</h3>
            </div>
            <div class="font-light text-sm">
              <p>Project 1 (<span class="font-medium">FJ Mock</span>) is the most accurate simulation across all available methods.</p>
            </div>
          </div>
        </template>
      </Card>
    </section>

    <!-- Discharge Comparison : Line Chart -->
    <section>
      <Card>
        <template #body>
          <div class="flex flex-col items-center justify-center p-8 bg-gray-50 border border-dashed border-gray-200 rounded-lg text-gray-500">
            <div class="w-12 h-12 mb-3 bg-gray-200 rounded-full flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-400"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>
            </div>
            <h4 class="font-medium">Discharge Comparison Line Chart</h4>
            <p class="text-sm">Chart visualization comparing discharge between projects will appear here</p>
          </div>
        </template>
      </Card>
    </section>

    <!-- Detailed Comparison : Table -->
    <DataTable :data="tableData" :headers="tableHeaders" />
  </div>
</template>
