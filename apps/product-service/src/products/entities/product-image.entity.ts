import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  Unique,
} from 'typeorm';
import { Product } from './product.entity';

@Entity('product_images')
@Unique('UQ_product_image_order', ['productId', 'orderIndex'])
export class ProductImage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid', { name: 'product_id' })
  @Index()
  productId: string;

  @Column()
  url: string;

  @Column({ name: 'storage_key' })
  storageKey: string;

  @Column('int', { name: 'order_index' })
  orderIndex: number;

  @Column('int', { name: 'file_size' })
  fileSize: number;

  @ManyToOne(() => Product, (product) => product.images, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
