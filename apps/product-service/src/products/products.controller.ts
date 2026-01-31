import { Controller } from '@nestjs/common';
import { MessagePattern, Payload, RpcException, EventPattern } from '@nestjs/microservices';
import { ProductsService } from './products.service';
import { MESSAGE_PATTERNS, EVENT_PATTERNS } from '@app/rabbitmq';
import { CreateProductDto, UpdateProductPayload } from '@app/contracts';

@Controller()
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @MessagePattern(MESSAGE_PATTERNS.PRODUCT_CREATE)
  async create(@Payload() data: { dto: CreateProductDto; merchantId: string }) {
    try {
      const product = await this.productsService.create(data.dto, data.merchantId);
      return this.productsService.toPayload(product);
    } catch (error) {
      throw new RpcException(error.message || 'Failed to create product');
    }
  }

  @MessagePattern(MESSAGE_PATTERNS.PRODUCT_UPDATE)
  async update(@Payload() payload: UpdateProductPayload) {
    try {
      const product = await this.productsService.update(payload);
      return this.productsService.toPayload(product);
    } catch (error) {
      throw new RpcException(error.message || 'Failed to update product');
    }
  }

  @MessagePattern(MESSAGE_PATTERNS.PRODUCT_DELETE)
  async delete(@Payload() data: { productId: string; merchantId: string }) {
    try {
      await this.productsService.delete(data.productId, data.merchantId);
      return { success: true };
    } catch (error) {
      throw new RpcException(error.message || 'Failed to delete product');
    }
  }

  @MessagePattern(MESSAGE_PATTERNS.PRODUCT_GET_ONE)
  async findOne(@Payload() data: { productId: string }) {
    try {
      const product = await this.productsService.findOne(data.productId);
      return this.productsService.toPayload(product);
    } catch (error) {
      throw new RpcException(error.message || 'Product not found');
    }
  }

  @MessagePattern(MESSAGE_PATTERNS.PRODUCT_GET_ALL)
  async findAll() {
    try {
      const products = await this.productsService.findAll();
      return products.map((p) => this.productsService.toPayload(p));
    } catch (error) {
      throw new RpcException(error.message || 'Failed to get products');
    }
  }

  @MessagePattern(MESSAGE_PATTERNS.PRODUCT_GET_BY_MERCHANT)
  async findByMerchant(@Payload() data: { merchantId: string }) {
    try {
      const products = await this.productsService.findByMerchant(data.merchantId);
      return products.map((p) => this.productsService.toPayload(p));
    } catch (error) {
      throw new RpcException(error.message || 'Failed to get products');
    }
  }

  // Event handler for when images are uploaded
  @EventPattern(EVENT_PATTERNS.IMAGES_UPLOADED)
  async handleImagesUploaded(
    @Payload() data: {
      productId: string;
      images: Array<{
        url: string;
        storageKey: string;
        orderIndex: number;
        fileSize: number;
      }>;
    },
  ) {
    try {
      await this.productsService.addImages(data.productId, data.images);
    } catch (error) {
      console.error('Failed to add images to product:', error);
    }
  }
}
