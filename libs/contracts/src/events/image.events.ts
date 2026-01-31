export interface ImageUploadPayload {
  productId: string;
  images: Array<{
    buffer: Buffer;
    originalname: string;
    mimetype: string;
    size: number;
  }>;
  positions?: number[];
}

export interface ImageDeletePayload {
  productId: string;
  imageIds: string[];
}

export interface ImageReorderPayload {
  productId: string;
  imageOrder: Array<{
    imageId: string;
    newIndex: number;
  }>;
}

export class ImagesUploadedEvent {
  constructor(
    public readonly productId: string,
    public readonly images: Array<{
      id: string;
      url: string;
      orderIndex: number;
    }>,
    public readonly uploadedAt: Date,
  ) {}
}

export class ImagesDeletedEvent {
  constructor(
    public readonly productId: string,
    public readonly imageIds: string[],
    public readonly deletedAt: Date,
  ) {}
}

export class ImagesReorderedEvent {
  constructor(
    public readonly productId: string,
    public readonly newOrder: Array<{
      imageId: string;
      orderIndex: number;
    }>,
    public readonly reorderedAt: Date,
  ) {}
}
