import { Controller, Get } from '@nestjs/common';
import { ApiGatewayService } from './api-gateway.service';

class HealthResponseDto {
  status: string;
  service: string;
  timestamp: string;
}

@Controller()
export class ApiGatewayController {
  constructor(private readonly apiGatewayService: ApiGatewayService) {}

  @Get()
  getHealth() {
    return {
      status: 'ok',
      service: 'api-gateway',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('hello')
  getHello(): string {
    return this.apiGatewayService.getHello();
  }
}
