
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useCatalogStore } from '../stores/catalog'
import ProductCard from '../components/ProductCard.vue'

const catalog = useCatalogStore()

const showFilters = ref(false)
const showSort = ref(false)

const minPrice = ref<number | string>('')
const maxPrice = ref<number | string>('')
const condition = ref('')
const availability = ref('')
const selectedSort = ref('default')

const sortOptions = [
  { value: 'default', label: 'По умолчанию' },
  { value: 'price_asc', label: 'Сначала дешевле' },
  { value: 'price_desc', label: 'Сначала дороже' },
  { value: 'name_asc', label: 'По названию (А–Я)' },
  { value: 'name_desc', label: 'По названию (Я–А)' }
]

onMounted(() => {
  catalog.loadCatalog()
})

function openFilters() {
  minPrice.value = catalog.minPrice ?? ''
  maxPrice.value = catalog.maxPrice ?? ''
  condition.value = catalog.condition
  availability.value = catalog.availability
  showFilters.value = true
}

function applyFilters() {
  catalog.minPrice =
    minPrice.value === '' ? null : Number(minPrice.value)

  catalog.maxPrice =
    maxPrice.value === '' ? null : Number(maxPrice.value)

  catalog.condition = condition.value
  catalog.availability = availability.value

  showFilters.value = false
}

function resetFilters() {
  minPrice.value = ''
  maxPrice.value = ''
  condition.value = ''
  availability.value = ''

  catalog.resetFilters()
}

function openSort() {
  selectedSort.value = catalog.sort
  showSort.value = true
}

function applySort() {
  catalog.sort = selectedSort.value
  showSort.value = false
}
</script>

<template>
  <main class="mobile-page">
    <header class="catalog-header">
      <div class="logo">
        <svg viewBox="0 0 24 24">
          <path d="M3 8l9-5 9 5v9l-9 5-9-5z"/>
          <path d="M3 8l9 5 9-5M12 13v9"/>
        </svg>
        PartCatalog
      </div>

      <div class="search-box">
        <svg viewBox="0 0 24 24">
          <circle cx="10" cy="10" r="6"/>
          <path d="M15 15l6 6"/>
        </svg>

        <input
          v-model="catalog.search"
          placeholder="Поиск деталей"
        />

        <button
          v-if="catalog.search"
          @click="catalog.search = ''"
        >
          ×
        </button>
      </div>
    </header>

    <section class="hero">
      <h1>Найдите нужную деталь</h1>
      <p>
        Сравнивайте характеристики и предложения
        разных поставщиков в одном каталоге.
      </p>
    </section>

    <div class="catalog-controls">
      <h2>Каталог деталей</h2>

      <div class="control-buttons">
        <button
          class="icon-button"
          aria-label="Фильтры"
          @click="openFilters"
        >
          <svg viewBox="0 0 24 24">
            <path d="M4 6h16M7 12h10M10 18h4"/>
            <circle cx="8" cy="6" r="2"/>
            <circle cx="15" cy="12" r="2"/>
          </svg>
        </button>

        <button
          class="icon-button"
          aria-label="Сортировка"
          @click="openSort"
        >
          <svg viewBox="0 0 24 24">
            <path d="M7 20V4l-4 4M7 4l4 4"/>
            <path d="M17 4v16l-4-4M17 20l4-4"/>
          </svg>
        </button>
      </div>
    </div>

    <p v-if="catalog.loading" class="muted">
      Загрузка каталога...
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

    <div v-else>
      <p class="muted">
        Найдено: {{ catalog.visibleProducts.length }}
      </p>

      <div
        v-if="catalog.visibleProducts.length"
        class="product-grid"
      >
        <ProductCard
          v-for="product in catalog.visibleProducts"
          :key="product.id"
          :product="product"
          :price="catalog.lowestPrice(product.id)"
        />
      </div>

      <div v-else class="panel">
        <p>Подходящие детали не найдены.</p>

        <button
          class="outline-button"
          @click="catalog.resetFilters(); catalog.search = ''"
        >
          Сбросить условия
        </button>
      </div>
    </div>

    <Teleport to="body">
      <div
        v-if="showFilters"
        class="overlay"
        @click.self="showFilters = false"
      >
        <section class="dialog">
          <header class="dialog-header">
            <button @click="showFilters = false">×</button>
            <h2>Фильтры</h2>
          </header>

          <h3>Цена, ₽</h3>

          <div class="price-fields">
            <input
              v-model="minPrice"
              type="number"
              min="0"
              class="field"
              placeholder="От"
            />

            <input
              v-model="maxPrice"
              type="number"
              min="0"
              class="field"
              placeholder="До"
            />
          </div>

          <h3>Состояние</h3>

          <label>
            <input v-model="condition" type="radio" value=""/>
            Любое
          </label>

          <label>
            <input v-model="condition" type="radio" value="new"/>
            Новое
          </label>

          <label>
            <input v-model="condition" type="radio" value="used"/>
            Б/у
          </label>

          <h3>Наличие</h3>

          <label>
            <input v-model="availability" type="radio" value=""/>
            Любое
          </label>

          <label>
            <input
              v-model="availability"
              type="radio"
              value="in_stock"
            />
            В наличии
          </label>

          <label>
            <input
              v-model="availability"
              type="radio"
              value="on_order"
            />
            Под заказ
          </label>

          <p
            v-if="minPrice !== '' && maxPrice !== '' &&
              Number(minPrice) > Number(maxPrice)"
            class="text-danger"
          >
            Минимальная цена больше максимальной.
          </p>

          <button
            class="green-button full-width"
            :disabled="(minPrice !== '' && Number(minPrice) < 0) ||
              (maxPrice !== '' && Number(maxPrice) < 0) ||
              (minPrice !== '' && maxPrice !== '' &&
                Number(minPrice) > Number(maxPrice))"
            @click="applyFilters"
          >
            Применить
          </button>

          <button
            class="outline-button full-width"
            @click="resetFilters"
          >
            Сбросить
          </button>
        </section>
      </div>

      <div
        v-if="showSort"
        class="overlay"
        @click.self="showSort = false"
      >
        <section class="dialog">
          <header class="dialog-header">
            <button @click="showSort = false">×</button>
            <h2>Сортировка</h2>
          </header>

          <label
            v-for="option in sortOptions"
            :key="option.value"
          >
            <input
              v-model="selectedSort"
              type="radio"
              :value="option.value"
            />
            {{ option.label }}
          </label>

          <button
            class="green-button full-width"
            @click="applySort"
          >
            Применить
          </button>
        </section>
      </div>
    </Teleport>
  </main>
</template>

<style scoped>
.catalog-header {
  margin-bottom: 16px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 16px;
}

.logo svg {
  width: 30px;
  height: 30px;
  stroke: var(--primary-dark);
  fill: none;
  stroke-width: 1.8;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 10px;
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 12px;
  background: var(--white);
}

.search-box svg {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: var(--primary-dark);
  stroke-width: 2;
}

.search-box input {
  width: 100%;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  font-size: 14px;
}

.search-box button {
  border: none;
  background: transparent;
  color: var(--muted);
}

.hero {
  padding: 20px;
  background: var(--light-green);
  border: 1px solid var(--border);
  border-radius: 12px;
  margin-bottom: 24px;
}

.hero h1 {
  font-size: 23px;
  font-weight: 700;
}

.hero p {
  font-size: 14px;
  color: var(--secondary);
  margin: 0;
}

.catalog-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.catalog-controls h2 {
  font-size: 19px;
  font-weight: 700;
  margin: 0;
}

.control-buttons {
  display: flex;
  gap: 8px;
}

.icon-button {
  display: grid;
  place-items: center;
  width: 37px;
  height: 37px;
  background: var(--white);
  border: 1px solid var(--border);
  border-radius: 12px;
  color: var(--primary-dark);
}

.icon-button svg {
  width: 22px;
  height: 22px;
  stroke: currentColor;
  fill: none;
  stroke-width: 1.7;
  stroke-linecap: round;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

@media (min-width: 900px) {
  .product-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.overlay {
  position: fixed;
  inset: 0;
  z-index: 200;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.dialog {
  width: 100%;
  max-width: 358px;
  max-height: 90dvh;
  overflow-y: auto;
  background: var(--white);
  padding: 20px;
  border-radius: 12px;
}

.dialog-header {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
}

.dialog-header h2 {
  font-size: 19px;
  font-weight: 700;
  margin: 0;
}

.dialog-header button {
  border: none;
  background: transparent;
  font-size: 25px;
  color: var(--muted);
}

.dialog h3 {
  font-size: 15px;
  font-weight: 700;
  margin: 18px 0 10px;
}

.dialog label {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
  font-size: 14px;
}

.dialog input[type="radio"] {
  accent-color: var(--primary-dark);
}

.price-fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.dialog .full-width {
  margin-top: 10px;
}

.green-button:disabled {
  opacity: 0.5;
}
</style>
