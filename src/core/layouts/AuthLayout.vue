<template>
  <!-- Centered card for login, organization and password pages -->
  <div class="min-h-screen flex items-center justify-center bg-background px-4 py-8">
    <div class="w-full max-w-md flex flex-col gap-6">
      <h1 class="text-center text-2xl font-semibold text-primary">HydroSim</h1>
      <div class="card p-6">
        <slot />
      </div>
    </div>
  </div>
</template>
