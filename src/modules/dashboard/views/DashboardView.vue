<script setup lang="ts">
import { computed, ref } from 'vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import SummaryWidgetCard from '@/core/components/molecules/display/SummaryWidgetCard.vue'

interface props {
  title: string
  description?: string
}

const props = withDefaults(defineProps<props>(), {
  title: 'Dashboard',
  description: 'Overview of the dashboard',
})

const summaryWidgetCardGroup = [
  {
    title: 'Total Basins',
    variant: 'accent',
    icon: 'location',
    class: 'w-3/12',
  },
  {
    title: 'Active Project',
    variant: 'info',
    icon: 'project',
    class: 'w-3/12',
  },
  {
    title: 'Peak Discharge',
    variant: 'accent',
    icon: 'water',
    class: 'w-3/12',
  },
  {
    title: 'Avg Calibration',
    variant: 'warning',
    icon: 'horizontal-distribute-center',
    class: 'w-3/12',
  },
]
</script>

<template>
  <div class="dashboard-content">
    <PageHeader :title="title" :description="description"> </PageHeader>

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
          <p>50</p>
        </template>
        <template #description>
          <p class="font-light text-sm">Total number of river basins</p>
        </template>
      </SummaryWidgetCard>
    </section>
  </div>
</template>
