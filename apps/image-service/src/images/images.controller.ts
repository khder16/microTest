import { Controller } from '@nestjs/common';
import { MessagePattern, Payload, RpcException, Ctx, RmqContext } from '@nestjs/microservices';
import { ImagesService } from './images.service';
import { MESSAGE_PATTERNS } from '@app/rabbitmq';

interface ImageUploadData {
  productId: string;
  images: any[];
  positions?: number[];
  currentImageCount: number;
}

interface ImageDeleteData {
  productId: string;
  imageIds: string[];
  storageKeys: string[];
}

interface ImageReorderData {
  productId: string;
  imageOrder: Array<{ imageId: string; newIndex: number }>;
}

@Controller()
export class ImagesController {
  constructor(
    private readonly imagesService: ImagesService,
  ) {}

  @MessagePattern(MESSAGE_PATTERNS.IMAGE_UPLOAD)
  async handleImageUpload(
    @Payload() data: ImageUploadData,
    @Ctx() context: RmqContext,
  ) {
    try {
      const { productId, images, positions, currentImageCount } = data;

      const uploadedImages = await this.imagesService.uploadImages(
        productId,
        images,
        currentImageCount,
        positions,
      );

      return {
        success: true,
        productId,
        images: uploadedImages,
      };
    } catch (error) {
      throw new RpcException(error.message || 'Failed to upload images');
    }
  }

  @MessagePattern(MESSAGE_PATTERNS.IMAGE_DELETE)
  async handleImageDelete(@Payload() data: ImageDeleteData) {
    try {
      const { storageKeys } = data;

      await this.imagesService.deleteImages(storageKeys);

      return {
        success: true,
        deletedKeys: storageKeys,
      };
    } catch (error) {
      throw new RpcException(error.message || 'Failed to delete images');
    }
  }

  @MessagePattern(MESSAGE_PATTERNS.IMAGE_REORDER)
  async handleImageReorder(@Payload() data: ImageReorderData) {
    try {
      // Image reordering is handled by product service at database level
      // This just acknowledges the request
      return {
        success: true,
        productId: data.productId,
        newOrder: data.imageOrder,
      };
    } catch (error) {
      throw new RpcException(error.message || 'Failed to reorder images');
    }
  }
}
