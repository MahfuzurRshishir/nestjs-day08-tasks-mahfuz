import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RecurringExpensesController } from './recurring-expenses.controller';
import { RecurringExpensesService } from './recurring-expenses.service';
import { RecurringExpenseSchema } from './schemas/recurring-expense.schema';
import { ExpensesModule } from '../expenses/expense.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: 'RecurringExpense', schema: RecurringExpenseSchema }]),
    ExpensesModule,
  ],
  controllers: [RecurringExpensesController],
  providers: [RecurringExpensesService],
  exports: [RecurringExpensesService],
})
export class RecurringExpensesModule {}
