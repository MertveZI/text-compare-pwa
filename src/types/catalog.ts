
import type { Product, Offer } from './product'

export interface CatalogRepository {
  getProducts(): Promise<Product[]>

  getProduct(id: string): Promise<Product | null>

  getOffers(productId: string): Promise<Offer[]>

  addOffer(offer: Offer): Promise<void>

  createProductWithOffer(
    product: Product,
    offer: Offer
  ): Promise<void>
}
