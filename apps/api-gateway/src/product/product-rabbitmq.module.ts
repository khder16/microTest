import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { QUEUES } from '@app/rabbitmq';

// Token used to inject the Product microservice client via RabbitMQ
export const PRODUCT_SERVICE = 'PRODUCT_SERVICE';

@Module({
  imports: [
    // Register a RabbitMQ client to communicate with the Product microservice
    ClientsModule.registerAsync([
      {
        name: PRODUCT_SERVICE,
        imports: [ConfigModule],
        useFactory: (configService: ConfigService) => ({
          transport: Transport.RMQ,
          options: {
            urls: [configService.get<string>('RABBITMQ_URL', 'amqp://guest:guest@localhost:5672')],
            queue: QUEUES.PRODUCT,
            queueOptions: {
              durable: true,
            },
          },
        }),
        inject: [ConfigService],
      },
    ]),
  ],
  exports: [ClientsModule],
})
export class ProductRabbitmqModule {}
