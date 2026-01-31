import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs/promises';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

export interface UploadedImage {
  url: string;
  storageKey: string;
  orderIndex: number;
  fileSize: number;
}

export interface ImageFile {
  buffer: Buffer;
  originalname: string;
  mimetype: string;
  size: number;
}

@Injectable()
export class StorageService {
  private readonly uploadPath: string;
  private readonly maxImageSize: number;
  private readonly allowedMimeTypes: string[];

  constructor(private readonly configService: ConfigService) {
    this.uploadPath = this.configService.get<string>('UPLOAD_PATH', './uploads');
    this.maxImageSize = this.configService.get<number>('MAX_IMAGE_SIZE', 5 * 1024 * 1024);
    this.allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  }

  async ensureUploadDirectory(): Promise<void> {
    try {
      await fs.access(this.uploadPath);
    } catch {
      await fs.mkdir(this.uploadPath, { recursive: true });
    }
  }

  async uploadImages(
    productId: string,
    images: ImageFile[],
    positions?: number[],
  ): Promise<UploadedImage[]> {
    await this.ensureUploadDirectory();

    const uploadedImages: UploadedImage[] = [];

    for (let i = 0; i < images.length; i++) {
      const image = images[i];
      
      // Validate image
      this.validateImage(image);

      // Generate unique filename
      const ext = this.getExtension(image.mimetype);
      const filename = `${productId}_${uuidv4()}${ext}`;
      const filePath = path.join(this.uploadPath, filename);

      // Write file to disk
      await fs.writeFile(filePath, image.buffer);

      // Determine order index
      const orderIndex = positions && positions[i] !== undefined ? positions[i] : i;

      uploadedImages.push({
        url: `/uploads/${filename}`,
        storageKey: filename,
        orderIndex,
        fileSize: image.size,
      });
    }

    return uploadedImages;
  }

  async deleteImages(storageKeys: string[]): Promise<void> {
    for (const key of storageKeys) {
      try {
        const filePath = path.join(this.uploadPath, key);
        await fs.unlink(filePath);
      } catch (error) {
        // Log error but continue with other deletions
        console.error(`Failed to delete image ${key}:`, error.message);
      }
    }
  }

  async deleteImage(storageKey: string): Promise<void> {
    const filePath = path.join(this.uploadPath, storageKey);
    try {
      await fs.unlink(filePath);
    } catch (error) {
      console.error(`Failed to delete image ${storageKey}:`, error.message);
    }
  }

  private validateImage(image: ImageFile): void {
    if (!this.allowedMimeTypes.includes(image.mimetype)) {
      throw new BadRequestException(
        `Invalid image type. Allowed types: ${this.allowedMimeTypes.join(', ')}`,
      );
    }

    if (image.size > this.maxImageSize) {
      throw new BadRequestException(
        `Image size exceeds maximum allowed size of ${this.maxImageSize / 1024 / 1024}MB`,
      );
    }
  }

  private getExtension(mimetype: string): string {
    const mimeToExt: Record<string, string> = {
      'image/jpeg': '.jpg',
      'image/png': '.png',
      'image/gif': '.gif',
      'image/webp': '.webp',
    };
    return mimeToExt[mimetype] || '.jpg';
  }
}
