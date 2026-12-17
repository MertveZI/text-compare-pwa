
<script setup lang="ts">
import { useRoute } from 'vue-router'
import BottomNavigation from '../components/BottomNavigation.vue'

const route = useRoute()
</script>

<template>
  <div class="app-shell">
    <RouterView v-slot="{ Component }">
      <Transition name="page" mode="out-in">
        <component :is="Component" />
      </Transition>
    </RouterView>

    <BottomNavigation
      v-if="route.path !== '/text-compare'"
    />
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100dvh;
}

/* Смена страниц: лёгкий вход снизу и выход вверх, без задержек */
.page-enter-active,
.page-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.page-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.page-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
