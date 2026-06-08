<script setup lang="ts">
import { computed, useSlots } from 'vue'

interface Props {
  title: string
  description?: string
  pageTitleClass?: string
}

const props = defineProps<Props>()

const slots = useSlots()

const hasIcon = computed(() => !!slots.icon)
const hasMeta = computed(() => !!slots.meta)
const titleWrapperClasses = computed(() =>
  props.pageTitleClass ? `${props.pageTitleClass} page-header-title` : 'page-header-title',
)
const descriptionClasses = computed(() => 'page-header-description')
const actionWrapperClasses = computed(() => 'page-header-actions')
</script>

<template>
  <div class="page-header">
    <div class="page-header-information">
      <!-- Optional icon accent box -->
      <div v-if="hasIcon" class="page-header-icon">
        <slot name="icon" />
      </div>

      <div :class="titleWrapperClasses">
        <h1>{{ title }}</h1>
        <p v-if="description" :class="descriptionClasses">{{ description }}</p>
        <!-- Optional meta slot: location, badges, timestamps, etc. -->
        <div v-if="hasMeta" class="page-header-meta">
          <slot name="meta" />
        </div>
      </div>
    </div>

    <div :class="actionWrapperClasses">
      <slot name="actions" />
    </div>
  </div>
</template>
