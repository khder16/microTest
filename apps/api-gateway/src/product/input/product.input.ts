import { InputType, Field, Float, Int, ID } from '@nestjs/graphql';
import {
  IsString,
  IsNumber,
  IsPositive,
  IsInt,
  Min,
  MaxLength,
  IsOptional,
  IsArray,
  IsUUID,
} from 'class-validator';

@InputType()
export class CreateProductInput {
  @Field()
  @IsString()
  @MaxLength(255)
  name: string;

  @Field()
  @IsString()
  @MaxLength(2000)
  description: string;

  @Field(() => Float)
  @IsNumber()
  @IsPositive()
  price: number;

  @Field(() => Int)
  @IsInt()
  @Min(0)
  stock: number;
}

@InputType()
export class ImageOrderInput {
  @Field(() => ID)
  @IsUUID()
  imageId: string;

  @Field(() => Int)
  @IsInt()
  @Min(0)
  newIndex: number;
}

@InputType()
export class UpdateProductInput {
  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  name?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @Field(() => Float, { nullable: true })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  price?: number;

  @Field(() => Int, { nullable: true })
  @IsOptional()
  @IsInt()
  @Min(0)
  stock?: number;

  @Field(() => [ID], { nullable: true })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  imagesToDelete?: string[];

  @Field(() => [ImageOrderInput], { nullable: true })
  @IsOptional()
  @IsArray()
  imageOrder?: ImageOrderInput[];
}
