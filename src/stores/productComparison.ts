
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useProductComparisonStore = defineStore(
  'productComparison',
  () => {
    const selectedIds = ref<string[]>([])

    function contains(id: string) {
      return selectedIds.value.includes(id)
    }

    function toggle(id: string) {
      if (contains(id)) {
        selectedIds.value = selectedIds.value.filter(
          item => item !== id
        )
      } else {
        selectedIds.value.push(id)
      }
    }

    function clear() {
      selectedIds.value = []
    }

    return {
      selectedIds,
      contains,
      toggle,
      clear
    }
  }
)
