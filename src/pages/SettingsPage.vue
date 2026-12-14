<script setup lang="ts">
import { ref } from 'vue'
import { useSettingsStore } from '../stores/settings'

const settings = useSettingsStore()

const saved = ref(false)

function save() {
  settings.save()
  saved.value = true
}
</script>

<template>
  <main class="mobile-page">
    <h1 class="page-heading">Настройки</h1>

    <section class="panel settings-panel">
      <h2>LLM API</h2>

      <p class="muted">
        Вставьте ссылку на сервер LLM и API-ключ.
        Пустые поля — используются значения из .env.
      </p>

      <label>
        Ссылка на API
        <input
          v-model="settings.llmApiUrl"
          type="url"
          class="field"
          placeholder="https://api.example.com/v1"
          @input="saved = false"
        />
      </label>

      <label>
        API-ключ
        <input
          v-model="settings.llmApiKey"
          type="password"
          class="field"
          placeholder="Вставьте API-ключ"
          autocomplete="off"
          @input="saved = false"
        />
      </label>

      <button
        class="green-button full-width"
        @click="save"
      >
        Сохранить
      </button>

      <p
        v-if="saved"
        class="saved-note"
      >
        Настройки сохранены ✓
      </p>

      <p class="muted note">
        Ключ хранится только в этом браузере
        и отправляется серверу в заголовке Authorization.
      </p>
    </section>
  </main>
</template>

<style scoped>
.settings-panel h2 {
  font-size: 17px;
  font-weight: 700;
  margin-bottom: 6px;
}

.settings-panel label {
  display: block;
  color: var(--secondary);
  font-size: 13px;
  font-weight: 500;
  margin: 14px 0 16px;
}

.settings-panel .field {
  margin-top: 7px;
  font-size: 14px;
}

.saved-note {
  color: var(--primary-dark);
  font-size: 13px;
  font-weight: 600;
  margin-top: 10px;
  text-align: center;
}

.note {
  margin-top: 12px;
  text-align: center;
}
</style>