import { Injectable, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { lastValueFrom, timeout, catchError } from 'rxjs';
import { PRODUCT_SERVICE } from '../product-rabbitmq.module';
import { IMAGE_SERVICE } from '../../rabbitmq/image-rabbitmq.module';
import { MESSAGE_PATTERNS } from '@app/rabbitmq';
import {
  CreateProductDto,
  UpdateProductPayload,
  ProductPayload,
} from '@app/contracts';

@Injectable()
export class ProductGatewayService {
  constructor(
    @Inject(PRODUCT_SERVICE) private readonly productClient: ClientProxy,
    @Inject(IMAGE_SERVICE) private readonly imageClient: ClientProxy,
  ) {}

  async createProduct(dto: CreateProductDto, merchantId: string): Promise<ProductPayload> {
    return this.sendMessage(this.productClient, MESSAGE_PATTERNS.PRODUCT_CREATE, {
      dto,
      merchantId,
    });
  }

  async updateProduct(payload: UpdateProductPayload): Promise<ProductPayload> {
    return this.sendMessage(this.productClient, MESSAGE_PATTERNS.PRODUCT_UPDATE, payload);
  }

  async deleteProduct(productId: string, merchantId: string): Promise<{ success: boolean }> {
    return this.sendMessage(this.productClient, MESSAGE_PATTERNS.PRODUCT_DELETE, {
      productId,
      merchantId,
    });
  }

  async getProduct(productId: string): Promise<ProductPayload> {
    return this.sendMessage(this.productClient, MESSAGE_PATTERNS.PRODUCT_GET_ONE, { productId });
  }

  async getAllProducts(): Promise<ProductPayload[]> {
    return this.sendMessage(this.productClient, MESSAGE_PATTERNS.PRODUCT_GET_ALL, {});
  }

  async getProductsByMerchant(merchantId: string): Promise<ProductPayload[]> {
    return this.sendMessage(this.productClient, MESSAGE_PATTERNS.PRODUCT_GET_BY_MERCHANT, {
      merchantId,
    });
  }

  async uploadImages(
    productId: string,
    images: any[],
    currentImageCount: number,
    positions?: number[],
  ): Promise<any> {
    return this.sendMessage(this.imageClient, MESSAGE_PATTERNS.IMAGE_UPLOAD, {
      productId,
      images,
      currentImageCount,
      positions,
    });
  }

  async deleteImages(productId: string, imageIds: string[], storageKeys: string[]): Promise<any> {
    return this.sendMessage(this.imageClient, MESSAGE_PATTERNS.IMAGE_DELETE, {
      productId,
      imageIds,
      storageKeys,
    });
  }

  private async sendMessage<T>(
    client: ClientProxy,
    pattern: string,
    data: any,
    timeoutMs: number = 30000,
  ): Promise<T> {
    return lastValueFrom(
      client.send<T>(pattern, data).pipe(
        timeout(timeoutMs),
        catchError((error) => {
          throw error;
        }),
      ),
    );
  }
}
