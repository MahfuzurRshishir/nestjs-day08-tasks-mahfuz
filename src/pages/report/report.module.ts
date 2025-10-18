import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ReportService } from './report.service';
import { ReportController } from './report.controller';
import { Expense, ExpenseSchema } from '../expenses/schema/expense.schema';
import { Category, CategorySchema } from '../category/schema/category.schema';
import { Budget, BudgetSchema } from '../budgets/schemas/budget.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'Expense', schema: ExpenseSchema },
      { name: 'Category', schema: CategorySchema },
      { name: Budget.name, schema: BudgetSchema },
    ]),
  ],
  providers: [ReportService],
  controllers: [ReportController],
})
export class ReportModule { }
