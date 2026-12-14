import { getProducts, addOffer, createProductWithOffer } from './catalog-db'
import type { Product, ProductInput, Offer } from '../types/product'
import type { SubmissionResult } from '../types/submission'

// Реальное сохранение предложения поставщика:
// если такая деталь уже есть в каталоге — предложение добавляется
// к существующей карточке, иначе создаётся новая карточка вместе
// с первым предложением (атомарно, через rpc).
export async function submitProduct(
  input: ProductInput
): Promise<SubmissionResult> {
  const products = await getProducts()

  const existing = products.find(
    item => item.name.toLowerCase() === input.name.toLowerCase()
  )

  const productId = existing?.id ?? crypto.randomUUID()

  const offer: Offer = {
    id: crypto.randomUUID(),
    productId,
    supplierName: input.supplierName,
    contact: input.contact,
    price: input.price,
    condition: input.condition,
    availability: input.availability,
    originalName: input.name,
    originalDescription: input.description
  }

  if (existing) {
    await addOffer(offer)

    return {
      status: 'offer_added',
      productId
    }
  }

  const product: Product = {
    id: productId,
    name: input.name,
    description: input.description,
    image: input.image,
    characteristics: {}
  }

  await createProductWithOffer(product, offer)

  return {
    status: 'product_created',
    productId
  }
}