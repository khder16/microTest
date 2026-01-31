import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { ProductsService } from './products.service';
import { Product } from './entities/product.entity';
import { ProductImage } from './entities/product-image.entity';
import { ForbiddenException, NotFoundException } from '@nestjs/common';

describe('ProductsService', () => {
  let service: ProductsService;
  let productRepository: Repository<Product>;
  let productImageRepository: Repository<ProductImage>;

  const mockProduct = {
    id: 'product-uuid',
    merchantId: 'merchant-uuid',
    name: 'Test Product',
    description: 'Test Description',
    price: 99.99,
    stock: 100,
    images: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockProductRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    delete: jest.fn(),
  };

  const mockProductImageRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    count: jest.fn(),
    delete: jest.fn(),
  };

  const mockDataSource = {
    createQueryRunner: jest.fn().mockReturnValue({
      connect: jest.fn(),
      startTransaction: jest.fn(),
      commitTransaction: jest.fn(),
      rollbackTransaction: jest.fn(),
      release: jest.fn(),
      manager: {
        update: jest.fn(),
        delete: jest.fn(),
      },
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: getRepositoryToken(Product), useValue: mockProductRepository },
        { provide: getRepositoryToken(ProductImage), useValue: mockProductImageRepository },
        { provide: DataSource, useValue: mockDataSource },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
    productRepository = module.get<Repository<Product>>(getRepositoryToken(Product));
    productImageRepository = module.get<Repository<ProductImage>>(getRepositoryToken(ProductImage));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new product', async () => {
      const createDto = {
        name: 'Test Product',
        description: 'Test Description',
        price: 99.99,
        stock: 100,
      };

      mockProductRepository.create.mockReturnValue(mockProduct);
      mockProductRepository.save.mockResolvedValue(mockProduct);

      const result = await service.create(createDto, 'merchant-uuid');

      expect(result).toEqual(mockProduct);
      expect(mockProductRepository.create).toHaveBeenCalled();
      expect(mockProductRepository.save).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return all products', async () => {
      mockProductRepository.find.mockResolvedValue([mockProduct]);

      const result = await service.findAll();

      expect(result).toEqual([mockProduct]);
      expect(mockProductRepository.find).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a product by id', async () => {
      mockProductRepository.findOne.mockResolvedValue(mockProduct);

      const result = await service.findOne('product-uuid');

      expect(result).toEqual(mockProduct);
    });

    it('should throw NotFoundException if product not found', async () => {
      mockProductRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('non-existent-uuid')).rejects.toThrow(NotFoundException);
    });
  });

  describe('validateOwnership', () => {
    it('should return product if user is owner', async () => {
      mockProductRepository.findOne.mockResolvedValue(mockProduct);

      const result = await service.validateOwnership('product-uuid', 'merchant-uuid');

      expect(result).toEqual(mockProduct);
    });

    it('should throw ForbiddenException if user is not owner', async () => {
      mockProductRepository.findOne.mockResolvedValue(mockProduct);

      await expect(
        service.validateOwnership('product-uuid', 'other-merchant-uuid'),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('delete', () => {
    it('should delete a product if user is owner', async () => {
      mockProductRepository.findOne.mockResolvedValue(mockProduct);
      mockProductRepository.delete.mockResolvedValue({ affected: 1 });

      await expect(service.delete('product-uuid', 'merchant-uuid')).resolves.not.toThrow();
      expect(mockProductRepository.delete).toHaveBeenCalledWith('product-uuid');
    });

    it('should throw ForbiddenException if user is not owner', async () => {
      mockProductRepository.findOne.mockResolvedValue(mockProduct);

      await expect(service.delete('product-uuid', 'other-merchant-uuid')).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  describe('getImageCount', () => {
    it('should return the count of images for a product', async () => {
      mockProductImageRepository.count.mockResolvedValue(3);

      const result = await service.getImageCount('product-uuid');

      expect(result).toBe(3);
    });
  });
});
