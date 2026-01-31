import { IsString, IsNumber, IsPositive, IsInt, Min, MaxLength, IsOptional, IsArray, IsUUID, ValidateNested, ArrayMaxSize } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ImageOrderDto {
  @ApiProperty({
    description: 'Image ID to reorder',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  imageId: string;

  @ApiProperty({
    description: 'New position index for the image',
    example: 0,
    minimum: 0,
  })
  @IsInt()
  @Min(0)
  newIndex: number;
}

export class UpdateProductDto {
  @ApiPropertyOptional({
    description: 'Product name',
    example: 'Updated Product Name',
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  name?: string;

  @ApiPropertyOptional({
    description: 'Product description',
    example: 'Updated product description with more details.',
    maxLength: 2000,
  })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @ApiPropertyOptional({
    description: 'Product price in USD',
    example: 149.99,
    minimum: 0.01,
  })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  price?: number;

  @ApiPropertyOptional({
    description: 'Available stock quantity',
    example: 50,
    minimum: 0,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  stock?: number;

  @ApiPropertyOptional({
    description: 'Array of image IDs to delete',
    type: [String],
    example: ['123e4567-e89b-12d3-a456-426614174000'],
  })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  imagesToDelete?: string[];

  @ApiPropertyOptional({
    description: 'Array of image order changes',
    type: [ImageOrderDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ImageOrderDto)
  imageOrder?: ImageOrderDto[];
}

export class UpdateProductPayload extends UpdateProductDto {
  @ApiProperty({ description: 'Product ID' })
  productId: string;

  @ApiProperty({ description: 'Merchant ID' })
  merchantId: string;

  @ApiPropertyOptional({ description: 'New images to upload' })
  newImages?: any[];

  @ApiPropertyOptional({ description: 'Positions for new images' })
  imagePositions?: number[];
}
