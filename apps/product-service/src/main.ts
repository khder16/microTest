import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ProductServiceModule } from './product-service.module';

async function bootstrap() {
  const app = await NestFactory.create(ProductServiceModule);
  const configService = app.get(ConfigService);

  // Connect RabbitMQ microservice for async message processing
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.RMQ,
    options: {
      urls: [configService.get<string>('RABBITMQ_URL', 'amqp://guest:guest@localhost:5672')],
      queue: configService.get<string>('RABBITMQ_QUEUE_PRODUCT', 'product_queue'),
      queueOptions: {
        durable: true,
      },
      prefetchCount: 1,
      noAck: true, // Auto-acknowledge messages to prevent stuck unacked messages on errors
    },
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );


  await app.startAllMicroservices();
  
  const port = configService.get<number>('PRODUCT_SERVICE_PORT', 3002);
  await app.listen(port);
  
  console.log(`Product Service is running on http://localhost:${port}`);
  console.log('Product Service is listening on RabbitMQ');
}

bootstrap();
