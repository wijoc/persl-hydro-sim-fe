<script setup lang="ts">
import { ref } from 'vue'
import LabeledSelect from '@/core/components/molecules/form/LabeledSelect.vue'
</script>

<template>
  <section class="card p-2">
    <pre>Test LabeledSelect</pre>
    <LabeledSelect
      :label="'Inline'"
      :options="[
        { value: 1, label: 'Option 1' },
        { value: 2, label: 'Option 2' },
      ]"
    />
    <LabeledSelect
      :options="[
        { label: 'Option 1', value: 1 },
        { label: 'Option 2', value: 2 },
      ]"
      :label="'Stacked'"
      :label-layout="'stacked'"
      :label-class="'font-bold'"
      :option-default="'Select Option'"
    />
  </section>
</template>
