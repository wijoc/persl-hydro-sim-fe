<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import Card from '@/core/components/molecules/display/Card.vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import CompareMethodView from './CompareMethodView.vue'
import CompareProjectView from './CompareProjectView.vue'

const comparisonType = ref<'method' | 'project'>('method')
const isShowingComparison = ref(false)

const handleShowComparison = () => {
  isShowingComparison.value = true
}

const handleTypeChange = (type: 'method' | 'project') => {
  comparisonType.value = type
  isShowingComparison.value = false
}
</script>

<template>
  <div class="dashboard-content">
    <PageHeader
      title="Comparison Analysis"
      description="Compare simulation methods or different projects"
    />

    <section class="mb-6">
      <Card>
        <template #body>
          <div class="p-6 flex flex-col gap-6">
            <!-- Type Selection -->
            <div>
              <h3 class="text-lg font-bold mb-4">Select Comparison Type</h3>
              <div class="grid grid-cols-2 gap-4">
                <div
                  class="border rounded-lg p-4 cursor-pointer transition-all duration-200"
                  :class="
                    comparisonType === 'method'
                      ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                      : 'border-gray-200 hover:border-primary/50'
                  "
                  @click="handleTypeChange('method')"
                >
                  <div class="flex items-center gap-3 mb-2">
                    <div
                      class="w-4 h-4 rounded-full border-2 flex items-center justify-center"
                      :class="comparisonType === 'method' ? 'border-primary' : 'border-gray-300'"
                    >
                      <div
                        class="w-2 h-2 rounded-full bg-primary"
                        v-if="comparisonType === 'method'"
                      ></div>
                    </div>
                    <h4 class="font-bold text-base">Method Comparison</h4>
                  </div>
                  <p class="text-sm text-gray-500 ml-7">
                    Compare FJ Mock and NRECA methods within a single project
                  </p>
                </div>

                <div
                  class="border rounded-lg p-4 cursor-pointer transition-all duration-200"
                  :class="
                    comparisonType === 'project'
                      ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                      : 'border-gray-200 hover:border-primary/50'
                  "
                  @click="handleTypeChange('project')"
                >
                  <div class="flex items-center gap-3 mb-2">
                    <div
                      class="w-4 h-4 rounded-full border-2 flex items-center justify-center"
                      :class="comparisonType === 'project' ? 'border-primary' : 'border-gray-300'"
                    >
                      <div
                        class="w-2 h-2 rounded-full bg-primary"
                        v-if="comparisonType === 'project'"
                      ></div>
                    </div>
                    <h4 class="font-bold text-base">Project Comparison</h4>
                  </div>
                  <p class="text-sm text-gray-500 ml-7">
                    Compare results between two different projects
                  </p>
                </div>
              </div>
            </div>

            <hr class="border-gray-100" />

            <!-- Configuration -->
            <div>
              <h3 class="text-lg font-bold mb-4">Configuration</h3>

              <!-- Method Comparison Config -->
              <div v-if="comparisonType === 'method'" class="flex gap-4">
                <LabeledSelect
                  label="Basin"
                  label-layout="stacked"
                  wrapper-class="w-1/2"
                  input-class="w-full"
                  option-default="Select Basin"
                  :options="[]"
                />
                <LabeledSelect
                  label="Project"
                  label-layout="stacked"
                  wrapper-class="w-1/2"
                  input-class="w-full"
                  option-default="Select Project"
                  :options="[]"
                />
              </div>

              <!-- Project Comparison Config -->
              <div v-if="comparisonType === 'project'" class="flex flex-col gap-4">
                <div class="flex gap-4 items-center">
                  <LabeledSelect
                    label="Basin"
                    label-layout="stacked"
                    wrapper-class="w-1/3"
                    input-class="w-full"
                    option-default="Select Basin"
                    :options="[]"
                  />
                  <LabeledSelect
                    label="Project 1"
                    label-layout="stacked"
                    wrapper-class="w-1/3"
                    input-class="w-full"
                    option-default="Select First Project"
                    :options="[]"
                  />
                  <div class="w-[5%] flex justify-center mt-6 text-gray-400 font-bold text-lg">
                    VS
                  </div>
                  <LabeledSelect
                    label="Project 2"
                    label-layout="stacked"
                    wrapper-class="w-1/3"
                    input-class="w-full"
                    option-default="Select Second Project (Auto-filtered)"
                    :options="[]"
                  />
                </div>
              </div>
            </div>

            <!-- Action -->
            <div class="flex justify-end mt-2">
              <BaseButton color="primary" label="Show Comparison" @click="handleShowComparison" />
            </div>
          </div>
        </template>
      </Card>
    </section>

    <!-- Results Section -->
    <section v-if="isShowingComparison" class="transition-all duration-500 mt-8">
      <div class="mb-4">
        <h3 class="text-xl font-bold">Comparison Results</h3>
        <p class="text-sm text-gray-500">Detailed analysis of your selected configuration</p>
      </div>
      <hr class="border-gray-200 mb-6" />
      
      <CompareMethodView v-if="comparisonType === 'method'" />
      <CompareProjectView v-else-if="comparisonType === 'project'" />
    </section>
  </div>
</template>
