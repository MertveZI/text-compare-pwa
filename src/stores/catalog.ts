
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getProducts, getOffers } from '../services/catalog-db'
import type { Product, Offer } from '../types/product'

export const useCatalogStore = defineStore('catalog', () => {
  const products = ref<Product[]>([])
  const offers = ref<Offer[]>([])
  const loading = ref(false)
  const error = ref('')

  const search = ref('')
  const minPrice = ref<number | null>(null)
  const maxPrice = ref<number | null>(null)
  const condition = ref('')
  const availability = ref('')
  const sort = ref('default')

  async function loadCatalog() {
    loading.value = true
    error.value = ''

    try {
      // Два запроса вместо N+1: все товары и все предложения одним каждым
      const [items, allOffers] = await Promise.all([
        getProducts(),
        getOffers()
      ])

      products.value = items
      offers.value = allOffers
    } catch (e) {
      error.value = 'Не удалось загрузить каталог'
      console.error(e)
    } finally {
      loading.value = false
    }
  }

  function productOffers(id: string) {
    return offers.value.filter(
      offer => offer.productId === id
    )
  }

  function filteredOffers(id: string) {
    return productOffers(id).filter(offer => {
      return (
        (minPrice.value === null ||
          offer.price >= minPrice.value) &&
        (maxPrice.value === null ||
          offer.price <= maxPrice.value) &&
        (!condition.value ||
          offer.condition === condition.value) &&
        (!availability.value ||
          offer.availability === availability.value)
      )
    })
  }

  function lowestPrice(id: string): number | null {
    const items = filteredOffers(id)

    if (!items.length) return null

    return Math.min(...items.map(offer => offer.price))
  }

  const visibleProducts = computed(() => {
    const query = search.value.trim().toLowerCase()

    const result = products.value.filter(product => {
      const text = [
        product.name,
        product.description,
        ...Object.keys(product.characteristics),
        ...Object.values(product.characteristics)
      ].join(' ').toLowerCase()

      return (
        text.includes(query) &&
        filteredOffers(product.id).length > 0
      )
    })

    return result.sort((a, b) => {
      const priceA = lowestPrice(a.id) ?? 0
      const priceB = lowestPrice(b.id) ?? 0

      switch (sort.value) {
        case 'price_asc':
          return priceA - priceB
        case 'price_desc':
          return priceB - priceA
        case 'name_asc':
          return a.name.localeCompare(b.name, 'ru')
        case 'name_desc':
          return b.name.localeCompare(a.name, 'ru')
        default:
          return 0
      }
    })
  })

  function resetFilters() {
    minPrice.value = null
    maxPrice.value = null
    condition.value = ''
    availability.value = ''
  }

  return {
    products,
    offers,
    loading,
    error,
    search,
    minPrice,
    maxPrice,
    condition,
    availability,
    sort,
    visibleProducts,
    loadCatalog,
    productOffers,
    filteredOffers,
    lowestPrice,
    resetFilters
  }
})
