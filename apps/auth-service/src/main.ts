import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthServiceModule } from './auth-service.module';

async function bootstrap() {
  const app = await NestFactory.create(AuthServiceModule);
  const configService = app.get(ConfigService);

  // Connect RabbitMQ microservice for async message processing
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.RMQ,
    options: {
      urls: [configService.get<string>('RABBITMQ_URL', 'amqp://guest:guest@localhost:5672')],
      queue: configService.get<string>('RABBITMQ_QUEUE_AUTH', 'auth_queue'),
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
  
  const port = configService.get<number>('AUTH_SERVICE_PORT', 3001);
  await app.listen(port);
  
  console.log(`Auth Service is running on http://localhost:${port}`);
  console.log('Auth Service is listening on RabbitMQ');
}

bootstrap();
