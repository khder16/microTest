import { DynamicModule, Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { RabbitmqService } from './rabbitmq.service';
import { RABBITMQ_SERVICE } from './constants';

interface RabbitmqModuleOptions {
  queue: string;
}

@Module({})
export class RabbitmqModule {
  /**
   * Register RabbitMQ module with a specific queue
   */
  static register(options: RabbitmqModuleOptions): DynamicModule {
    return {
      module: RabbitmqModule,
      imports: [
        ClientsModule.registerAsync([
          {
            name: RABBITMQ_SERVICE,
            imports: [ConfigModule],
            useFactory: (configService: ConfigService) => ({
              transport: Transport.RMQ,
              options: {
                urls: [configService.get<string>('RABBITMQ_URL', 'amqp://guest:guest@localhost:5672')],
                queue: options.queue,
                queueOptions: {
                  durable: true,
                },
                prefetchCount: 1,
                noAck: false,
                persistent: true,
              },
            }),
            inject: [ConfigService],
          },
        ]),
      ],
      providers: [RabbitmqService],
      exports: [RabbitmqService],
    };
  }

  /**
   * Register RabbitMQ module for async configuration
   */
  static registerAsync(options: {
    queue: string;
    imports?: any[];
  }): DynamicModule {
    return {
      module: RabbitmqModule,
      imports: [
        ...(options.imports || []),
        ClientsModule.registerAsync([
          {
            name: RABBITMQ_SERVICE,
            imports: [ConfigModule],
            useFactory: (configService: ConfigService) => ({
              transport: Transport.RMQ,
              options: {
                urls: [configService.get<string>('RABBITMQ_URL', 'amqp://guest:guest@localhost:5672')],
                queue: options.queue,
                queueOptions: {
                  durable: true,
                },
                prefetchCount: 1,
                noAck: false,
                persistent: true,
              },
            }),
            inject: [ConfigService],
          },
        ]),
      ],
      providers: [RabbitmqService],
      exports: [RabbitmqService],
    };
  }
}
