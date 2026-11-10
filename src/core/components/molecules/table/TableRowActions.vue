<script setup lang="ts">
import BaseButton from '@/core/components/atoms/BaseButton.vue'

interface Props {
  viewTo?: string
  editTo?: string
  showView?: boolean
  showEdit?: boolean
  showDelete?: boolean
  editDisabled?: boolean
  deleteDisabled?: boolean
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
  editDisabled: false,
  deleteDisabled: false,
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

    <!-- Edit and delete can be disabled. The tooltip sits on a wrapper span because some
         browsers don't show a disabled button's tooltip. The disabled button ignores the
         mouse (pointer-events-none), so the span gets the hover and the button doesn't
         light up like it can be clicked -->
    <span
      v-if="showEdit"
      class="inline-flex"
      :class="{ 'cursor-not-allowed': editDisabled }"
      :title="editTitle"
    >
      <BaseButton
        color="outline-warning"
        icon="pencil"
        :icon-size="{ width: 17, height: 20 }"
        :class-name="`rounded-full px-1.5 py-1 h-fit ${editDisabled ? 'pointer-events-none' : ''}`"
        :as-link="Boolean(editTo) && !editDisabled"
        :to="editTo"
        :disabled="editDisabled"
        @click="!editTo ? emit('edit') : undefined"
      />
    </span>

    <span
      v-if="showDelete"
      class="inline-flex"
      :class="{ 'cursor-not-allowed': deleteDisabled }"
      :title="deleteTitle"
    >
      <BaseButton
        color="outline-danger"
        icon="trash"
        :icon-size="{ width: 17, height: 20 }"
        :class-name="`rounded-full px-1.5 py-1 h-fit ${deleteDisabled ? 'pointer-events-none' : ''}`"
        :disabled="deleteDisabled"
        @click="emit('delete')"
      />
    </span>

    <slot name="append" />
  </div>
</template>
