
export type Condition = 'new' | 'used'

export type Availability = 'in_stock' | 'on_order'

export interface Product {
  id: string
  name: string
  description: string
  image?: string
  characteristics: Record<string, string>
}

export interface Offer {
  id: string
  productId: string
  supplierName: string
  contact: string
  price: number
  condition: Condition
  availability: Availability
  originalName: string
  originalDescription: string
}

export interface ProductInput {
  name: string
  description: string
  image?: string
  supplierName: string
  contact: string
  price: number
  condition: Condition
  availability: Availability
}
