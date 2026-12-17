
<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getProduct, getOffers } from '../services/catalog-db'
import { useProductComparisonStore } from '../stores/productComparison'
import type { Product, Offer } from '../types/product'

const route = useRoute()
const router = useRouter()
const comparison = useProductComparisonStore()

const product = ref<Product | null>(null)
const offers = ref<Offer[]>([])
const loading = ref(true)
const error = ref('')

let requestNumber = 0

async function loadProduct() {
  const currentRequest = ++requestNumber
  loading.value = true
  error.value = ''
  product.value = null
  offers.value = []

  try {
    const id = String(route.params.id)

    const [item, list] = await Promise.all([
      getProduct(id),
      getOffers(id)
    ])

    if (currentRequest !== requestNumber) return

    product.value = item
    offers.value = list

    if (!item) {
      error.value = 'Деталь не найдена'
    }
  } catch (e) {
    if (currentRequest === requestNumber) {
      error.value = 'Не удалось загрузить товар'
      console.error(e)
    }
  } finally {
    if (currentRequest === requestNumber) {
      loading.value = false
    }
  }
}

watch(
  () => route.params.id,
  loadProduct,
  { immediate: true }
)

const minPrice = computed(() => {
  if (!offers.value.length) return null

  return Math.min(
    ...offers.value.map(offer => offer.price)
  )
})

const contact = ref('')

function order(offer: Offer) {
  if (/^https?:\/\//i.test(offer.contact)) {
    window.open(
      offer.contact,
      '_blank',
      'noopener,noreferrer'
    )
  } else {
    contact.value = offer.contact
  }
}
</script>

<template>
  <main class="mobile-page">
    <header class="product-header">
      <button @click="router.push('/')">←</button>

      <h1>Карточка товара</h1>

      <button @click="router.push('/compare')">
        ⇄
      </button>
    </header>

    <p v-if="loading" class="muted">
      Загрузка товара...
    </p>

    <div v-else-if="error" class="panel">
      <p>{{ error }}</p>

      <button
        class="outline-button"
        @click="loadProduct"
      >
        Повторить
      </button>
    </div>

    <template v-else-if="product">
      <section class="panel product-details">
        <div class="product-photo">
          <img
            v-if="product.image"
            :src="product.image"
            :alt="product.name"
          />

          <svg v-else viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="28"/>
            <circle cx="40" cy="40" r="13"/>
            <path d="M40 12v15M40 53v15M12 40h15M53 40h15"/>
          </svg>
        </div>

        <h2>{{ product.name }}</h2>

        <p class="muted">{{ product.description }}</p>

        <p class="price">
          {{
            minPrice === null
              ? 'Нет предложений'
              : `от ${minPrice} ₽`
          }}
        </p>

        <button
          class="outline-button full-width"
          @click="comparison.toggle(product.id)"
        >
          {{
            comparison.contains(product.id)
              ? '✓ Добавлено к сравнению'
              : 'Добавить к сравнению'
          }}
        </button>

        <h3>Характеристики</h3>

        <div
          v-for="(value, name) in product.characteristics"
          :key="name"
          class="characteristic"
        >
          <span>{{ name }}</span>
          <strong>{{ value }}</strong>
        </div>

        <p
          v-if="!Object.keys(product.characteristics).length"
          class="muted"
        >
          Характеристики пока не указаны.
        </p>
      </section>

      <h2 class="section-title">
        Предложения поставщиков
      </h2>

      <p v-if="!offers.length" class="muted">
        Пока нет предложений.
      </p>

      <article
        v-for="offer in offers"
        :key="offer.id"
        class="panel offer"
      >
        <div class="offer-heading">
          <h3>{{ offer.supplierName }}</h3>
          <strong>{{ offer.price }} ₽</strong>
        </div>

        <div class="offer-info">
          <span class="availability">
            {{
              offer.availability === 'in_stock'
                ? 'В наличии'
                : 'Под заказ'
            }}
          </span>

          <span>
            {{
              offer.condition === 'new'
                ? 'Новое'
                : 'Б/у'
            }}
          </span>
        </div>

        <button
          class="green-button full-width"
          @click="order(offer)"
        >
          Заказать
        </button>
      </article>
    </template>

    <Teleport to="body">
      <div
        v-if="contact"
        class="contact-overlay"
        @click.self="contact = ''"
      >
        <section class="panel contact-dialog">
          <h3>Контакты поставщика</h3>
          <p>{{ contact }}</p>

          <button
            class="green-button full-width"
            @click="contact = ''"
          >
            Закрыть
          </button>
        </section>
      </div>
    </Teleport>
  </main>
</template>

<style scoped>
.product-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.product-header h1 {
  font-size: 17px;
  font-weight: 700;
  margin: 0;
}

.product-header button {
  font-size: 25px;
  border: none;
  background: transparent;
  color: var(--primary-dark);
}

.product-photo {
  height: 200px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--background);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
}

.product-photo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.product-photo svg {
  width: 130px;
  height: 130px;
  stroke: var(--muted);
  stroke-width: 3;
  fill: none;
}

.product-details h2 {
  font-size: 22px;
  font-weight: 700;
}

.product-details h3 {
  font-size: 17px;
  font-weight: 700;
  margin: 22px 0 12px;
}

.characteristic {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid var(--border);
  font-size: 13px;
}

.characteristic span {
  color: var(--secondary);
}

.characteristic strong {
  text-align: right;
  overflow-wrap: anywhere;
}

.section-title {
  font-size: 19px;
  font-weight: 700;
  margin: 24px 0 14px;
}

.offer {
  margin-bottom: 12px;
}

.offer-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.offer-heading h3 {
  font-size: 17px;
  font-weight: 700;
  margin: 0;
}

.offer-heading strong {
  font-size: 20px;
}

.offer-info {
  display: flex;
  gap: 10px;
  font-size: 13px;
  color: var(--secondary);
  margin: 12px 0;
}

.availability {
  color: var(--primary-dark);
}

.contact-overlay {
  position: fixed;
  inset: 0;
  z-index: 200;
  background: rgba(0, 0, 0, 0.4);
  display: grid;
  place-items: center;
  padding: 16px;
}

.contact-dialog {
  width: 100%;
  max-width: 358px;
  overflow-wrap: anywhere;
}

.contact-dialog h3 {
  font-size: 18px;
}
</style>
