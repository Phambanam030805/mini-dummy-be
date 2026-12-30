import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

export interface Product {
  id: number;
  title: string;
  price: number;
  stock: number;
  isDeleted: boolean;
}

@Injectable()
export class ProductsService {
  private nextId = 4;
  private products: Product[] = [
    { id: 1, title: 'iPhone 15 Demo', price: 999, stock: 12, isDeleted: false },
    { id: 2, title: 'Tai nghe Bluetooth', price: 49, stock: 3, isDeleted: false },
    { id: 3, title: 'Chuột không dây', price: 25, stock: 5, isDeleted: false },
  ];

  findAll(limit = 10, skip = 0) {
    const active = this.products.filter((p) => !p.isDeleted);
    return {
      products: active.slice(skip, skip + limit),
      total: active.length,
      skip,
      limit,
    };
  }

  search(q = '') {
    const keyword = q.trim().toLowerCase();
    return this.products.filter(
      (p) => !p.isDeleted && p.title.toLowerCase().includes(keyword),
    );
  }

  findLowStock(threshold = 5) {
    return this.products.filter((p) => !p.isDeleted && p.stock <= threshold);
  }

  findOne(id: number) {
    const item = this.products.find((p) => p.id === id && !p.isDeleted);
    if (!item) {
      throw new NotFoundException(`Không tìm thấy sản phẩm id=${id}`);
    }
    return item;
  }

  create(dto: CreateProductDto) {
    const created: Product = {
      id: this.nextId++,
      ...dto,
      isDeleted: false,
    };
    this.products.push(created);
    return created;
  }

  update(id: number, dto: UpdateProductDto) {
    const item = this.findOne(id);
    Object.assign(item, dto);
    return item;
  }

  softDelete(id: number) {
    const item = this.findOne(id);
    item.isDeleted = true;
    return { id: item.id, isDeleted: true };
  }

  restore(id: number) {
    const item = this.products.find((p) => p.id === id && p.isDeleted);
    if (!item) {
      throw new NotFoundException(`Không có sản phẩm id=${id} trong thùng rác`);
    }
    item.isDeleted = false;
    return item;
  }
}