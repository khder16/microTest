import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Product } from './entities/product.entity';
import { ProductImage } from './entities/product-image.entity';
import {
  CreateProductDto,
  UpdateProductPayload,
  ProductPayload,
} from '@app/contracts';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(ProductImage)
    private readonly productImageRepository: Repository<ProductImage>,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateProductDto, merchantId: string): Promise<Product> {
    const product = this.productRepository.create({
      ...dto,
      merchantId,
      images: [],
    });
    return this.productRepository.save(product);
  }

  async findAll(): Promise<Product[]> {
    return this.productRepository.find({
      relations: ['images'],
      order: {
        createdAt: 'DESC',
        images: {
          orderIndex: 'ASC',
        },
      },
    });
  }

  async findByMerchant(merchantId: string): Promise<Product[]> {
    return this.productRepository.find({
      where: { merchantId },
      relations: ['images'],
      order: {
        createdAt: 'DESC',
        images: {
          orderIndex: 'ASC',
        },
      },
    });
  }

  async findOne(id: string): Promise<Product> {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: ['images'],
      order: {
        images: {
          orderIndex: 'ASC',
        },
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async update(payload: UpdateProductPayload): Promise<Product> {
    const { productId, merchantId, imagesToDelete, imageOrder, ...updateData } = payload;

    // Validate ownership
    const product = await this.validateOwnership(productId, merchantId);

    // Start a transaction for complex updates
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Handle image deletion
      if (imagesToDelete && imagesToDelete.length > 0) {
        await this.handleImageDeletion(product, imagesToDelete, queryRunner);
      }

      // Handle image reordering
      if (imageOrder && imageOrder.length > 0) {
        await this.handleImageReorder(productId, imageOrder, queryRunner);
      }

      // Update product fields
      if (Object.keys(updateData).length > 0) {
        await queryRunner.manager.update(Product, productId, updateData);
      }

      await queryRunner.commitTransaction();

      // Return updated product
      return this.findOne(productId);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async delete(productId: string, merchantId: string): Promise<void> {
    await this.validateOwnership(productId, merchantId);
    await this.productRepository.delete(productId);
  }

  async validateOwnership(productId: string, merchantId: string): Promise<Product> {
    const product = await this.findOne(productId);

    if (product.merchantId !== merchantId) {
      throw new ForbiddenException('You can only edit your own products');
    }

    return product;
  }

  private async handleImageDeletion(
    product: Product,
    imageIds: string[],
    queryRunner: any,
  ): Promise<string[]> {
    const currentImageCount = product.images.length;
    const deleteCount = imageIds.length;

    // Validate at least 1 image remains
    if (currentImageCount - deleteCount < 1) {
      throw new BadRequestException('At least 1 image must remain per product');
    }

    // Get storage keys for deletion
    const imagesToDelete = await this.productImageRepository.find({
      where: imageIds.map((id) => ({ id, productId: product.id })),
    });

    const storageKeys = imagesToDelete.map((img) => img.storageKey);

    // Delete from database
    await queryRunner.manager.delete(ProductImage, imageIds);

    return storageKeys;
  }

  private async handleImageReorder(
    productId: string,
    imageOrder: Array<{ imageId: string; newIndex: number }>,
    queryRunner: any,
  ): Promise<void> {
    for (const { imageId, newIndex } of imageOrder) {
      await queryRunner.manager.update(
        ProductImage,
        { id: imageId, productId },
        { orderIndex: newIndex },
      );
    }
  }

  async addImages(
    productId: string,
    images: Array<{
      url: string;
      storageKey: string;
      orderIndex: number;
      fileSize: number;
    }>,
  ): Promise<ProductImage[]> {
    const product = await this.findOne(productId);
    
    // Validate max 5 images
    const totalImages = product.images.length + images.length;
    if (totalImages > 5) {
      throw new BadRequestException('Maximum 5 images allowed per product');
    }

    const newImages = images.map((img) =>
      this.productImageRepository.create({
        ...img,
        productId,
      }),
    );

    return this.productImageRepository.save(newImages);
  }

  async getImageCount(productId: string): Promise<number> {
    return this.productImageRepository.count({ where: { productId } });
  }

  toPayload(product: Product): ProductPayload {
    return {
      id: product.id,
      merchantId: product.merchantId,
      name: product.name,
      description: product.description,
      price: Number(product.price),
      stock: product.stock,
      images: product.images.map((img) => ({
        id: img.id,
        url: img.url,
        storageKey: img.storageKey,
        orderIndex: img.orderIndex,
        fileSize: img.fileSize,
        createdAt: img.createdAt,
      })),
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    };
  }
}
