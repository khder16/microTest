import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { join } from 'path';
import { GraphQLScalarType, Kind } from 'graphql';
import { JwtStrategy } from './auth/strategy/jwt.strategy';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { GqlRolesGuard } from './guards/gql-roles.guard';
import { RolesGuard } from './guards/roles.guard';
import { ApiGatewayController } from './api-gateway.controller';
import { ApiGatewayService } from './api-gateway.service';
import { AuthRestController } from './auth/controller/auth.controller';
import { ProductsRestController } from './product/controller/products.controller';
import { AuthRabbitmqModule } from './auth/auth-rabbitmq.module';
import { ProductRabbitmqModule } from './product/product-rabbitmq.module';
import { ImageRabbitmqModule } from './rabbitmq/image-rabbitmq.module';
import { AuthGatewayService } from './auth/service/auth-gateway.service';
import { ProductGatewayService } from './product/service/product-gateway.service';
import { AuthResolver } from './auth/resolver/auth.resolver';
import { ProductResolver } from './product/resolver/product.resolver';

// Custom DateTime scalar that handles both Date objects and ISO strings from RabbitMQ
export const DateTimeScalar = new GraphQLScalarType({
  name: 'DateTime',
  description:
    'A date-time string at UTC, such as 2019-12-03T09:54:33Z, compliant with the date-time format.',
  serialize(value: unknown): string | null {
    if (value === null || value === undefined) {
      return null;
    }
    if (value instanceof Date) {
      return value.toISOString();
    }
    if (typeof value === 'string') {
      // Handle ISO string from RabbitMQ serialization - return as-is if valid
      const date = new Date(value);
      if (isNaN(date.getTime())) {
        throw new Error(`Invalid date string: ${value}`);
      }
      return value; // Return the original string if it's already valid ISO format
    }
    if (typeof value === 'number') {
      return new Date(value).toISOString();
    }
    throw new Error(
      `Cannot serialize value as DateTime: ${JSON.stringify(value)}`,
    );
  },
  parseValue(value: unknown): Date {
    if (typeof value === 'string') {
      return new Date(value);
    }
    if (value instanceof Date) {
      return value;
    }
    throw new Error('Invalid date value');
  },
  parseLiteral(ast): Date {
    if (ast.kind === Kind.STRING) {
      return new Date(ast.value);
    }
    if (ast.kind === Kind.INT) {
      return new Date(parseInt(ast.value, 10));
    }
    throw new Error('Invalid date literal');
  },
});

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    GraphQLModule.forRootAsync<ApolloDriverConfig>({
      driver: ApolloDriver,
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        autoSchemaFile: join(process.cwd(), 'apps/api-gateway/src/schema.gql'),
        sortSchema: true,
        playground: configService.get<string>('NODE_ENV') !== 'production',
        introspection: true,
        csrfPrevention: false, // Disable CSRF prevention for development
        context: ({ req, res }: { req: Request; res: Response }) => ({
          req,
          res,
        }),
        buildSchemaOptions: {
          scalarsMap: [{ type: Date, scalar: DateTimeScalar }],
        },
        resolvers: { DateTime: DateTimeScalar },
      }),
      inject: [ConfigService],
    }),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>(
          'JWT_SECRET',
          'your-super-secret-jwt-key',
        ),
        signOptions: {
          expiresIn: '24h' as const,
        },
      }),
      inject: [ConfigService],
    }),
    // RabbitMQ client modules for microservice communication used by REST controllers
    AuthRabbitmqModule,
    ProductRabbitmqModule,
    ImageRabbitmqModule,
  ],
  controllers: [ApiGatewayController, AuthRestController, ProductsRestController],
  providers: [
    ApiGatewayService,
    JwtStrategy,
    JwtAuthGuard,
    GqlRolesGuard,
    RolesGuard,
    // GraphQL resolvers
    AuthResolver,
    ProductResolver,
    // Providers used by REST controllers
    AuthGatewayService,
    ProductGatewayService,
  ],
})
export class ApiGatewayModule {}
