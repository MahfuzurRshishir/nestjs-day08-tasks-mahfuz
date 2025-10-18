import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { CategoryModule } from './pages/category/category.module';
import configuration from './config/configuration';
import { AppService } from './app.service';
import { ExpensesModule } from './pages/expenses/expense.module';
import { ReportModule } from './pages/report/report.module';
import { AppController } from './app.controller';
import { UsersModule } from './pages/users/users.module';
import { AuthModule } from './pages/auth/auth.module';
import { BudgetsModule } from './pages/budgets/budgets.module';
import { RecurringExpensesModule } from './pages/recurring-expenses/recurring-expenses.module';
import { ScheduleModule } from '@nestjs/schedule';
import { CronWorkerService } from './common/cron/cron.service';
import { UploadsModule } from './pages/uploads/uploads.module';


@Module({
  imports: [
    ScheduleModule.forRoot(),
    ConfigModule.forRoot({
      load: [configuration],
      isGlobal: true,
    }),
    MongooseModule.forRoot(configuration().mongoCluster),
    CategoryModule,
    ExpensesModule,
    ReportModule,
    UsersModule,
    AuthModule,
    BudgetsModule,
    RecurringExpensesModule,
    UploadsModule,
  ],
  controllers: [AppController],
  providers: [AppService, CronWorkerService],
})
export class AppModule {}
