import { getProducts, addOffer, createProductWithOffer } from './catalog-db'
import type { Product, ProductInput, Offer } from '../types/product'
import type { LinkAnalysis, SubmissionResult } from '../types/submission'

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

/* Сохранение детали, проанализированной по двум ссылкам:
   карточка создаётся с характеристиками и предложениями из всех ссылок,
   если деталь уже есть в каталоге — предложения добавляются к ней. */
export async function addAnalyzedProduct(
  analysis: LinkAnalysis
): Promise<SubmissionResult> {
  const first = analysis.items[0]

  if (!first) {
    throw new Error('Анализ не вернул ни одной детали')
  }

  const products = await getProducts()

  const existing = products.find(
    item => item.name.toLowerCase() === first.name.toLowerCase()
  )

  const productId = existing?.id ?? crypto.randomUUID()

  const offers: Offer[] = analysis.items.map(item => ({
    id: crypto.randomUUID(),
    productId,
    supplierName: item.supplierName,
    contact: item.contact,
    price: item.price,
    condition: item.condition,
    availability: item.availability,
    originalName: item.name,
    originalDescription: item.description
  }))

  if (existing) {
    for (const offer of offers) {
      await addOffer(offer)
    }

    return {
      status: 'offer_added',
      productId
    }
  }

  const product: Product = {
    id: productId,
    name: first.name,
    description: first.description,
    image: first.image,
    characteristics: first.characteristics
  }

  const [firstOffer, ...restOffers] = offers

  if (!firstOffer) {
    throw new Error('Анализ не вернул ни одного предложения')
  }

  await createProductWithOffer(product, firstOffer)

  for (const offer of restOffers) {
    await addOffer(offer)
  }

  return {
    status: 'product_created',
    productId
  }
}