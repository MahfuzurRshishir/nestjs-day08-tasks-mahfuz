import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ExpenseController } from './expense.controller';
import { ExpensesService } from './expense.service';
import { ExpenseSchema } from './schema/expense.schema';
import { CategorySchema } from '../category/schema/category.schema';
import { CategoryModule } from '../category/category.module';
import { FileMeta } from '../uploads/schemas/file-meta.schema';
import { FileMetaSchema } from '../uploads/schemas/file-meta.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'Expense', schema: ExpenseSchema },
      { name: 'Category', schema: CategorySchema },
      { name: FileMeta.name, schema: FileMetaSchema },
    ]),
    CategoryModule,
  ],
  controllers: [ExpenseController],
  providers: [ExpensesService],
  exports: [
    ExpensesService,
    MongooseModule
  ],
})
export class ExpensesModule { }
