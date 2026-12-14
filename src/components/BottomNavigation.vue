
<script setup lang="ts">
import { useRoute } from 'vue-router'
import { useProductComparisonStore } from '../stores/productComparison'

const route = useRoute()
const comparison = useProductComparisonStore()
</script>

<template>
  <nav class="bottom-navigation">
    <RouterLink
      to="/"
      :class="{
        active: route.path === '/' ||
          route.path.startsWith('/product/')
      }"
    >
      <svg viewBox="0 0 24 24">
        <rect x="3" y="3" width="7" height="7" rx="1"/>
        <rect x="14" y="3" width="7" height="7" rx="1"/>
        <rect x="3" y="14" width="7" height="7" rx="1"/>
        <rect x="14" y="14" width="7" height="7" rx="1"/>
      </svg>
      Каталог
    </RouterLink>

    <RouterLink
      to="/compare"
      :class="{ active: route.path === '/compare' }"
    >
      <span class="icon-wrapper">
        <svg viewBox="0 0 24 24">
          <path d="M4 7h16l-4-4M20 17H4l4 4"/>
        </svg>
        <span
          v-if="comparison.selectedIds.length"
          class="counter"
        >
          {{ comparison.selectedIds.length }}
        </span>
      </span>
      Сравнение
    </RouterLink>

    <RouterLink
      to="/suppliers"
      :class="{
        active: route.path.startsWith('/suppliers')
      }"
    >
      <svg viewBox="0 0 24 24">
        <path d="M3 8l9-5 9 5v12H3z"/>
        <path d="M3 8l9 5 9-5M12 13v7"/>
      </svg>
      Поставщикам
    </RouterLink>

    <RouterLink
      to="/settings"
      :class="{
        active: route.path.startsWith('/settings')
      }"
    >
      <svg viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="3"/>
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.2 2.2M16.9 16.9l2.2 2.2M19.1 4.9L16.9 7.1M7.1 16.9l-2.2 2.2"/>
      </svg>
      Настройки
    </RouterLink>
  </nav>
</template>

<style scoped>
.bottom-navigation {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 560px;
  min-height: 64px;
  padding: 8px 0;
  padding-bottom: max(8px, env(safe-area-inset-bottom));
  background: white;
  border-top: 1px solid var(--border);
  display: flex;
  justify-content: space-around;
  z-index: 100;
}

.bottom-navigation a {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  color: var(--muted);
  text-decoration: none;
  font-size: 12px;
  flex: 1;
}

.bottom-navigation a.active {
  color: var(--primary-dark);
  font-weight: 600;
}

svg {
  width: 24px;
  height: 24px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.7;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.icon-wrapper {
  position: relative;
}

.counter {
  position: absolute;
  right: -10px;
  top: -5px;
  background: var(--primary-dark);
  color: white;
  border-radius: 20px;
  min-width: 17px;
  padding: 1px 4px;
  font-size: 10px;
}
</style>
