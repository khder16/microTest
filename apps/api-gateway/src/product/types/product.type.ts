import { ObjectType, Field, ID, Float, Int } from '@nestjs/graphql';

@ObjectType()
export class ProductImageType {
  @Field(() => ID)
  id: string;

  @Field()
  url: string;

  @Field(() => Int)
  orderIndex: number;

  @Field(() => Int)
  fileSize: number;

  @Field(() => Date)
  createdAt: Date;
}

@ObjectType()
export class ProductType {
  @Field(() => ID)
  id: string;

  @Field(() => ID)
  merchantId: string;

  @Field()
  name: string;

  @Field()
  description: string;

  @Field(() => Float)
  price: number;

  @Field(() => Int)
  stock: number;

  @Field(() => [ProductImageType])
  images: ProductImageType[];

  @Field(() => Date)
  createdAt: Date;

  @Field(() => Date)
  updatedAt: Date;
}
