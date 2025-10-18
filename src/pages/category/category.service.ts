import { Injectable, Logger, BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { ResponsePayload } from '../../interfaces/core/response-payload.interface';

@Injectable()
export class CategoryService {
  private logger = new Logger(CategoryService.name);

  constructor(@InjectModel('Category') private readonly categoryModel: Model<any>) { }

  private toSlug(value: string): string {
    return value
      .trim()
      .replace(/[^A-Z0-9]+/gi, '-')
      .replace(/^-+|-+$/g, '')
      .toLowerCase();
  }

  // Create category under user
  async create(userId: string, dto: CreateCategoryDto): Promise<ResponsePayload> {
    try {
      const slug = dto.slug ? this.toSlug(dto.slug) : this.toSlug(dto.name);
      const doc = {
        name: dto.name,
        slug,
        color: dto.color ?? null,
        icon: dto.icon ?? null,
        userId: new Types.ObjectId(userId),
      };

      const created = new this.categoryModel(doc);
      const saved = await created.save();
      return { success: true, message: 'Category created', data: saved } as ResponsePayload;
    } catch (err: any) {
      // handle duplicate (userId, slug) unique index
      if (err && err.code === 11000) {
        throw new ConflictException('Category slug already exists for this user');
      }
      this.logger.error(err);
      throw err;
    }
  }

  // List categories for user (not deleted)
  async findAll(userId: string, pagination: PaginationDto): Promise<ResponsePayload> {
    const page = pagination.page ?? 1;
    const limit = pagination.limit ?? 10;
    const skip = (page - 1) * limit;

    const filter = { userId: new Types.ObjectId(userId), isDeleted: false };

    const [data, count] = await Promise.all([
      this.categoryModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      this.categoryModel.countDocuments(filter),
    ]);

    return { success: true, message: 'Categories fetched', data, count } as ResponsePayload;
  }

  // Update a category (only owner)
  async update(userId: string, id: string, dto: UpdateCategoryDto): Promise<ResponsePayload> {
    try {
      // ensure category exists and belongs to user
      const cat = await this.categoryModel.findOne({
        _id: id,
        userId: new Types.ObjectId(userId),
      }).exec();

      if (!cat || cat.isDeleted) {
        throw new NotFoundException('Category not found');
      }

      // prepare update payload with only defined fields
      const updatePayload: Partial<UpdateCategoryDto> = {};

      if (dto.name !== undefined) {
        updatePayload.name = dto.name;
        if (!dto.slug) {
          updatePayload.slug = this.toSlug(dto.name);
        }
      }

      if (dto.slug !== undefined) {
        updatePayload.slug = this.toSlug(dto.slug);
      }

      if (dto.color !== undefined) {
        updatePayload.color = dto.color;
      }

      if (dto.icon !== undefined) {
        updatePayload.icon = dto.icon;
      }

      // apply updates
      Object.assign(cat, updatePayload);
      const saved = await cat.save();

      return {
        success: true,
        message: 'Category updated',
        data: saved,
      } as ResponsePayload;
    } catch (err: any) {
      if (err?.code === 11000) {
        throw new ConflictException('Category slug already exists for this user');
      }
      throw err;
    }
  }


  // Soft delete
  async softDelete(userId: string, id: string): Promise<ResponsePayload> {
    const cat = await this.categoryModel.findOne({ _id: id, userId: new Types.ObjectId(userId) }).exec();
    if (!cat || cat.isDeleted) {
      throw new NotFoundException('Category not found');
    }
    cat.isDeleted = true;
    cat.deletedAt = new Date();
    await cat.save();
    return { success: true, message: 'Category soft-deleted' } as ResponsePayload;
  }

  // helper used by Expense service to validate category
  async findByIdForUser(userId: string, id: string) {
    return this.categoryModel.findOne({ _id: id, userId: new Types.ObjectId(userId), isDeleted: false }).exec();
  }
  async restore(userId: string, id: string): Promise<ResponsePayload> {
    const cat = await this.categoryModel.findOne({
      _id: id,
      userId: new Types.ObjectId(userId),
      isDeleted: true,
    }).exec();

    if (!cat) {
      throw new NotFoundException('Deleted category not found');
    }

    cat.isDeleted = false;
    cat.deletedAt = null;
    await cat.save();

    return {
      success: true,
      message: 'Category restored',
      data: cat,
    } as ResponsePayload;
  }

}
