import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  findAll(@Query('limit') limit?: string, @Query('skip') skip?: string) {
    return this.productsService.findAll(
      limit ? Number(limit) : 10,
      skip ? Number(skip) : 0,
    );
  }

  // Các route tĩnh phải đặt TRƯỚC route động ':id'
  @Get('search')
  search(@Query('q') q?: string) {
    return this.productsService.search(q);
  }

  @Get('low-stock')
  findLowStock(@Query('threshold') threshold?: string) {
    return this.productsService.findLowStock(threshold ? Number(threshold) : 5);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.findOne(id);
  }

  @Post('add')
  create(@Body() dto: CreateProductDto) {
    return this.productsService.create(dto);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductDto,
  ) {
    return this.productsService.update(id, dto);
  }

  @Delete(':id')
  softDelete(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.softDelete(id);
  }

  @Patch(':id/restore')
  restore(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.restore(id);
  }
}