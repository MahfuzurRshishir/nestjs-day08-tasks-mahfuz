import { Cron, CronExpression } from '@nestjs/schedule';
import { Injectable, Logger } from '@nestjs/common';
import { RecurringExpensesService } from '../../pages/recurring-expenses/recurring-expenses.service';

@Injectable()
export class CronWorkerService {
  private readonly logger = new Logger(CronWorkerService.name);

  constructor(private readonly recurringService: RecurringExpensesService) {}

  // runs daily at 00:10
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleRecurring() {
    this.logger.log('Running recurring expense job...');
    await this.recurringService.runRecurringJobs();
  }
}
