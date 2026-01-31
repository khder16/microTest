import { Controller, Get } from '@nestjs/common';
import { ProductServiceService } from './product-service.service';

@Controller()
export class ProductServiceController {
  constructor(private readonly productServiceService: ProductServiceService) {}

  @Get()
  getHealth() {
    return {
      status: 'ok',
      service: 'product-service',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('hello')
  getHello(): string {
    return this.productServiceService.getHello();
  }
}
