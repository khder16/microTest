import { Controller } from '@nestjs/common';
import { MessagePattern, Payload, RpcException } from '@nestjs/microservices';
import { AuthService } from './auth.service';
import { MESSAGE_PATTERNS } from '@app/rabbitmq';
import { RegisterDto, LoginDto } from '@app/contracts';

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @MessagePattern(MESSAGE_PATTERNS.AUTH_REGISTER)
  async register(@Payload() dto: RegisterDto) {
    try {
      return await this.authService.register(dto);
    } catch (error) {
      throw new RpcException(error.message || 'Registration failed');
    }
  }

  @MessagePattern(MESSAGE_PATTERNS.AUTH_LOGIN)
  async login(@Payload() dto: LoginDto) {
    try {
      return await this.authService.login(dto);
    } catch (error) {
      throw new RpcException(error.message || 'Login failed');
    }
  }

  @MessagePattern(MESSAGE_PATTERNS.AUTH_VALIDATE_TOKEN)
  async validateToken(@Payload() data: { token: string }) {
    try {
      const payload = await this.authService.validateToken(data.token);
      if (!payload) {
        throw new RpcException('Invalid token');
      }
      return payload;
    } catch (error) {
      throw new RpcException(error.message || 'Token validation failed');
    }
  }

  @MessagePattern(MESSAGE_PATTERNS.AUTH_GET_USER)
  async getUser(@Payload() data: { userId: string }) {
    try {
      const user = await this.authService.getUserById(data.userId);
      if (!user) {
        throw new RpcException('User not found');
      }
      return user;
    } catch (error) {
      throw new RpcException(error.message || 'Failed to get user');
    }
  }
}
