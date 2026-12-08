
<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import SubmissionResultModal from '../components/SubmissionResultModal.vue'
import { previewSubmission } from '../services/submission-preview'

import type {
  ProductInput,
  Condition,
  Availability
} from '../types/product'

import type { SubmissionResult } from '../types/submission'
import type { PreviewScenario } from '../services/submission-preview'

const router = useRouter()

const previewMode = true

function initialForm() {
  return {
    name: '',
    description: '',
    image: '',
    supplierName: '',
    contact: '',
    price: '' as string | number,
    condition: 'new' as Condition,
    availability: 'in_stock' as Availability
  }
}

const form = reactive(initialForm())

const loading = ref(false)
const error = ref('')
const result = ref<SubmissionResult | null>(null)

const scenario = ref<PreviewScenario>('offer_added')

async function submit() {
  if (loading.value) return

  error.value = ''

  const price = Number(form.price)

  if (
    !form.name.trim() ||
    !form.description.trim() ||
    !form.supplierName.trim() ||
    !form.contact.trim() ||
    !Number.isFinite(price) ||
    price <= 0
  ) {
    error.value = 'Заполните обязательные поля'
    return
  }

  const input: ProductInput = {
    name: form.name.trim(),
    description: form.description.trim(),
    image: form.image.trim() || undefined,
    supplierName: form.supplierName.trim(),
    contact: form.contact.trim(),
    price,
    condition: form.condition,
    availability: form.availability
  }

  loading.value = true

  try {
    result.value = await previewSubmission(
      input,
      scenario.value
    )
  } catch (e) {
    console.error(e)
    error.value = 'Не удалось обработать данные'
  } finally {
    loading.value = false
  }
}

function addAnother() {
  result.value = null
  Object.assign(form, initialForm())
  error.value = ''
}

function viewProduct(id: string) {
  result.value = null
  router.push('/product/' + id)
}

async function clarify(text: string) {
  form.description += '\n' + text
  result.value = null

  // Следующий результат демонстрационного сценария
  if (previewMode) {
    scenario.value = 'offer_added'
  }

  await submit()
}
</script>

<template>
  <main class="mobile-page">
    <header class="form-header">
      <button @click="router.push('/suppliers')">
        ←
      </button>

      <h1>Добавление товара</h1>
    </header>

    <section class="ai-banner">
      <span class="ai-icon">✧</span>

      <div>
        <strong>Интеллектуальная обработка</strong>

        <p>
          Система анализирует описание и проверяет,
          существует ли такая деталь в каталоге.
        </p>
      </div>
    </section>

    <form @submit.prevent="submit()">
      <section class="panel form-section">
        <h2>Информация о детали</h2>

        <label>
          Фотография
          <input
            v-model="form.image"
            type="url"
            class="field"
            placeholder="Ссылка на фотографию"
          />
        </label>

        <div v-if="form.image" class="image-preview">
          <img :src="form.image" alt="Фото детали"/>
        </div>

        <label>
          Название детали *
          <input
            v-model="form.name"
            class="field"
            placeholder="Например, подшипник SKF 6204"
            required
          />
        </label>

        <label>
          Описание *
          <textarea
            v-model="form.description"
            class="field"
            rows="5"
            placeholder="Укажите маркировку, размеры и технические характеристики"
            required
          />
        </label>
      </section>

      <section class="panel form-section">
        <h2>Информация о предложении</h2>

        <label>
          Название поставщика *
          <input
            v-model="form.supplierName"
            class="field"
            placeholder="Название компании"
            required
          />
        </label>

        <label>
          Контактные данные *
          <input
            v-model="form.contact"
            class="field"
            placeholder="Телефон, почта или сайт"
            required
          />
        </label>

        <label>
          Цена, ₽ *
          <input
            v-model="form.price"
            type="number"
            min="0.01"
            step="0.01"
            class="field"
            placeholder="Введите цену"
            required
          />
        </label>

        <label>
          Состояние детали
          <select
            v-model="form.condition"
            class="field"
          >
            <option value="new">Новое</option>
            <option value="used">Б/у</option>
          </select>
        </label>

        <label>
          Наличие
          <select
            v-model="form.availability"
            class="field"
          >
            <option value="in_stock">В наличии</option>
            <option value="on_order">Под заказ</option>
          </select>
        </label>
      </section>

      <section
        v-if="previewMode"
        class="panel form-section preview-section"
      >
        <h2>Режим предпросмотра</h2>

        <p class="muted">
          LLM пока не подключена. Можно проверить
          три варианта ответа без записи в базу данных.
        </p>

        <label>
          Результат обработки
          <select v-model="scenario" class="field">
            <option value="offer_added">
              Существующая деталь
            </option>

            <option value="product_created">
              Новая деталь
            </option>

            <option value="clarification_required">
              Требуется уточнение
            </option>
          </select>
        </label>
      </section>

      <p v-if="error" class="text-danger">
        {{ error }}
      </p>

      <button
        type="submit"
        class="green-button full-width submit-button"
        :disabled="loading"
      >
        {{
          loading
            ? 'Обработка данных...'
            : 'Добавить товар'
        }}
      </button>

      <p class="muted required-note">
        * Обязательные поля
      </p>
    </form>

    <SubmissionResultModal
      v-if="result"
      :result="result"
      :preview="previewMode"
      :name="form.name"
      :price="Number(form.price)"
      @close="result = null"
      @another="addAnother"
      @view="viewProduct"
      @clarify="clarify"
    />
  </main>
</template>

<style scoped>
.form-header {
  display: flex;
  align-items: center;
  gap: 18px;
  margin-bottom: 20px;
}

.form-header h1 {
  font-size: 20px;
  font-weight: 700;
  margin: 0;
}

.form-header button {
  background: transparent;
  border: none;
  color: var(--primary-dark);
  font-size: 25px;
}

.ai-banner {
  display: flex;
  gap: 12px;
  padding: 16px;
  background: var(--light-green);
  border-radius: 14px;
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

textarea {
  resize: vertical;
}

.image-preview {
  background: var(--background);
  border-radius: 10px;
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

.required-note {
  text-align: center;
  margin-top: 12px;
  font-size: 12px;
}

.preview-section {
  border-style: dashed;
}
</style>
