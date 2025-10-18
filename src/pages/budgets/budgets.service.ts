import {
  Injectable,
  ConflictException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Budget } from './schemas/budget.schema';
import { CreateBudgetDto } from './dto/create-budget.dto';
import { UpdateBudgetDto } from './dto/update-budget.dto';
import { ResponsePayload } from '../../interfaces/core/response-payload.interface';

@Injectable()
export class BudgetsService {
  constructor(@InjectModel(Budget.name) private budgetModel: Model<Budget>) { }

  async create(userId: string, dto: CreateBudgetDto): Promise<ResponsePayload> {
    try {
      const exists = await this.budgetModel.findOne({
        userId,
        month: dto.month,
        categoryId: dto.categoryId ?? null,
      });

      if (exists) {
        throw new ConflictException({
          code: 'BUDGET_DUPLICATE',
          message: 'Budget already exists for this month and category',
        });
      }

      const newBudget = new this.budgetModel({
        ...dto,
        userId,
      });
      const saved = await newBudget.save();

      return {
        success: true,
        message: 'Budget created successfully',
        data: saved,
      };
    } catch (err) {
      throw err;
    }
  }

  async findAll(userId: string, month?: string): Promise<ResponsePayload> {
    const filter: any = { userId };
    if (month) filter.month = month;

    const data = await this.budgetModel
      .find(filter)
      .populate('categoryId', 'name slug')
      .sort({ month: -1 })
      .lean();

    return { success: true, message: 'Budgets fetched successfully', data };
  }

  async update(userId: string, id: string, dto: UpdateBudgetDto): Promise<ResponsePayload> {
    const budget = await this.budgetModel.findById(id);
    if (!budget) throw new NotFoundException('Budget not found');
    if (budget.userId.toString() !== userId) throw new ForbiddenException('Access denied');

    Object.assign(budget, dto);
    const updated = await budget.save();

    return { success: true, message: 'Budget updated successfully', data: updated };
  }

  async delete(userId: string, id: string): Promise<ResponsePayload> {
    const budget = await this.budgetModel.findById(id);
    if (!budget) throw new NotFoundException('Budget not found');
    if (budget.userId.toString() !== userId) throw new ForbiddenException('Access denied');

    await this.budgetModel.findByIdAndDelete(id);

    return { success: true, message: 'Budget deleted successfully' };
  }
}
