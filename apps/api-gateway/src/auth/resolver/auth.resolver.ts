import { Resolver, Mutation, Args, Query } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { AuthResponseType, UserType } from '../types/user.type';
import { RegisterInput, LoginInput } from '../input/auth.input';
import { AuthGatewayService } from '../service/auth-gateway.service';
import { Public, CurrentUser } from '@app/common';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';

@Resolver()
export class AuthResolver {
  constructor(private readonly gatewayService: AuthGatewayService) {}

  @Mutation(() => AuthResponseType)
  @Public()
  async register(@Args('input') input: RegisterInput): Promise<AuthResponseType> {
    return this.gatewayService.register(input);
  }

  @Mutation(() => AuthResponseType)
  @Public()
  async login(@Args('input') input: LoginInput): Promise<AuthResponseType> {
    return this.gatewayService.login(input);
  }

  @Query(() => UserType)
  @UseGuards(JwtAuthGuard)
  async me(@CurrentUser() user: any): Promise<UserType> {
    return this.gatewayService.getUser(user.id);
  }
}
