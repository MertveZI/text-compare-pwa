
<script setup lang="ts">
import { computed, ref } from 'vue'
import type { SubmissionResult } from '../types/submission'

const props = defineProps<{
  result: SubmissionResult
  preview: boolean
  name: string
  price: number
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'another'): void
  (e: 'view', id: string): void
  (e: 'clarify', text: string): void
}>()

const clarification = ref('')

const title = computed(() => {
  switch (props.result.status) {
    case 'offer_added':
      return 'Предложение добавлено'
    case 'product_created':
      return 'Товар добавлен'
    case 'clarification_required':
      return 'Необходимо уточнение'
  }
})

const description = computed(() => {
  switch (props.result.status) {
    case 'offer_added':
      return 'Такая деталь уже есть в каталоге. Ваше предложение добавлено к существующей карточке.'
    case 'product_created':
      return 'Создана новая карточка детали с вашим предложением.'
    case 'clarification_required':
      return 'Для определения детали необходима дополнительная информация.'
  }
})

function viewProduct() {
  if (props.result.status !== 'clarification_required') {
    emit('view', props.result.productId)
  }
}
</script>

<template>
  <Teleport to="body">
    <div class="result-overlay">
      <section
        class="result-dialog"
        role="dialog"
        aria-modal="true"
      >
        <button
          class="close-button"
          aria-label="Закрыть"
          @click="emit('close')"
        >
          ×
        </button>

        <div class="result-icon">
          {{
            result.status === 'clarification_required'
              ? '?'
              : '✓'
          }}
        </div>

        <p v-if="preview" class="preview-label">
          Предпросмотр результата — данные не сохранены
        </p>

        <h2>{{ title }}</h2>

        <p class="result-description">
          {{ description }}
        </p>

        <template
          v-if="result.status === 'clarification_required'"
        >
          <div class="question-box">
            {{ result.question }}
          </div>

          <textarea
            v-model="clarification"
            class="field"
            rows="3"
            placeholder="Введите дополнительную информацию"
          />

          <button
            class="green-button full-width"
            :disabled="!clarification.trim()"
            @click="emit('clarify', clarification.trim())"
          >
            Продолжить
          </button>

          <button
            class="outline-button full-width"
            @click="emit('close')"
          >
            Изменить описание
          </button>
        </template>

        <template v-else>
          <div class="result-info">
            <strong>{{ name }}</strong>

            <span class="muted">Ваше предложение</span>

            <strong class="price">{{ price }} ₽</strong>
          </div>

          <button
            v-if="!preview || result.status === 'offer_added'"
            class="green-button full-width"
            @click="viewProduct"
          >
            {{
              preview
                ? 'Открыть пример карточки'
                : 'Перейти к товару'
            }}
          </button>

          <button
            class="outline-button full-width"
            @click="emit('another')"
          >
            Добавить ещё товар
          </button>
        </template>
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.result-overlay {
  position: fixed;
  inset: 0;
  z-index: 300;
  background: rgba(0, 0, 0, 0.4);
  display: grid;
  place-items: center;
  padding: 16px;
}

.result-dialog {
  position: relative;
  background: white;
  border-radius: 20px;
  padding: 28px 20px 20px;
  width: 100%;
  max-width: 358px;
  max-height: 90dvh;
  overflow-y: auto;
  text-align: center;
}

.close-button {
  position: absolute;
  top: 8px;
  right: 12px;
  border: none;
  background: transparent;
  color: var(--muted);
  font-size: 26px;
}

.result-icon {
  display: grid;
  place-items: center;
  width: 72px;
  height: 72px;
  margin: 10px auto 18px;
  background: var(--light-green);
  color: var(--primary-dark);
  border-radius: 50%;
  font-size: 36px;
}

h2 {
  font-size: 22px;
  font-weight: 700;
}

.result-description {
  font-size: 14px;
  color: var(--secondary);
}

.result-info {
  background: var(--background);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  text-align: left;
}

.question-box {
  padding: 12px;
  margin: 12px 0;
  background: var(--light-green);
  border-radius: 10px;
  font-size: 14px;
  text-align: left;
}

.full-width {
  margin-top: 12px;
}

.preview-label {
  font-size: 11px;
  color: var(--muted);
}

button:disabled {
  opacity: 0.5;
}
</style>
