<script setup lang="ts">
import { computed, ref } from 'vue'
import BaseButton from '@/core/components/atoms/BaseButton.vue'
import GroupedInput from '@/core/components/molecules/GroupedInput.vue'

const search = ref('')

const attributes = computed(() => {
  return {
    id: 'search-id',
    type: 'text',
    placeholder: 'Search...',
    disabled: false,
    readonly: false,
  }
})

const size = computed(() => {
  return 'md'
})

const icon = computed(() => {
  return 'plus'
})
</script>

<template>
  <div class="dashboard-content">
    <h1>Dashboard</h1>

    <BaseButton label="primary" colour="primary" type="button" icon="plus" icon-position="end" />
    <BaseButton label="secondary" colour="secondary" type="button" />
    <BaseButton label="danger" colour="danger" type="button" />
    <BaseButton label="warning" colour="warning" type="button" />
    <BaseButton label="info" colour="info" type="button" />
    <BaseButton label="success" colour="success" type="button" />
    <BaseButton label="accent" colour="accent" type="button" />
    <BaseButton label="outline-primary" colour="outline-primary" type="button" />
    <BaseButton label="outline-secondary" colour="outline-secondary" type="button" />
    <BaseButton label="outline-danger" colour="outline-danger" type="button" />
    <BaseButton label="outline-warning" colour="outline-warning" type="button" />
    <BaseButton label="outline-info" colour="outline-info" type="button" />
    <BaseButton label="outline-success" colour="outline-success" type="button" />

    <br />

    <GroupedInput
      v-model="search"
      :size="size"
      :icon="icon"
      :icon-position="'start'"
      :attributes="attributes"
    />
  </div>
</template>
