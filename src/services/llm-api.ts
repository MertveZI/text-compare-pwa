import type { ComparisonResult } from '@/types'
import type { LinkAnalysis, LinkAnalysisItem } from '@/types/submission'
import { useSettingsStore } from '@/stores/settings'

const MODEL = import.meta.env.VITE_LLM_MODEL || 'qwen3.8-27b-turbo-fable-cold-fusion-735-882-heretic-uncensored-neo-coder-max-mtp'

// Настройки из интерфейса имеют приоритет над значениями из .env
function getLlmConfig() {
  const settings = useSettingsStore()

  return {
    apiUrl:
      settings.llmApiUrl.trim() ||
      import.meta.env.VITE_LLM_API_URL ||
      '/v1',
    apiKey:
      settings.llmApiKey.trim() ||
      import.meta.env.VITE_LLM_API_KEY ||
      ''
  }
}

function buildPrompt(text1: string, text2: string): string {
  return `Сравни два текста и верни результат в JSON формате: {"summary": "...", "similarity": 0-100, "differences": ["...", "..."]}.

Текст 1:
${text1}

Текст 2:
${text2}

Верни только JSON, без дополнительного текста.`
}

function parseResponse(content: string): ComparisonResult {
  try {
    // Try to extract JSON from the response
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0])
      return {
        summary: parsed.summary || 'Нет сводки',
        similarity: typeof parsed.similarity === 'number' ? parsed.similarity : 0,
        differences: parsed.differences || []
      }
    }
  } catch (e) {
    // If JSON parsing fails, return raw content as summary
  }
  return {
    summary: content,
    similarity: 0,
    differences: []
  }
}

export async function compare(text1: string, text2: string): Promise<ComparisonResult> {
  const { apiUrl, apiKey } = getLlmConfig()

  const response = await fetch(`${apiUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {})
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        {
          role: 'system',
          content: 'Ты — эксперт по сравнению текстов. Сравнивай тексты по смыслу, структуре и содержанию.'
        },
        {
          role: 'user',
          content: buildPrompt(text1, text2)
        }
      ],
      temperature: 0.3,
      max_tokens: 2000
    })
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`API error: ${response.status} - ${errorText}`)
  }

  const data = await response.json()
  const content = data.choices?.[0]?.message?.content || 'Нет ответа от модели'
  return parseResponse(content)
}

const PAGE_TEXT_LIMIT = 6000

/* Пытаемся скачать текст страницы поставщика; при ошибке или CORS
   возвращаем пустую строку — тогда модель опирается на URL. */
async function fetchPageText(url: string): Promise<string> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)

  try {
    const response = await fetch(url, { signal: controller.signal })

    if (!response.ok) {
      return ''
    }

    const html = await response.text()

    return html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, PAGE_TEXT_LIMIT)
  } catch {
    return ''
  } finally {
    clearTimeout(timer)
  }
}

function buildLinksPrompt(
  link1: string,
  text1: string,
  link2: string,
  text2: string
): string {
  return `Проанализируй две страницы интернет-магазинов с техническими деталями.

Ссылка 1: ${link1}
Текст страницы 1: ${text1 || 'недоступен'}

Ссылка 2: ${link2}
Текст страницы 2: ${text2 || 'недоступен'}

Определи, продаются ли по этим ссылкам одна и та же деталь или разные.
Верни только JSON вида:
{"sameProduct": true, "items": [{"sourceUrl": "ссылка первой страницы", "name": "точное название детали", "description": "краткое описание", "image": "ссылка на фото или null", "characteristics": {"параметр": "значение"}, "supplierName": "название поставщика", "contact": "телефон, почта или сайт", "price": 0, "condition": "new", "availability": "in_stock"}]}

В items ровно два элемента — по одному на каждую ссылку, в том же порядке.
condition — только "new" или "used", availability — только "in_stock" или "on_order".
Верни только JSON, без дополнительного текста.`
}

function parseLinkItem(
  raw: unknown,
  fallbackUrl: string
): LinkAnalysisItem | null {
  if (typeof raw !== 'object' || raw === null) {
    return null
  }

  const source = raw as Record<string, unknown>
  const name = typeof source.name === 'string' ? source.name.trim() : ''

  if (!name) {
    return null
  }

  const characteristics: Record<string, string> = {}

  if (typeof source.characteristics === 'object' && source.characteristics !== null) {
    for (const [key, value] of Object.entries(source.characteristics)) {
      characteristics[key] = String(value)
    }
  }

  const price = Number(source.price)

  return {
    sourceUrl:
      typeof source.sourceUrl === 'string' && source.sourceUrl
        ? source.sourceUrl
        : fallbackUrl,
    name,
    description: typeof source.description === 'string' ? source.description : '',
    image:
      typeof source.image === 'string' && source.image ? source.image : undefined,
    characteristics,
    supplierName: typeof source.supplierName === 'string' ? source.supplierName : '',
    contact: typeof source.contact === 'string' ? source.contact : '',
    price: Number.isFinite(price) ? price : 0,
    condition: source.condition === 'used' ? 'used' : 'new',
    availability: source.availability === 'on_order' ? 'on_order' : 'in_stock'
  }
}

function parseLinksResponse(
  content: string,
  link1: string,
  link2: string
): LinkAnalysis {
  const jsonMatch = content.match(/\{[\s\S]*\}/)

  if (!jsonMatch) {
    throw new Error('Модель вернула ответ не в JSON')
  }

  const parsed = JSON.parse(jsonMatch[0]) as Record<string, unknown>
  const rawItems = Array.isArray(parsed.items) ? parsed.items : []
  const items = rawItems
    .map((raw, index) => parseLinkItem(raw, index === 0 ? link1 : link2))
    .filter((item): item is LinkAnalysisItem => item !== null)

  if (items.length < 2) {
    throw new Error('Модель должна вернуть данные по обеим ссылкам')
  }

  return {
    sameProduct: parsed.sameProduct === true,
    items: items.slice(0, 2)
  }
}

/* Анализ двух ссылок на страницы поставщиков: LLM извлекает
   характеристики и предлагает данные для добавления в каталог. */
export async function analyzeLinks(
  link1: string,
  link2: string
): Promise<LinkAnalysis> {
  const [text1, text2] = await Promise.all([
    fetchPageText(link1),
    fetchPageText(link2)
  ])

  const { apiUrl, apiKey } = getLlmConfig()

  const response = await fetch(`${apiUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {})
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        {
          role: 'system',
          content: 'Ты — эксперт по техническим деталям и каталогам поставщиков. Точно извлекай характеристики, цены и контакты из текста страниц.'
        },
        {
          role: 'user',
          content: buildLinksPrompt(link1, text1, link2, text2)
        }
      ],
      temperature: 0.2,
      max_tokens: 3000
    })
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`API error: ${response.status} - ${errorText}`)
  }

  const data = await response.json()
  const content = data.choices?.[0]?.message?.content || 'Нет ответа от модели'

  return parseLinksResponse(content, link1, link2)
}
