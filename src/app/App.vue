
<script setup lang="ts">
import { useRoute } from 'vue-router'
import BottomNavigation from '../components/BottomNavigation.vue'

const route = useRoute()
</script>

<template>
  <div class="app-shell">
    <RouterView />

    <BottomNavigation
      v-if="route.path !== '/text-compare'"
    />
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100dvh;
}
</style>
