import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ProductGatewayService } from '../service/product-gateway.service';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { RolesGuard } from '../../guards/roles.guard';
import { Roles, CurrentUser, Public } from '@app/common';
import {
  UserRole,
  CreateProductDto,
  UpdateProductDto,
  ProductResponseDto,
  DeleteProductResponseDto,
} from '@app/contracts';

@Controller('api/products')
export class ProductsRestController {
  constructor(private readonly gatewayService: ProductGatewayService) {}

  @Get()
  @Public()
  async findAll(): Promise<ProductResponseDto[]> {
    return this.gatewayService.getAllProducts() ;
  }

  @Get('my-products')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.MERCHANT)
  async findMyProducts(@CurrentUser() user: any): Promise<ProductResponseDto[]> {
    return this.gatewayService.getProductsByMerchant(user.id) ;
  }

  @Get(':id')
  @Public()
  async findOne(@Param('id') id: string): Promise<ProductResponseDto> {
    return this.gatewayService.getProduct(id) ;
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.MERCHANT)
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreateProductDto,
    @CurrentUser() user: any,
  ): Promise<ProductResponseDto> {
    return this.gatewayService.createProduct(dto, user.id) ;
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.MERCHANT)
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateProductDto,
    @CurrentUser() user: any,
  ): Promise<ProductResponseDto> {
    return this.gatewayService.updateProduct({
      productId: id,
      merchantId: user.id,
      ...dto,
    }) ;
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.MERCHANT)
  @HttpCode(HttpStatus.OK)
  async delete(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ): Promise<DeleteProductResponseDto> {
    return this.gatewayService.deleteProduct(id, user.id);
  }
}
