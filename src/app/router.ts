
import { createRouter, createWebHashHistory } from 'vue-router'

import CatalogPage from '../pages/CatalogPage.vue'
import ProductPage from '../pages/ProductPage.vue'
import ProductComparePage from '../pages/ProductComparePage.vue'
import SuppliersPage from '../pages/SuppliersPage.vue'
import ComparePage from '../pages/ComparePage.vue'
import AddProductPage from '../pages/AddProductPage.vue'
import SettingsPage from '../pages/SettingsPage.vue'

const router = createRouter({
  history: createWebHashHistory(),

  routes: [
    {
      path: '/',
      name: 'catalog',
      component: CatalogPage
    },
    {
      path: '/product/:id',
      name: 'product',
      component: ProductPage
    },
    {
      path: '/compare',
      name: 'product-compare',
      component: ProductComparePage
    },
    {
      path: '/suppliers',
      name: 'suppliers',
      component: SuppliersPage
    },
    {
      path: '/suppliers/add',
      name: 'add-product',
      component: AddProductPage
    },
    {
      path: '/text-compare',
      name: 'text-compare',
      component: ComparePage
    },
    {
      path: '/settings',
      name: 'settings',
      component: SettingsPage
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/'
    }
  ],

  scrollBehavior() {
    return { top: 0 }
  }
})

export default router
