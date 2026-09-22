<script setup lang="ts">
import BaseButton from '@/core/components/atoms/BaseButton.vue'

interface Props {
  viewTo?: string
  editTo?: string
  showView?: boolean
  showEdit?: boolean
  showDelete?: boolean
  viewTitle?: string
  editTitle?: string
  deleteTitle?: string
}

withDefaults(defineProps<Props>(), {
  viewTo: undefined,
  editTo: undefined,
  showView: true,
  showEdit: true,
  showDelete: true,
  viewTitle: 'View',
  editTitle: 'Edit',
  deleteTitle: 'Delete',
})

const emit = defineEmits<{
  (e: 'view'): void
  (e: 'edit'): void
  (e: 'delete'): void
}>()
</script>

<template>
  <div class="flex gap-1 items-center">
    <slot name="prepend" />

    <BaseButton
      v-if="showView"
      color="accent"
      icon="eye"
      :icon-size="{ width: 17, height: 20 }"
      class-name="rounded-full px-1.5 py-1 h-fit"
      :title="viewTitle"
      :as-link="Boolean(viewTo)"
      :to="viewTo"
      @click="!viewTo ? emit('view') : undefined"
    />

    <BaseButton
      v-if="showEdit"
      color="outline-warning"
      icon="pencil"
      :icon-size="{ width: 17, height: 20 }"
      class-name="rounded-full px-1.5 py-1 h-fit"
      :title="editTitle"
      :as-link="Boolean(editTo)"
      :to="editTo"
      @click="!editTo ? emit('edit') : undefined"
    />

    <BaseButton
      v-if="showDelete"
      color="outline-danger"
      icon="trash"
      :icon-size="{ width: 17, height: 20 }"
      class-name="rounded-full px-1.5 py-1 h-fit"
      :title="deleteTitle"
      @click="emit('delete')"
    />

    <slot name="append" />
  </div>
</template>
