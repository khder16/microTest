import { Injectable, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { lastValueFrom, timeout, catchError } from 'rxjs';
import { AUTH_SERVICE } from '../auth-rabbitmq.module';
import { MESSAGE_PATTERNS } from '@app/rabbitmq';
import { RegisterDto, LoginDto, AuthResponse, UserPayload } from '@app/contracts';

@Injectable()
export class AuthGatewayService {
  constructor(@Inject(AUTH_SERVICE) private readonly authClient: ClientProxy) {}

  async register(dto: RegisterDto): Promise<AuthResponse> {
    return this.sendMessage(this.authClient, MESSAGE_PATTERNS.AUTH_REGISTER, dto);
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    return this.sendMessage(this.authClient, MESSAGE_PATTERNS.AUTH_LOGIN, dto);
  }

  async getUser(userId: string): Promise<UserPayload> {
    return this.sendMessage(this.authClient, MESSAGE_PATTERNS.AUTH_GET_USER, { userId });
  }

  async validateToken(token: string): Promise<any> {
    return this.sendMessage(this.authClient, MESSAGE_PATTERNS.AUTH_VALIDATE_TOKEN, { token });
  }

  private async sendMessage<T>(
    client: ClientProxy,
    pattern: string,
    data: any,
    timeoutMs: number = 30000,
  ): Promise<T> {
    return lastValueFrom(
      client.send<T>(pattern, data).pipe(
        timeout(timeoutMs),
        catchError((error) => {
          throw error;
        }),
      ),
    );
  }
}
