import { ProductPayload } from '@app/contracts';

export class ProductCreatedEvent {
  constructor(
    public readonly product: ProductPayload,
    public readonly merchantId: string,
  ) {}
}

export class ProductUpdatedEvent {
  constructor(
    public readonly product: ProductPayload,
    public readonly merchantId: string,
  ) {}
}

export class ProductDeletedEvent {
  constructor(
    public readonly productId: string,
    public readonly merchantId: string,
  ) {}
}
