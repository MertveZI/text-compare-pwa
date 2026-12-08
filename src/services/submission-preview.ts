
import { getProducts } from './catalog-db'
import type { ProductInput } from '../types/product'
import type { SubmissionResult } from '../types/submission'

export type PreviewScenario = SubmissionResult['status']

export async function previewSubmission(
  input: ProductInput,
  scenario: PreviewScenario
): Promise<SubmissionResult> {
  if (scenario === 'clarification_required') {
    return {
      status: 'clarification_required',
      question: 'Укажите производителя и полную маркировку детали.'
    }
  }

  if (scenario === 'product_created') {
    return {
      status: 'product_created',
      productId: 'preview-only'
    }
  }

  const products = await getProducts()

  const product = products.find(
    item => item.name.toLowerCase() === input.name.toLowerCase()
  ) ?? products[0]

  if (!product) {
    throw new Error('В каталоге нет деталей для демонстрации')
  }

  return {
    status: 'offer_added',
    productId: product.id
  }
}
