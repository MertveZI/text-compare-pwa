import type { Availability, Condition } from './product'

export type SubmissionResult =
  | {
      status: 'offer_added'
      productId: string
    }
  | {
      status: 'product_created'
      productId: string
    }
  | {
      status: 'clarification_required'
      question: string
    }

/* Результат анализа двух ссылок на страницы поставщиков через LLM API. */
export interface LinkAnalysisItem {
  sourceUrl: string
  name: string
  description: string
  image?: string
  characteristics: Record<string, string>
  supplierName: string
  contact: string
  price: number
  condition: Condition
  availability: Availability
}

export interface LinkAnalysis {
  /* true, если обе ссылки ведут на одну и ту же деталь */
  sameProduct: boolean
  /* по одному элементу на каждую ссылку, в исходном порядке */
  items: LinkAnalysisItem[]
}