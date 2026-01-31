import { ProductPayload } from '../product/product-response.dto';

export class ProductCreatedEvent {
  constructor(
    public readonly product: ProductPayload,
    public readonly merchantId: string,
    public readonly createdAt: Date,
  ) {}
}

export class ProductUpdatedEvent {
  constructor(
    public readonly product: ProductPayload,
    public readonly merchantId: string,
    public readonly updatedAt: Date,
  ) {}
}

export class ProductDeletedEvent {
  constructor(
    public readonly productId: string,
    public readonly merchantId: string,
    public readonly deletedAt: Date,
  ) {}
}
