import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let client: SupabaseClient | null = null

// Ленивая инициализация: без env-переменных приложение не падает при старте,
// ошибка возникает только при первом обращении к каталогу
export function getSupabase(): SupabaseClient {
  if (!client) {
    const url = import.meta.env.VITE_SUPABASE_URL
    const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

    if (!url || !key) {
      throw new Error('Не заданы параметры подключения Supabase')
    }

    client = createClient(url, key)
  }

  return client
}