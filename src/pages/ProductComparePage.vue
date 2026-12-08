
<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useCatalogStore } from '../stores/catalog'
import { useProductComparisonStore } from '../stores/productComparison'

const catalog = useCatalogStore()
const comparison = useProductComparisonStore()

onMounted(() => {
  if (!catalog.products.length) {
    catalog.loadCatalog()
  }
})

const selectedProducts = computed(() => {
  return catalog.products.filter(product =>
    comparison.contains(product.id)
  )
})

const characteristics = computed(() => {
  const names = selectedProducts.value.flatMap(
    product => Object.keys(product.characteristics)
  )

  return [...new Set(names)]
})

function priceOf(id: string) {
  const offers = catalog.productOffers(id)

  if (!offers.length) return '—'

  return `${Math.min(...offers.map(o => o.price))} ₽`
}

function different(name: string) {
  const values = selectedProducts.value.map(
    product => product.characteristics[name] ?? '—'
  )

  return new Set(values).size > 1
}
</script>

<template>
  <main class="mobile-page">
    <h1 class="page-heading">Сравнение</h1>

    <p v-if="catalog.loading" class="muted">
      Загрузка...
    </p>

    <div v-else-if="catalog.error" class="panel">
      <p>{{ catalog.error }}</p>

      <button
        class="green-button"
        @click="catalog.loadCatalog()"
      >
        Повторить
      </button>
    </div>

    <div
      v-else-if="!selectedProducts.length"
      class="panel empty-state"
    >
      <h2>Список сравнения пуст</h2>

      <p class="muted">
        Добавьте детали из каталога, чтобы
        сравнить их характеристики.
      </p>

      <RouterLink to="/" class="green-button">
        Перейти в каталог
      </RouterLink>
    </div>

    <template v-else>
      <div class="comparison-heading">
        <span class="muted">
          Выбрано: {{ selectedProducts.length }}
        </span>

        <button @click="comparison.clear()">
          Очистить
        </button>
      </div>

      <div class="comparison-scroll">
        <div
          class="comparison-grid"
          :style="{
            gridTemplateColumns:
              `repeat(${selectedProducts.length}, minmax(145px, 1fr))`
          }"
        >
          <article
            v-for="product in selectedProducts"
            :key="product.id"
            class="panel compare-card"
          >
            <button
              class="remove-button"
              @click="comparison.toggle(product.id)"
            >
              ×
            </button>

            <div class="photo">
              <img
                v-if="product.image"
                :src="product.image"
                :alt="product.name"
              />

              <svg v-else viewBox="0 0 80 80">
                <circle cx="40" cy="40" r="28"/>
                <circle cx="40" cy="40" r="13"/>
              </svg>
            </div>

            <h3>{{ product.name }}</h3>

            <strong>{{ priceOf(product.id) }}</strong>

            <RouterLink
              :to="'/product/' + product.id"
              class="outline-button"
            >
              Подробнее
            </RouterLink>
          </article>
        </div>

        <h2 class="section-title">Характеристики</h2>

        <div class="panel characteristic-table">
          <div
            v-for="name in characteristics"
            :key="name"
            class="comparison-row"
            :class="{ different: different(name) }"
          >
            <div class="characteristic-name">
              {{ name }}
            </div>

            <div
              class="comparison-values"
              :style="{
                gridTemplateColumns:
                  `repeat(${selectedProducts.length}, minmax(145px, 1fr))`
              }"
            >
              <span
                v-for="product in selectedProducts"
                :key="product.id"
              >
                {{ product.characteristics[name] ?? '—' }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <RouterLink to="/" class="add-more">
        + Добавить детали
      </RouterLink>
    </template>
  </main>
</template>

<style scoped>
.empty-state {
  text-align: center;
  padding: 28px 16px;
}

.empty-state h2 {
  font-size: 19px;
}

.empty-state a {
  display: inline-block;
  text-decoration: none;
}

.comparison-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.comparison-heading button {
  background: transparent;
  border: none;
  color: var(--primary-dark);
  font-size: 13px;
}

.comparison-scroll {
  overflow-x: auto;
}

.comparison-grid {
  display: grid;
  gap: 10px;
  min-width: min-content;
}

.compare-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 12px;
  text-align: center;
}

.remove-button {
  position: absolute;
  top: 4px;
  right: 8px;
  border: none;
  background: transparent;
  font-size: 23px;
  color: var(--muted);
}

.photo {
  height: 100px;
  width: 100%;
  display: grid;
  place-items: center;
}

.photo img {
  max-width: 100%;
  max-height: 100px;
  object-fit: contain;
}

.photo svg {
  width: 70px;
  stroke: var(--muted);
  fill: none;
  stroke-width: 4;
}

.compare-card h3 {
  font-size: 14px;
  font-weight: 700;
  flex: 1;
}

.compare-card a {
  font-size: 12px;
  text-decoration: none;
  width: 100%;
}

.section-title {
  font-size: 18px;
  font-weight: 700;
  margin: 24px 0 14px;
}

.characteristic-table {
  padding: 0;
  min-width: min-content;
  overflow: hidden;
}

.comparison-row {
  padding: 10px 0;
  border-bottom: 1px solid var(--border);
}

.comparison-row.different {
  background: var(--light-green);
}

.characteristic-name {
  text-align: center;
  font-size: 12px;
  color: var(--secondary);
  margin-bottom: 8px;
}

.comparison-values {
  display: grid;
}

.comparison-values span {
  font-size: 13px;
  padding: 5px;
  text-align: center;
  overflow-wrap: anywhere;
}

.add-more {
  display: block;
  text-align: center;
  color: var(--primary-dark);
  margin-top: 20px;
  text-decoration: none;
}
</style>
