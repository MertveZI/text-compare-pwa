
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
