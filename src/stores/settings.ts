import { defineStore } from 'pinia'
import { ref } from 'vue'

const STORAGE_KEY = 'partcatalog-llm-settings'

interface StoredSettings {
  apiUrl: string
  apiKey: string
}

function readStored(): StoredSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { apiUrl: '', apiKey: '' }

    const parsed: unknown = JSON.parse(raw)

    if (typeof parsed === 'object' && parsed !== null) {
      const data = parsed as Record<string, unknown>

      return {
        apiUrl: typeof data.apiUrl === 'string' ? data.apiUrl : '',
        apiKey: typeof data.apiKey === 'string' ? data.apiKey : ''
      }
    }
  } catch {
    // Повреждённые данные игнорируем
  }

  return { apiUrl: '', apiKey: '' }
}

export const useSettingsStore = defineStore('settings', () => {
  const stored = readStored()

  const llmApiUrl = ref(stored.apiUrl)
  const llmApiKey = ref(stored.apiKey)

  function save() {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        apiUrl: llmApiUrl.value.trim(),
        apiKey: llmApiKey.value.trim()
      })
    )
  }

  return { llmApiUrl, llmApiKey, save }
})