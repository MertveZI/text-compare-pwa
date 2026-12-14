
import { getSupabase } from './supabase'
import type { Product, Offer } from '../types/product'
import type { CatalogRepository } from '../types/catalog'

export async function getProducts(): Promise<Product[]> {
  const { data, error } = await getSupabase()
    .from('products')
    .select('*')
    .order('created_at')

  if (error) throw error

  return data.map(row => ({
    id: row.id,
    name: row.name,
    description: row.description,
    image: row.image ?? undefined,
    characteristics: row.characteristics
  }))
}

export async function getProduct(
  id: string
): Promise<Product | null> {
  const { data, error } = await getSupabase()
    .from('products')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (error) throw error
  if (!data) return null

  return {
    id: data.id,
    name: data.name,
    description: data.description,
    image: data.image ?? undefined,
    characteristics: data.characteristics
  }
}

export async function getOffers(
  productId?: string
): Promise<Offer[]> {
  let query = getSupabase()
    .from('offers')
    .select('*')
    .order('price')

  if (productId) {
    query = query.eq('product_id', productId)
  }

  const { data, error } = await query

  if (error) throw error

  return data.map(row => ({
    id: row.id,
    productId: row.product_id,
    supplierName: row.supplier_name,
    contact: row.contact,
    price: Number(row.price),
    condition: row.condition,
    availability: row.availability,
    originalName: row.original_name,
    originalDescription: row.original_description
  }))
}

export async function addOffer(
  offer: Offer
): Promise<void> {
  const { error } = await getSupabase()
    .from('offers')
    .insert({
      id: offer.id,
      product_id: offer.productId,
      supplier_name: offer.supplierName,
      contact: offer.contact,
      price: offer.price,
      condition: offer.condition,
      availability: offer.availability,
      original_name: offer.originalName,
      original_description: offer.originalDescription
    })

  if (error) throw error
}

export async function createProductWithOffer(
  product: Product,
  offer: Offer
): Promise<void> {
  if (offer.productId !== product.id) {
    throw new Error('ID детали и предложения не совпадают')
  }

  const { error } = await getSupabase().rpc(
    'create_product_with_offer',
    {
      p_product: product,
      p_offer: offer
    }
  )

  if (error) throw error
}

export const catalogRepository: CatalogRepository = {
  getProducts,
  getProduct,
  getOffers,
  addOffer,
  createProductWithOffer
}
