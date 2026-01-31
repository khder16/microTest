import { Controller, Get } from '@nestjs/common';
import { ImageServiceService } from './image-service.service';

@Controller()
export class ImageServiceController {
  constructor(private readonly imageServiceService: ImageServiceService) {}

  @Get()
  getHealth() {
    return {
      status: 'ok',
      service: 'image-service',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('hello')
  getHello(): string {
    return this.imageServiceService.getHello();
  }
}
