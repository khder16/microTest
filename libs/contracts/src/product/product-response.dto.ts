import { ApiProperty } from '@nestjs/swagger';

export interface ProductImagePayload {
  id: string;
  url: string;
  storageKey: string;
  orderIndex: number;
  fileSize: number;
  createdAt: Date;
}

export interface ProductPayload {
  id: string;
  merchantId: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  images: ProductImagePayload[];
  createdAt: Date;
  updatedAt: Date;
}

// Swagger response classes
export class ProductImageResponseDto {
  @ApiProperty({ description: 'Image ID', example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @ApiProperty({ description: 'Image URL', example: 'https://storage.example.com/images/product-1.jpg' })
  url: string;

  @ApiProperty({ description: 'Storage key for the image', example: 'products/123/image-1.jpg' })
  storageKey: string;

  @ApiProperty({ description: 'Display order index', example: 0 })
  orderIndex: number;

  @ApiProperty({ description: 'File size in bytes', example: 102400 })
  fileSize: number;

  @ApiProperty({ description: 'Image upload date' })
  createdAt: Date;
}

export class ProductResponseDto {
  @ApiProperty({ description: 'Product ID', example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @ApiProperty({ description: 'Merchant ID', example: '123e4567-e89b-12d3-a456-426614174001' })
  merchantId: string;

  @ApiProperty({ description: 'Product name', example: 'Wireless Bluetooth Headphones' })
  name: string;

  @ApiProperty({ description: 'Product description', example: 'High-quality wireless headphones' })
  description: string;

  @ApiProperty({ description: 'Product price in USD', example: 99.99 })
  price: number;

  @ApiProperty({ description: 'Available stock quantity', example: 100 })
  stock: number;

  @ApiProperty({ description: 'Product images', type: [ProductImageResponseDto] })
  images: ProductImageResponseDto[];

  @ApiProperty({ description: 'Product creation date' })
  createdAt: Date;

  @ApiProperty({ description: 'Product last update date' })
  updatedAt: Date;
}

export class DeleteProductResponseDto {
  @ApiProperty({ description: 'Indicates if the deletion was successful', example: true })
  success: boolean;
}
