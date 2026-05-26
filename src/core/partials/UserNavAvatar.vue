<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  avatarUrl?: string
  name?: string
  role?: string
}

const props = withDefaults(defineProps<Props>(), {
  avatarUrl: 'https://ui-avatars.com/api/?name=',
  name: 'John Doe',
  role: 'Administrator',
})

computed<string>(() => {
  return props.name
    .split(' ')
    .map((n) => n[0])
    .join('')
})

const setAvatarUrl = computed<string>(() => {
  return props.avatarUrl + props.name
})
</script>

<template>
  <!-- Avatar -->
  <div class="flex justify-center items-center">
    <img :src="setAvatarUrl" :alt="name" id="avatar-btn" class="navbar-user object-cover" />
  </div>
</template>
