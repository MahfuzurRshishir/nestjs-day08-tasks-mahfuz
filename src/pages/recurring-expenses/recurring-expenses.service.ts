import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { RecurringExpenseSchema } from './schemas/recurring-expense.schema';
import { CreateRecurringExpenseDto } from './dto/create-recurring-expense.dto';
import { UpdateRecurringExpenseDto } from './dto/update-recurring-expense.dto';
import { ResponsePayload } from '../../interfaces/core/response-payload.interface';
import { ExpensesService } from '../expenses/expense.service';

@Injectable()
export class RecurringExpensesService {
  constructor(
    @InjectModel('RecurringExpense') private recurringModel: Model<any>,
    private readonly expensesService: ExpensesService,
  ) { }

  // Create new recurring expense
  async create(userId: string, dto: CreateRecurringExpenseDto): Promise<ResponsePayload> {
    const nextRunDate = new Date(dto.startDate);
    const recurring = new this.recurringModel({ ...dto, userId, nextRunDate });
    await recurring.save();

    return { success: true, message: 'Recurring expense created', data: recurring };
  }

  // Get all recurring expenses (for authenticated user)
  async findAll(userId: string): Promise<ResponsePayload> {
    const data = await this.recurringModel.find({ userId, isDeleted: false }).lean();
    return { success: true, message: 'Recurring expenses fetched', data };
  }

  // Update a recurring expense
  async update(userId: string, id: string, dto: UpdateRecurringExpenseDto): Promise<ResponsePayload> {
    const recurring = await this.recurringModel.findOneAndUpdate(
      { _id: id, userId, isDeleted: false },
      { ...dto },
      { new: true },
    );

    if (!recurring) throw new NotFoundException('Recurring expense not found');
    return { success: true, message: 'Recurring expense updated', data: recurring };
  }

  // Delete (soft or hard if requested)
  async delete(userId: string, id: string, permanent = false): Promise<ResponsePayload> {
    if (permanent) {
      await this.recurringModel.deleteOne({ _id: id, userId });
      return { success: true, message: 'Recurring expense permanently deleted' };
    }

    await this.recurringModel.findOneAndUpdate(
      { _id: id, userId },
      { isDeleted: true, deletedAt: new Date() },
    );

    return { success: true, message: 'Recurring expense deleted' };
  }

  //  Worker job – runs daily to create due expenses
  async runRecurringJobs(): Promise<void> {
    const today = new Date();
    const dueList = await this.recurringModel.find({
      nextRunDate: { $lte: today },
      isActive: true,
      isDeleted: false,
    });

    for (const rec of dueList) {
      const idempotencyKey = `${rec._id.toString()}_${rec.nextRunDate.toISOString().split('T')[0]}`;

      // Avoid duplicate runs
      const alreadyExists = await this.expensesService.existsByIdempotency(idempotencyKey);
      if (alreadyExists) continue;

      //  Create actual expense
      await this.expensesService.createFromRecurring(
        rec.userId.toString(),
        {
          title: rec.title,
          amount: rec.amount,
          categoryId: rec.categoryId.toString(),
        },
        idempotencyKey,
      );

      //  Update nextRunDate
      const nextRun = this.calculateNextRunDate(rec.cadence, rec.nextRunDate);
      await this.recurringModel.updateOne(
        { _id: rec._id },
        { lastRunDate: rec.nextRunDate, nextRunDate: nextRun },
      );
    }
  }

  private calculateNextRunDate(cadence: string, current: Date): Date {
    const next = new Date(current);
    if (cadence === 'daily') next.setDate(next.getDate() + 1);
    else if (cadence === 'weekly') next.setDate(next.getDate() + 7);
    else if (cadence === 'monthly') next.setMonth(next.getMonth() + 1);
    return next;
  }
}
