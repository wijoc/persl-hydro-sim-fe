<script setup lang="ts">
import { reactive } from 'vue'
import type { BasinForm } from '@/modules/basin/types/basin'
import BasinNavigation from '@/modules/basin/components/organism/BasinNavigation.vue'
import PageHeader from '@/core/components/molecules/page/PageHeader.vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import BaseIcon from '@/core/components/atoms/BaseIcon.vue'
import BaseBadge from '@/core/components/atoms/BaseBadge.vue'
import Card from '@/core/components/molecules/display/Card.vue'

const form = reactive<BasinForm>({
  name: '',
  description: '',
  country: '',
  region: '',
  river: '',
  centerLatitude: '',
  centerLongitude: '',
  areaM2: '',
  avgElevation: '',
  slopePercent: '',
  soilType: '',
  polygons: [],
  baseParameters: {
    infiltrationCoefficient: 0,
    runoffCoefficient: 0,
    soilMoistureCapacity: 0,
    baseflowFactor: 0,
    exposedSurfaceFactor: 0,
  },
  status: 'active',
})
</script>

<template>
  <div class="dashboard-content">
    <BasinNavigation />

    <PageHeader title="Basin Edit" description="This is Page Description" page-title-class="gap-1">
      <!-- Optional: icon accent box -->
      <template #icon>
        <div class="bg-accent text-primary rounded p-2 flex items-center justify-center">
          <BaseIcon name="location" :size="60" />
        </div>
      </template>

      <!-- Optional: extra metadata below the description -->
      <template #meta>
        <p>Basin Location</p>
        <div class="flex gap-1">
          <BaseBadge variant="primary" text="Active" />
          <p>Last Updated : yyyy-mm-dd Z</p>
        </div>
      </template>

      <!-- Actions slot -->
      <template #actions>
        <BaseButton label="Back" icon="chevron-left" :as-link="true" :to="'/basin'" />
      </template>
    </PageHeader>

    <!-- Section -->
    <section>
      <Card>
        <template #body> </template>
      </Card>
    </section>
  </div>
</template>
