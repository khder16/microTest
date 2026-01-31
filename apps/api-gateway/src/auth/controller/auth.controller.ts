import { Controller, Post, Get, Body, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthGatewayService } from '../service/auth-gateway.service';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { Public, CurrentUser } from '@app/common';
import {
  RegisterDto,
  LoginDto,
  AuthResponseDto,
  UserResponseDto,
} from '@app/contracts';

@Controller('api/auth')
export class AuthRestController {
  constructor(private readonly gatewayService: AuthGatewayService) {}

  @Post('register')
  @Public()
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() dto: RegisterDto): Promise<AuthResponseDto> {
    return this.gatewayService.register(dto) ;
  }

  @Post('login')
  @Public()
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: LoginDto): Promise<AuthResponseDto> {
    return this.gatewayService.login(dto) ;
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async me(@CurrentUser() user: any): Promise<UserResponseDto> {
    return this.gatewayService.getUser(user.id) ;
  }
}
