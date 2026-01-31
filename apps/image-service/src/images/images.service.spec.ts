import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { ImagesService } from './images.service';
import { StorageService } from '../storage/storage.service';
import { BadRequestException } from '@nestjs/common';

describe('ImagesService', () => {
  let service: ImagesService;
  let storageService: StorageService;

  const mockStorageService = {
    uploadImages: jest.fn(),
    deleteImages: jest.fn(),
    deleteImage: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn().mockImplementation((key: string, defaultValue: any) => {
      const config: Record<string, any> = {
        MAX_IMAGES_PER_PRODUCT: 5,
      };
      return config[key] ?? defaultValue;
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ImagesService,
        { provide: StorageService, useValue: mockStorageService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<ImagesService>(ImagesService);
    storageService = module.get<StorageService>(StorageService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('uploadImages', () => {
    it('should upload images successfully', async () => {
      const images = [
        { buffer: Buffer.from('test'), originalname: 'test.jpg', mimetype: 'image/jpeg', size: 1000 },
      ];
      const uploadedImages = [
        { url: '/uploads/test.jpg', storageKey: 'test.jpg', orderIndex: 0, fileSize: 1000 },
      ];

      mockStorageService.uploadImages.mockResolvedValue(uploadedImages);

      const result = await service.uploadImages('product-uuid', images, 2);

      expect(result).toEqual(uploadedImages);
      expect(mockStorageService.uploadImages).toHaveBeenCalled();
    });

    it('should throw BadRequestException if max images exceeded', async () => {
      const images = [
        { buffer: Buffer.from('test'), originalname: 'test.jpg', mimetype: 'image/jpeg', size: 1000 },
        { buffer: Buffer.from('test'), originalname: 'test2.jpg', mimetype: 'image/jpeg', size: 1000 },
      ];

      await expect(service.uploadImages('product-uuid', images, 4)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('deleteImages', () => {
    it('should delete images successfully', async () => {
      mockStorageService.deleteImages.mockResolvedValue(undefined);

      await expect(service.deleteImages(['key1', 'key2'])).resolves.not.toThrow();
      expect(mockStorageService.deleteImages).toHaveBeenCalledWith(['key1', 'key2']);
    });
  });

  describe('replaceImageAtIndex', () => {
    it('should replace image at specific index', async () => {
      const newImage = {
        buffer: Buffer.from('test'),
        originalname: 'new.jpg',
        mimetype: 'image/jpeg',
        size: 1000,
      };
      const uploadedImage = {
        url: '/uploads/new.jpg',
        storageKey: 'new.jpg',
        orderIndex: 2,
        fileSize: 1000,
      };

      mockStorageService.uploadImages.mockResolvedValue([uploadedImage]);
      mockStorageService.deleteImage.mockResolvedValue(undefined);

      const result = await service.replaceImageAtIndex('product-uuid', newImage, 2, 'old-key');

      expect(result).toEqual(uploadedImage);
      expect(mockStorageService.deleteImage).toHaveBeenCalledWith('old-key');
    });
  });
});
