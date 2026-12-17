
<script setup lang="ts">
import { computed, ref } from 'vue'
import type { SubmissionResult } from '../types/submission'

const props = defineProps<{
  result: SubmissionResult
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
            class="green-button full-width"
            @click="viewProduct"
          >
            Перейти к товару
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
  animation: overlay-in 0.2s ease both;
}

@keyframes overlay-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.result-dialog {
  position: relative;
  background: var(--white);
  border-radius: 12px;
  padding: 28px 20px 20px;
  width: 100%;
  max-width: 358px;
  max-height: 90dvh;
  overflow-y: auto;
  text-align: center;
  animation: dialog-in 0.25s cubic-bezier(0.2, 0.8, 0.3, 1) both;
}

@keyframes dialog-in {
  from {
    opacity: 0;
    transform: translateY(24px) scale(0.96);
  }
  to {
    opacity: 1;
    transform: none;
  }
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
  background: var(--ink);
  color: var(--white);
  border-radius: 12px;
  font-size: 36px;
  animation: icon-pop 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) 0.1s both;
}

@keyframes icon-pop {
  from {
    opacity: 0;
    transform: scale(0.4);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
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
  border-radius: 12px;
  font-size: 14px;
  text-align: left;
}

.full-width {
  margin-top: 12px;
}

button:disabled {
  opacity: 0.5;
}
</style>
