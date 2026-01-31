import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { StorageService, ImageFile, UploadedImage } from '../storage/storage.service';

@Injectable()
export class ImagesService {
  private readonly maxImagesPerProduct: number;

  constructor(
    private readonly storageService: StorageService,
    private readonly configService: ConfigService,
  ) {
    this.maxImagesPerProduct = this.configService.get<number>('MAX_IMAGES_PER_PRODUCT', 5);
  }

  async uploadImages(
    productId: string,
    images: ImageFile[],
    currentImageCount: number,
    positions?: number[],
  ): Promise<UploadedImage[]> {
    // Validate max images
    const totalImages = currentImageCount + images.length;
    if (totalImages > this.maxImagesPerProduct) {
      throw new BadRequestException(
        `Maximum ${this.maxImagesPerProduct} images allowed per product. Current: ${currentImageCount}, Trying to add: ${images.length}`,
      );
    }

    return this.storageService.uploadImages(productId, images, positions);
  }

  async deleteImages(storageKeys: string[]): Promise<void> {
    await this.storageService.deleteImages(storageKeys);
  }

  async replaceImageAtIndex(
    productId: string,
    newImage: ImageFile,
    index: number,
    oldStorageKey?: string,
  ): Promise<UploadedImage> {
    // Delete old image if provided
    if (oldStorageKey) {
      await this.storageService.deleteImage(oldStorageKey);
    }

    // Upload new image at the same index
    const [uploadedImage] = await this.storageService.uploadImages(
      productId,
      [newImage],
      [index],
    );

    return uploadedImage;
  }
}
