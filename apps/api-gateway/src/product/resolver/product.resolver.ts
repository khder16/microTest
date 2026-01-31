import { Resolver, Mutation, Args, Query, ID } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { ProductType } from '../types/product.type';
import { CreateProductInput, UpdateProductInput } from '../input/product.input';
import { ProductGatewayService } from '../service/product-gateway.service';
import { Roles, CurrentUser } from '@app/common';
import { UserRole } from '@app/contracts';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { GqlRolesGuard } from '../../guards/gql-roles.guard';

@Resolver(() => ProductType)
export class ProductResolver {
  constructor(private readonly gatewayService: ProductGatewayService) {}

  @Query(() => [ProductType])
  async products(): Promise<ProductType[]> {
    return this.gatewayService.getAllProducts();
  }

  @Query(() => ProductType)
  async product(@Args('id', { type: () => ID }) id: string): Promise<ProductType> {
    return this.gatewayService.getProduct(id);
  }

  @Query(() => [ProductType])
  @UseGuards(JwtAuthGuard, GqlRolesGuard)
  @Roles(UserRole.MERCHANT)
  async myProducts(@CurrentUser() user: any): Promise<ProductType[]> {
    return this.gatewayService.getProductsByMerchant(user.id);
  }

  @Mutation(() => ProductType)
  @UseGuards(JwtAuthGuard, GqlRolesGuard)
  @Roles(UserRole.MERCHANT)
  async createProduct(
    @Args('input') input: CreateProductInput,
    @CurrentUser() user: any,
  ): Promise<ProductType> {
    return this.gatewayService.createProduct(input, user.id);
  }

  @Mutation(() => ProductType)
  @UseGuards(JwtAuthGuard, GqlRolesGuard)
  @Roles(UserRole.MERCHANT)
  async updateProduct(
    @Args('id', { type: () => ID }) id: string,
    @Args('input') input: UpdateProductInput,
    @CurrentUser() user: any,
  ): Promise<ProductType> {
    return this.gatewayService.updateProduct({
      productId: id,
      merchantId: user.id,
      ...input,
    });
  }

  @Mutation(() => Boolean)
  @UseGuards(JwtAuthGuard, GqlRolesGuard)
  @Roles(UserRole.MERCHANT)
  async deleteProduct(
    @Args('id', { type: () => ID }) id: string,
    @CurrentUser() user: any,
  ): Promise<boolean> {
    const result = await this.gatewayService.deleteProduct(id, user.id);
    return result.success;
  }
}
