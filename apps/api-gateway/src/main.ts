import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiGatewayModule } from './api-gateway.module';
import {
  RegisterDto,
  LoginDto,
  AuthResponseDto,
  UserResponseDto,
  CreateProductDto,
  UpdateProductDto,
  ImageOrderDto,
  ProductResponseDto,
  DeleteProductResponseDto,
  ProductImageResponseDto,
} from '@app/contracts';

async function bootstrap() {
  const app = await NestFactory.create(ApiGatewayModule);
  const configService = app.get(ConfigService);

  // Enable CORS for browser clients
  app.enableCors({
    origin: true,
    credentials: true,
  });

  // Global validation pipe to enforce DTO validation across the app
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );


  const port = configService.get<number>('API_GATEWAY_PORT', 3000);
  await app.listen(port);

  console.log(`API Gateway is running on http://localhost:${port}`);
  console.log(`GraphQL Playground: http://localhost:${port}/graphql`);
}

bootstrap();
