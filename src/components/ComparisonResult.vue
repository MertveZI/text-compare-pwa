<template>
  <div class="card mb-3">
    <div class="card-header bg-primary text-white">
      <h5 class="mb-0">Сводка различий</h5>
    </div>
    <div class="card-body">
      <p v-if="!summary" class="text-muted">Результат сравнения появится здесь.</p>
      <div v-else class="result-text">{{ summary }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  summary?: string | null
}>()
</script>

<style scoped>
.result-text {
  white-space: pre-wrap;
}
</style>
