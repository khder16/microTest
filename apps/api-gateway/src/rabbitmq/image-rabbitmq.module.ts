import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { QUEUES } from '@app/rabbitmq';

// Token used to inject the Image microservice client via RabbitMQ
export const IMAGE_SERVICE = 'IMAGE_SERVICE';

@Module({
  imports: [
    // Register a RabbitMQ client to communicate with the Image microservice
    ClientsModule.registerAsync([
      {
        name: IMAGE_SERVICE,
        imports: [ConfigModule],
        useFactory: (configService: ConfigService) => ({
          transport: Transport.RMQ,
          options: {
            urls: [configService.get<string>('RABBITMQ_URL', 'amqp://guest:guest@localhost:5672')],
            queue: QUEUES.IMAGE,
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
export class ImageRabbitmqModule {}
