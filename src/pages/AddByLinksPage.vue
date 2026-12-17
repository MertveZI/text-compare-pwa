<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import SubmissionResultModal from '../components/SubmissionResultModal.vue'
import { analyzeLinks } from '../services/llm-api'
import { addAnalyzedProduct } from '../services/submit-product'

import type { LinkAnalysis, SubmissionResult } from '../types/submission'

const router = useRouter()

const link1 = ref('')
const link2 = ref('')

const analyzing = ref(false)
const saving = ref(false)
const error = ref('')
const analysis = ref<LinkAnalysis | null>(null)
const result = ref<SubmissionResult | null>(null)

const firstItem = computed(() => analysis.value?.items[0] ?? null)

async function analyze() {
  if (analyzing.value) return

  error.value = ''
  analysis.value = null

  if (!link1.value.trim() || !link2.value.trim()) {
    error.value = 'Укажите обе ссылки'

    return
  }

  analyzing.value = true

  try {
    analysis.value = await analyzeLinks(link1.value.trim(), link2.value.trim())
  } catch (e) {
    console.error(e)
    error.value = 'Не удалось проанализировать ссылки'
  } finally {
    analyzing.value = false
  }
}

async function add() {
  if (!analysis.value || saving.value) return

  saving.value = true
  error.value = ''

  try {
    result.value = await addAnalyzedProduct(analysis.value)
  } catch (e) {
    console.error(e)
    error.value = 'Не удалось сохранить деталь'
  } finally {
    saving.value = false
  }
}

function reset() {
  result.value = null
  analysis.value = null
  error.value = ''
}

function viewProduct(id: string) {
  reset()
  router.push('/product/' + id)
}
</script>

<template>
  <main class="mobile-page">
    <h1 class="page-heading">Добавление по ссылкам</h1>

    <section class="ai-banner">
      <span class="ai-icon">✧</span>

      <div>
        <strong>Анализ через LLM</strong>

        <p>
          Вставьте две ссылки на страницы поставщиков: система извлечёт
          характеристики детали и предложит добавить её в каталог.
        </p>
      </div>
    </section>

    <form @submit.prevent="analyze()">
      <section class="panel form-section">
        <h2>Ссылки поставщиков</h2>

        <label>
          Ссылка 1 *
          <input
            v-model="link1"
            type="url"
            class="field"
            placeholder="https://shop.example/parts/123"
            required
          />
        </label>

        <label>
          Ссылка 2 *
          <input
            v-model="link2"
            type="url"
            class="field"
            placeholder="https://shop.example/parts/456"
            required
          />
        </label>

        <button
          type="submit"
          class="green-button full-width submit-button"
          :disabled="analyzing"
        >
          {{ analyzing ? 'Анализ...' : 'Анализировать' }}
        </button>
      </section>
    </form>

    <p v-if="error" class="text-danger">
      {{ error }}
    </p>

    <template v-if="analysis">
      <!-- Одна деталь по двум ссылкам: сводная карточка и кнопка добавления -->
      <section
        v-if="analysis.sameProduct && firstItem"
        class="panel form-section result-section"
      >
        <h2>Результат анализа</h2>

        <div v-if="firstItem.image" class="image-preview">
          <img :src="firstItem.image" alt="Фото детали"/>
        </div>

        <p class="product-name">{{ firstItem.name }}</p>
        <p v-if="firstItem.description" class="product-description">
          {{ firstItem.description }}
        </p>

        <h3>Характеристики</h3>

        <table class="characteristics-table">
          <tbody>
            <tr v-for="(value, key) in firstItem.characteristics" :key="key">
              <td>{{ key }}</td>
              <td>{{ value }}</td>
            </tr>
          </tbody>
        </table>

        <h3>Предложения</h3>

        <div
          v-for="item in analysis.items"
          :key="item.sourceUrl"
          class="offer-row"
        >
          <div class="offer-supplier">
            <strong>{{ item.supplierName || 'Поставщик' }}</strong>
            <span v-if="item.contact" class="muted"> · {{ item.contact }}</span>
          </div>

          <div class="offer-meta">
            <span class="price">{{ item.price }} ₽</span>
            <span class="muted">
              {{ item.condition === 'used' ? 'Б/у' : 'Новое' }},
              {{ item.availability === 'on_order' ? 'под заказ' : 'в наличии' }}
            </span>
          </div>

          <a
            class="offer-link"
            :href="item.sourceUrl"
            target="_blank"
            rel="noopener"
          >
            исходная страница
          </a>
        </div>

        <button
          class="green-button full-width submit-button"
          :disabled="saving"
          @click="add()"
        >
          {{ saving ? 'Сохранение...' : 'Добавить' }}
        </button>
      </section>

      <!-- Разные детали: показываем извлечённое, но не добавляем -->
      <template v-else>
        <p class="muted notice">
          Ссылки ведут на разные детали — кнопка «Добавить» появится,
          если обе ссылки ведут на одну и ту же деталь.
        </p>

        <section
          v-for="item in analysis.items"
          :key="item.sourceUrl"
          class="panel form-section result-section"
        >
          <h2>{{ item.name }}</h2>

          <p v-if="item.description" class="product-description">
            {{ item.description }}
          </p>

          <table class="characteristics-table">
            <tbody>
              <tr v-for="(value, key) in item.characteristics" :key="key">
                <td>{{ key }}</td>
                <td>{{ value }}</td>
              </tr>
            </tbody>
          </table>

          <p class="muted offer-foot">
            {{ item.supplierName }} · {{ item.price }} ₽ ·
            <a :href="item.sourceUrl" target="_blank" rel="noopener">страница</a>
          </p>
        </section>
      </template>
    </template>

    <SubmissionResultModal
      v-if="result && firstItem"
      :result="result"
      :name="firstItem.name"
      :price="firstItem.price"
      @close="reset"
      @another="reset"
      @view="viewProduct"
    />
  </main>
</template>

<style scoped>
.ai-banner {
  display: flex;
  gap: 12px;
  padding: 16px;
  background: var(--light-green);
  border: 1px solid var(--border);
  border-radius: 12px;
  margin-bottom: 20px;
}

.ai-icon {
  font-size: 30px;
  color: var(--primary-dark);
}

.ai-banner strong {
  font-size: 15px;
}

.ai-banner p {
  font-size: 13px;
  color: var(--secondary);
  margin: 6px 0 0;
}

.form-section {
  margin-bottom: 16px;
}

.form-section h2 {
  font-size: 17px;
  font-weight: 700;
  margin-bottom: 18px;
}

.form-section h3 {
  font-size: 14px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin: 18px 0 10px;
}

.form-section label {
  display: block;
  color: var(--secondary);
  font-size: 13px;
  font-weight: 500;
  margin-bottom: 16px;
}

.form-section label:last-child {
  margin-bottom: 0;
}

.field {
  margin-top: 7px;
  font-size: 14px;
}

.image-preview {
  background: var(--background);
  border: 1px solid var(--border);
  border-radius: 12px;
  height: 130px;
  margin-bottom: 16px;
}

.image-preview img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.submit-button {
  padding: 14px;
}

.submit-button:disabled {
  opacity: 0.6;
}

.product-name {
  font-size: 16px;
  font-weight: 700;
  margin: 0 0 6px;
}

.product-description {
  font-size: 13px;
  color: var(--secondary);
  margin: 0 0 10px;
}

.characteristics-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.characteristics-table td {
  border: 1px solid var(--border);
  padding: 7px 9px;
}

.characteristics-table td:first-child {
  background: var(--chip);
  font-weight: 600;
  width: 42%;
}

.offer-row {
  border: 1px solid var(--border);
  padding: 10px;
  margin-bottom: 10px;
}

.offer-supplier {
  font-size: 14px;
}

.offer-meta {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-size: 13px;
  margin-top: 4px;
}

.offer-link {
  display: inline-block;
  font-size: 12px;
  margin-top: 6px;
}

.offer-foot {
  font-size: 12px;
  margin: 10px 0 0;
}

.notice {
  font-size: 13px;
  margin-bottom: 14px;
}
</style>