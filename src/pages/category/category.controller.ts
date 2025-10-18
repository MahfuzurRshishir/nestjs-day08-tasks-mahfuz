import { Body, Controller, Delete, Get, Param, Post, Put, Query, Req, UseGuards, Patch } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { CategoryService } from './category.service';
import { ResponsePayload } from '../../interfaces/core/response-payload.interface';

@UseGuards(AuthGuard('jwt'))
@Controller('categories')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) { }

  @Post('create')
  async create(@Req() req: any, @Body() dto: CreateCategoryDto): Promise<ResponsePayload> {
    //console.log('CreateCategoryDto:', dto);
    const userId = req.user?.userId ?? req.user?.sub;
    return this.categoryService.create(userId, dto);
  }

  @Get()
  async findAll(@Req() req: any, @Query() pagination: PaginationDto): Promise<ResponsePayload> {
    const userId = req.user?.userId ?? req.user?.sub;
    return this.categoryService.findAll(userId, pagination);
  }
  @Patch(':id/restore')
  async restore(@Req() req: any, @Param('id') id: string): Promise<ResponsePayload> {
    const userId = req.user?.userId ?? req.user?.sub;
    return this.categoryService.restore(userId, id);
  }

  @Put(':id')
  async update(@Req() req: any, @Param('id') id: string, @Body() dto: UpdateCategoryDto): Promise<ResponsePayload> {
    //console.log('UpdateCategoryDto:', dto);
    const userId = req.user?.userId ?? req.user?.sub;
    return this.categoryService.update(userId, id, dto);
  }

  @Delete(':id')
  async remove(@Req() req: any, @Param('id') id: string): Promise<ResponsePayload> {
    const userId = req.user?.userId ?? req.user?.sub;
    return this.categoryService.softDelete(userId, id);
  }



}
