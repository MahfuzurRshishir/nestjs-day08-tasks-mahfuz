import { Injectable, Logger, InternalServerErrorException, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { ResponsePayload } from '../../interfaces/core/response-payload.interface';
import { CategoryService } from '../category/category.service';
import { FileMeta } from '../uploads/schemas/file-meta.schema';


@Injectable()
export class ExpensesService {
  private logger = new Logger(ExpensesService.name);

  constructor( 
    @InjectModel('Expense') private readonly expenseModel: Model<any>,
      @InjectModel(FileMeta.name) private readonly fileMetaModel: Model<FileMeta>,

    private readonly categoryService: CategoryService,
  ) { }

  // create expense: validate category ownership & not deleted
  async create(userId: string, dto: CreateExpenseDto): Promise<ResponsePayload> {
    // validate category
    const cat = await this.categoryService.findByIdForUser(userId, dto.categoryId);
    if (!cat) {
      throw new BadRequestException('Category not found or inactive');
    }

    const date = dto.date ? new Date(dto.date) : new Date();

    const doc = {
      title: dto.title,
      amount: dto.amount,
      categoryId: new Types.ObjectId(dto.categoryId),
      userId: new Types.ObjectId(userId),
      date,
      note: dto.note ?? null,
      paymentMethod: dto.paymentMethod ?? 'cash',
      tags: dto.tags ?? [],
      receipt: null,
    };

    const created = new this.expenseModel(doc);
    const saved = await created.save();

    return {
      success: true,
      message: 'Expense created',
      data: saved,
    } as ResponsePayload;
  }

  // update expense (owner only)
  async update(userId: string, id: string, dto: UpdateExpenseDto): Promise<ResponsePayload> {
    const exp = await this.expenseModel.findOne({ _id: id, userId: new Types.ObjectId(userId) }).exec();
    if (!exp || exp.isDeleted) throw new NotFoundException('Expense not found');

    // if category change is allowed in future, validate similar to create
    Object.assign(exp, dto);
    const saved = await exp.save();
    return { success: true, message: 'Expense updated', data: saved } as ResponsePayload;
  }

  // soft delete expense
  async softDelete(userId: string, id: string): Promise<ResponsePayload> {
    const exp = await this.expenseModel.findOne({ _id: id, userId: new Types.ObjectId(userId) }).exec();
    if (!exp || exp.isDeleted) throw new NotFoundException('Expense not found');
    exp.isDeleted = true;
    exp.deletedAt = new Date();
    await exp.save();
    return { success: true, message: 'Expense soft-deleted' } as ResponsePayload;
  }

  //restore soft deleted expense
  async restore(userId: string, id: string): Promise<ResponsePayload> {
    const exp = await this.expenseModel.findOne({
      _id: id,
      userId: new Types.ObjectId(userId),
      isDeleted: true,
    }).exec();

    if (!exp) {
      throw new NotFoundException('Deleted expense not found');
    }

    exp.isDeleted = false;
    exp.deletedAt = null;
    await exp.save();

    return {
      success: true,
      message: 'Expense restored',
      data: exp,
    } as ResponsePayload;
  }

  /**
   * List expenses with filters, sorting, and pagination
   */
  async findAllWithFilters(
    userId: string,
    filters: any,
    pagination: { page: number; limit: number },
  ) {
    try {
      const { month, categoryId, paymentMethod, minAmount, maxAmount, q, sort } =
        filters;
      const query: any = { userId, isDeleted: false };

      // ✅ Month filter (YYYY-MM)
      if (month) {
        const [year, monthStr] = month.split('-').map(Number);
        if (!year || !monthStr)
          throw new BadRequestException('Invalid month format (YYYY-MM)');
        const start = new Date(year, monthStr - 1, 1);
        const end = new Date(year, monthStr, 1);
        query.date = { $gte: start, $lt: end };
      }

      // ✅ Category filter
      if (categoryId) query.categoryId = categoryId;

      // ✅ Payment method filter
      if (paymentMethod) query.paymentMethod = paymentMethod;

      // ✅ Amount range filter
      if (minAmount || maxAmount) {
        query.amount = {};
        if (minAmount) query.amount.$gte = Number(minAmount);
        if (maxAmount) query.amount.$lte = Number(maxAmount);
      }

      // ✅ Text search
      if (q) query.title = { $regex: q, $options: 'i' };

      // ✅ Sorting
      const sortOption = sort ? sort.replace(',', ' ') : '-date';

      // ✅ Pagination
      const skip = (pagination.page - 1) * pagination.limit;

      const [items, total] = await Promise.all([
        this.expenseModel
          .find(query)
          .populate('categoryId', 'name slug')
          .sort(sortOption)
          .skip(skip)
          .limit(pagination.limit)
          .lean(),
        this.expenseModel.countDocuments(query),
      ]);

      return {
        success: true,
        message: 'Expenses fetched successfully',
        meta: {
          total,
          page: pagination.page,
          limit: pagination.limit,
          totalPages: Math.ceil(total / pagination.limit),
        },
        data: items,
      };
    } catch (error) {
      this.logger.error('Failed to fetch expenses', error);
      throw new InternalServerErrorException('Failed to fetch expenses');
    }
  }

  // export (controller uses streaming; logic to build CSV/JSON array here)
  async findForExport(userId: string, month?: string, categoryId?: string) {
    const filter: any = { userId: new Types.ObjectId(userId), isDeleted: false };

    if (categoryId) filter.categoryId = new Types.ObjectId(categoryId);

    if (month) {
      const parts = month.split('-');
      const year = Number(parts[0]);
      const mon = Number(parts[1]) - 1;
      const start = new Date(year, mon, 1);
      const end = new Date(year, mon + 1, 1);
      filter.date = { $gte: start, $lt: end };
    }

    // use cursor for streaming large result sets
    return this.expenseModel.find(filter).populate('categoryId', 'name slug').sort({ date: -1 }).cursor();
  }


  // used by recurring service to create concrete expense
  async createFromRecurring(
    userId: string,
    data: { title: string; amount: number; categoryId: string },
    recurringId: string,
  ): Promise<void> {
    await this.expenseModel.create({
      userId,
      title: data.title,
      amount: data.amount,
      categoryId: data.categoryId,
      isRecurring: true,
      recurringExpenseId: recurringId,
      createdAt: new Date(),
    });
  }

  // Check if an expense already exists by idempotencyKey
  //will be check by recurring service before creating expense from recurring
  async existsByIdempotency(idempotencyKey: string): Promise<boolean> {
    if (!idempotencyKey) return false;
    const count = await this.expenseModel.countDocuments({ idempotencyKey });
    return count > 0;
  }


  async updateReceipt(userId: string, expenseId: string, fileId?: string | null): Promise<ResponsePayload> {
    // If fileId is null or empty, detach the receipt
    const update: any = fileId
      ? { receipt: await this.getReceiptMeta(fileId, userId) }
      : { receipt: null };

    const updated = await this.expenseModel.findOneAndUpdate(
      { _id: expenseId, userId, isDeleted: false },
      update,
      { new: true }
    );
    if (!updated) throw new NotFoundException('Expense not found or not yours');
    return {
      success: true,
      message: fileId ? 'Receipt attached' : 'Receipt detached',
      data: updated,
    };
  }

  // Helper to fetch file meta from uploads service/model
  async getReceiptMeta(fileId: string, userId: string) {
    // You may want to inject UploadsService or use the FileMeta model directly
    const fileMeta = await this.fileMetaModel.findOne({ fileId, userId });
    if (!fileMeta) throw new BadRequestException('File not found or not yours');
    return {
      fileId: fileMeta.fileId,
      url: fileMeta.url,
      mime: fileMeta.mime,
      size: fileMeta.size,
    };
  }
}
