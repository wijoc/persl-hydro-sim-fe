<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  name:
    | 'plus'
    | 'minus'
    | 'search'
    | 'show'
    | 'edit'
    | 'pencil'
    | 'delete'
    | 'trash'
    | 'location'
    | 'project'
    | 'water'
    | 'horizontal'
    | 'eye'
    | 'detail'
    | 'caret-left'
    | 'caret-right'
    | 'filter'
    | 'save'
  className?: string
  width?: number
  height?: number
}

const props = withDefaults(defineProps<Props>(), {
  width: 24,
  height: 24,
})

const tagClasses = computed(() => `${props.className}`)
</script>

<template>
  <svg
    v-if="name === 'plus'"
    xmlns="http://www.w3.org/2000/svg"
    :class="tagClasses"
    :width="width"
    :height="height"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
  </svg>

  <svg
    v-else-if="name === 'minus'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path d="M3 11h18v2H3z"></path>
  </svg>

  <svg
    v-else-if="name === 'search'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="M18 10c0-4.41-3.59-8-8-8s-8 3.59-8 8 3.59 8 8 8c1.85 0 3.54-.63 4.9-1.69l5.1 5.1L21.41 20l-5.1-5.1A8 8 0 0 0 18 10M4 10c0-3.31 2.69-6 6-6s6 2.69 6 6-2.69 6-6 6-6-2.69-6-6"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'show'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path d="M11 11h2v6h-2zm0-4h2v2h-2z"></path>
    <path
      d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2m0 16H5V5h14z"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'edit' || name === 'pencil'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="m17.71 7.29-3-3a.996.996 0 0 0-1.41 0l-11.01 11A1 1 0 0 0 2 16v3c0 .55.45 1 1 1h3c.27 0 .52-.11.71-.29l11-11a.996.996 0 0 0 0-1.41ZM5.59 18H4v-1.59l7.5-7.5 1.59 1.59zm8.91-8.91L12.91 7.5 14 6.41 15.59 8zM11 18h11v2H11z"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'delete' || name === 'trash'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="M17 6V4c0-1.1-.9-2-2-2H9c-1.1 0-2 .9-2 2v2H2v2h2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8h2V6zM9 4h6v2H9zM6 20V8h12v12z"
    ></path>
    <path d="M9 10h2v8H9zm4 0h2v8h-2z"></path>
  </svg>

  <svg
    v-else-if="name === 'location'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="M16 10c0-2.21-1.79-4-4-4s-4 1.79-4 4 1.79 4 4 4 4-1.79 4-4m-6 0c0-1.1.9-2 2-2s2 .9 2 2-.9 2-2 2-2-.9-2-2"
    ></path>
    <path
      d="M11.42 21.81c.17.12.38.19.58.19s.41-.06.58-.19c.3-.22 7.45-5.37 7.42-11.82 0-4.41-3.59-8-8-8s-8 3.59-8 8c-.03 6.44 7.12 11.6 7.42 11.82M12 4c3.31 0 6 2.69 6 6 .02 4.44-4.39 8.43-6 9.74-1.61-1.31-6.02-5.29-6-9.74 0-3.31 2.69-6 6-6"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'project'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="M20 4h-8.59L10 2.59C9.62 2.21 9.12 2 8.59 2H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2m0 14H4V6h10v2h2V6h4z"
    ></path>
    <path d="M14 10v6h4V8h-2v2zm3 3v2h-2v-2z"></path>
  </svg>

  <svg
    v-else-if="name === 'water'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="M18 5c-1.42 0-2.16.75-2.71 1.29-.49.49-.73.71-1.3.71s-.8-.22-1.29-.71C12.15 5.74 11.41 5 9.99 5s-2.16.75-2.71 1.29c-.49.49-.73.71-1.29.71s-.8-.22-1.29-.71C4.15 5.74 3.41 5 1.99 5v2c.56 0 .8.22 1.29.71C3.83 8.26 4.57 9 5.99 9s2.16-.75 2.71-1.29c.49-.49.73-.71 1.29-.71s.8.22 1.29.71c.55.55 1.29 1.29 2.71 1.29s2.16-.75 2.71-1.29c.49-.49.73-.71 1.3-.71s.8.22 1.3.71c.55.55 1.29 1.29 2.71 1.29V7c-.56 0-.8-.22-1.3-.71C20.16 5.74 19.42 5 18 5m0 5c-1.42 0-2.16.75-2.71 1.29-.49.49-.73.71-1.3.71s-.8-.22-1.29-.71c-.55-.55-1.29-1.29-2.71-1.29s-2.16.75-2.71 1.29c-.49.49-.73.71-1.29.71s-.8-.22-1.29-.71C4.15 10.74 3.41 10 1.99 10v2c.56 0 .8.22 1.29.71.55.55 1.29 1.29 2.71 1.29s2.16-.75 2.71-1.29c.49-.49.73-.71 1.29-.71s.8.22 1.29.71c.55.55 1.29 1.29 2.71 1.29s2.16-.75 2.71-1.29c.49-.49.73-.71 1.3-.71s.8.22 1.3.71c.55.55 1.29 1.29 2.71 1.29v-2c-.56 0-.8-.22-1.3-.71C20.16 10.74 19.42 10 18 10m0 5c-1.42 0-2.16.75-2.71 1.29-.49.49-.73.71-1.3.71s-.8-.22-1.29-.71c-.55-.55-1.29-1.29-2.71-1.29s-2.16.75-2.71 1.29c-.49.49-.73.71-1.29.71s-.8-.22-1.29-.71C4.15 15.74 3.41 15 1.99 15v2c.56 0 .8.22 1.29.71.55.55 1.29 1.29 2.71 1.29s2.16-.75 2.71-1.29c.49-.49.73-.71 1.29-.71s.8.22 1.29.71c.55.55 1.29 1.29 2.71 1.29s2.16-.75 2.71-1.29c.49-.49.73-.71 1.3-.71s.8.22 1.3.71c.55.54 1.29 1.29 2.71 1.29v-2c-.56 0-.8-.22-1.3-.71C20.16 15.74 19.42 15 18 15"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'horizontal-distribute-center'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="M11 8c0-.55-.45-1-1-1H9V2H7v5H6c-.55 0-1 .45-1 1v8c0 .55.45 1 1 1h1v5h2v-5h1c.55 0 1-.45 1-1zm-2 7H7V9h2zM19 5c0-.55-.45-1-1-1h-1V2h-2v2h-1c-.55 0-1 .45-1 1v14c0 .55.45 1 1 1h1v2h2v-2h1c.55 0 1-.45 1-1zm-2 13h-2V6h2z"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'eye' || name === 'detail'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path d="M12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6"></path>
    <path
      d="M12 19c7.63 0 9.93-6.62 9.95-6.68.07-.21.07-.43 0-.63-.02-.07-2.32-6.68-9.95-6.68s-9.93 6.61-9.95 6.67c-.07.21-.07.43 0 .63.02.07 2.32 6.68 9.95 6.68Zm0-12c5.35 0 7.42 3.85 7.93 5-.5 1.16-2.58 5-7.93 5s-7.42-3.84-7.93-5c.5-1.16 2.58-5 7.93-5"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'caret-right'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="M8 6.65v10.69c0 .64.76.99 1.24.56l6.11-5.35c.34-.3.34-.83 0-1.13L9.24 6.07C8.76 5.65 8 5.99 8 6.63Z"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'caret-left'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="m14.76 6.09-6.11 5.35c-.34.3-.34.83 0 1.13l6.11 5.35c.48.42 1.24.08 1.24-.56V6.65c0-.64-.76-.99-1.24-.56"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'filter'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="M20 2H4c-.55 0-1 .45-1 1v2c0 .22.07.43.2.6L9 13.33V21a1 1 0 0 0 1 1c.15 0 .31-.04.45-.11l4-2A1 1 0 0 0 15 19v-5.67l5.8-7.73c.13-.17.2-.38.2-.6V3c0-.55-.45-1-1-1m-1 2.67-5.8 7.73c-.13.17-.2.38-.2.6v5.38l-2 1V13c0-.22-.07-.43-.2-.6L5 4.67V4h14z"
    ></path>
  </svg>

  <svg
    v-else-if="name === 'save'"
    :class="tagClasses"
    xmlns="http://www.w3.org/2000/svg"
    :width="width"
    :height="height"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <!--Boxicons v3.0.8 https://boxicons.com | License  https://docs.boxicons.com/free-->
    <path
      d="M5 21h14c1.1 0 2-.9 2-2V8c0-.27-.11-.52-.29-.71l-4-4A1 1 0 0 0 16 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2m10-2H9v-5h6zM11 5h2v2h-2zM5 5h2v4h8V5h.59L19 8.41V19h-2v-5c0-1.1-.9-2-2-2H9c-1.1 0-2 .9-2 2v5H5z"
    ></path>
  </svg>
</template>
