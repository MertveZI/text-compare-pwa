
<script setup lang="ts">
import type { Product } from '../types/product'
import { useProductComparisonStore } from '../stores/productComparison'

defineProps<{
  product: Product
  price: number | null
}>()

const comparison = useProductComparisonStore()
</script>

<template>
  <article class="product-card">
    <RouterLink
      :to="'/product/' + product.id"
      class="product-image"
    >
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
    </RouterLink>

    <h3>{{ product.name }}</h3>

    <p class="description">
      {{ product.description }}
    </p>

    <div class="price">
      {{ price === null ? 'Нет предложений' : `от ${price} ₽` }}
    </div>

    <RouterLink
      :to="'/product/' + product.id"
      class="green-button details-button"
    >
      Сравнить цены
    </RouterLink>

    <button
      class="comparison-button"
      @click="comparison.toggle(product.id)"
    >
      {{
        comparison.contains(product.id)
          ? '✓ В сравнении'
          : '+ К сравнению'
      }}
    </button>
  </article>
</template>

<style scoped>
.product-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  background: var(--white);
  padding: 12px;
  border: 1px solid var(--border);
  border-radius: 12px;
  transition: transform 0.15s ease, box-shadow 0.15s ease,
    border-color 0.15s ease;
}

@media (hover: hover) {
  .product-card:hover {
    transform: translateY(-3px);
    border-color: var(--primary);
    box-shadow: 0 6px 16px rgba(104, 159, 56, 0.15);
  }
}

.product-image {
  height: 105px;
  background: var(--background);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.product-image svg {
  width: 62px;
  height: 62px;
  stroke: var(--muted);
  fill: none;
  stroke-width: 4;
}

h3 {
  font-size: 14px;
  font-weight: 700;
  height: 38px;
  margin: 0 0 6px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
}

.description {
  font-size: 12px;
  color: var(--muted);
  height: 36px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  margin-bottom: 10px;
}

.price {
  margin-top: auto;
  margin-bottom: 10px;
  font-size: 19px;
}

.details-button {
  font-size: 12px;
  text-align: center;
  text-decoration: none;
}

.comparison-button {
  border: none;
  background: transparent;
  color: var(--primary-dark);
  padding: 10px 0 0;
  font-size: 12px;
}
</style>
