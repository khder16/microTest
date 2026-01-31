import { DynamicModule, Module } from '@nestjs/common';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({})
export class DatabaseModule {
  /**
   * Register the database module with default configuration from environment
   */
  static forRoot(): DynamicModule {
    return {
      module: DatabaseModule,
      imports: [
        TypeOrmModule.forRootAsync({
          imports: [ConfigModule],
          useFactory: (configService: ConfigService): TypeOrmModuleOptions => ({
            type: 'postgres',
            host: configService.get<string>('DATABASE_HOST', 'localhost'),
            port: configService.get<number>('DATABASE_PORT', 5432),
            username: configService.get<string>('DATABASE_USER', 'postgres'),
            password: configService.get<string>('DATABASE_PASSWORD', 'postgres'),
            database: configService.get<string>('DATABASE_NAME', 'ecommerce'),
            autoLoadEntities: true,
            synchronize: configService.get<string>('NODE_ENV') !== 'production',
            logging: configService.get<string>('NODE_ENV') === 'development',
            retryAttempts: 3,
            retryDelay: 3000,
          }),
          inject: [ConfigService],
        }),
      ],
      exports: [TypeOrmModule],
    };
  }

  /**
   * Register the database module with custom options
   */
  static forRootAsync(options: {
    imports?: any[];
    useFactory: (...args: any[]) => TypeOrmModuleOptions | Promise<TypeOrmModuleOptions>;
    inject?: any[];
  }): DynamicModule {
    return {
      module: DatabaseModule,
      imports: [
        TypeOrmModule.forRootAsync({
          imports: options.imports || [],
          useFactory: options.useFactory,
          inject: options.inject || [],
        }),
      ],
      exports: [TypeOrmModule],
    };
  }
}
