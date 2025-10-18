import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ResponsePayload } from '../../interfaces/core/response-payload.interface';
import { Budget } from '../budgets/schemas/budget.schema';
import { Category } from '../category/schema/category.schema';
import { Expense } from '../expenses/schema/expense.schema';
import {
  ReportSummary,
  ByCategoryItem,
  ByPaymentMethodItem,
  TopItem,
} from './interfaces/report-summary.interface';

@Injectable()
export class ReportService {
  private readonly logger = new Logger(ReportService.name);

  constructor(
    @InjectModel('Expense') private readonly expenseModel: Model<Expense>,
    @InjectModel('Budget') private readonly budgetModel: Model<Budget>,
    @InjectModel('Category') private readonly categoryModel: Model<Category>,
  ) { }

  /**
   * GET /reports/summary?month=YYYY-MM
   */
  async summary(userId: string, month: string): Promise<ResponsePayload> {
    try {
      // parse month YYYY-MM => start inclusive, end exclusive
      const [y, m] = month.split('-').map(Number);
      if (!y || !m) throw new BadRequestException('Invalid month format');

      const start = new Date(y, m - 1, 1);
      const end = new Date(y, m, 1);

      const matchStage = {
        $match: {
          userId: new Types.ObjectId(userId),
          isDeleted: false,
          date: { $gte: start, $lt: end },
        },
      };

      // Use $facet to compute all required aggregations in one pass
      const pipeline = [
        matchStage,
        {
          $facet: {
            overall: [
              {
                $group: {
                  _id: null,
                  total: { $sum: '$amount' },
                  count: { $sum: 1 },
                },
              },
            ],
            byCategory: [
              {
                $group: {
                  _id: '$categoryId',
                  total: { $sum: '$amount' },
                  count: { $sum: 1 },
                },
              },
              { $sort: { total: -1 as -1 } },
              // join category name
              {
                $lookup: {
                  from: 'categories',
                  localField: '_id',
                  foreignField: '_id',
                  as: 'category',
                },
              },
              {
                $unwind: {
                  path: '$category',
                  preserveNullAndEmptyArrays: true,
                },
              },
              {
                $project: {
                  categoryId: { $toString: '$_id' },
                  name: '$category.name',
                  total: 1,
                  count: 1,
                },
              },
            ],
            byPaymentMethod: [
              {
                $group: {
                  _id: '$paymentMethod',
                  total: { $sum: '$amount' },
                },
              },
              { $project: { method: '$_id', total: 1, _id: 0 } },
            ],
            topItems: [
              { $sort: { amount: -1 as -1 } },
              { $limit: 5 },
              {
                $lookup: {
                  from: 'categories',
                  localField: 'categoryId',
                  foreignField: '_id',
                  as: 'category',
                },
              },
              { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
              {
                $project: {
                  expenseId: { $toString: '$_id' },
                  title: '$title',
                  amount: '$amount',
                  date: '$date',
                  categoryName: '$category.name',
                },
              },
            ],
          },
        },
      ];

      const agg = await this.expenseModel.aggregate(pipeline).allowDiskUse(true).exec();
      const facet = agg[0] || { overall: [], byCategory: [], byPaymentMethod: [], topItems: [] };

      // overall
      const overallAgg = facet.overall[0] || { total: 0, count: 0 };
      const total: number = typeof overallAgg.total === 'number' ? overallAgg.total : 0;
      // Correct days in month calculation
      const daysInMonth = new Date(y, m, 0).getDate();
      const daysTracked: number = daysInMonth;
      const averagePerDay: number = daysInMonth ? Number((total / daysInMonth).toFixed(2)) : 0;

      // byCategory with percent and strict typing
      const byCategory: ByCategoryItem[] = (facet.byCategory || []).map((c: any): ByCategoryItem => {
        const percent = total > 0 ? Number(((c.total / total) * 100).toFixed(2)) : 0;
        return {
          categoryId: String(c.categoryId),
          name: typeof c.name === 'string' && c.name.length > 0 ? c.name : 'Uncategorized',
          total: typeof c.total === 'number' ? c.total : 0,
          count: typeof c.count === 'number' ? c.count : 0,
          percent,
        };
      });

      // byPaymentMethod with strict typing
      const byPaymentMethod: ByPaymentMethodItem[] = (facet.byPaymentMethod || []).map((p: any): ByPaymentMethodItem => ({
        method: typeof p.method === 'string' ? p.method : '',
        total: typeof p.total === 'number' ? p.total : 0,
      }));

      // top items with strict typing
      const topItems: TopItem[] = (facet.topItems || []).map((t: any): TopItem => ({
        expenseId: typeof t.expenseId === 'string' ? t.expenseId : '',
        title: typeof t.title === 'string' ? t.title : '',
        amount: typeof t.amount === 'number' ? t.amount : 0,
        date: t.date ? new Date(t.date).toISOString() : '',
        categoryName: typeof t.categoryName === 'string' ? t.categoryName : undefined,
      }));

      // budgets for this month for user
      const budgets = await this.budgetModel
        .find({ userId: new Types.ObjectId(userId), month })
        .lean();

      // compute budget attachments
      let overallBudgetAttach: import('./interfaces/report-summary.interface').BudgetAttachment | undefined = undefined;
      const byCategoryBudget: Array<{ categoryId: string; name?: string; limit: number; spent: number; remaining: number; overrun: boolean }> = [];

      if (budgets && budgets.length) {
        // overall budget = budget with categoryId === null
        const overallBudget = budgets.find(b => !b.categoryId);
        if (overallBudget) {
          const bLimit = typeof overallBudget.limit === 'number' && overallBudget.limit > 0 ? overallBudget.limit : 0;
          overallBudgetAttach = {
            totalSpent: total,
            budgetLimit: bLimit,
            remaining: Number((bLimit - total).toFixed(2)),
            overrun: total > bLimit && bLimit > 0,
          };
        }

        // batch fetch category names for all category budgets
        const categoryIds = budgets.filter(x => x.categoryId).map(x => x.categoryId);
        const categoryDocs = await this.categoryModel.find({ _id: { $in: categoryIds } }).select('name').lean();
        const categoryNameMap = new Map<string, string>();
        for (const doc of categoryDocs) {
          categoryNameMap.set(String(doc._id), doc.name);
        }

        for (const b of budgets.filter(x => x.categoryId)) {
          const catId = String(b.categoryId);
          const budgetLimit = typeof b.limit === 'number' && b.limit > 0 ? b.limit : 0;
          // find spent in byCategory
          const catSpent = byCategory.find((x) => String(x.categoryId) === catId)?.total ?? 0;
          const catName = categoryNameMap.get(catId);
          byCategoryBudget.push({
            categoryId: catId,
            name: catName,
            limit: budgetLimit,
            spent: catSpent,
            remaining: Number((budgetLimit - catSpent).toFixed(2)),
            overrun: catSpent > budgetLimit && budgetLimit > 0,
          });
        }
      }

      // alerts: budget overruns
      const alerts: string[] = [];
      if (overallBudgetAttach && overallBudgetAttach.overrun) {
        alerts.push('Overall budget overrun');
      }
      for (const b of byCategoryBudget) {
        if (b.overrun) alerts.push(`Budget overrun in ${b.name ?? b.categoryId}`);
      }

      const report: ReportSummary = {
        overall: {
          total,
          averagePerDay,
          daysTracked: daysInMonth,
        },
        byCategory,
        byPaymentMethod,
        topItems,
        budget: {
          overall: overallBudgetAttach,
          byCategory: byCategoryBudget,
        },
        alerts,
      };

      return {
        success: true,
        message: `Summary report for ${month}`,
        data: report,
      } as ResponsePayload;
    } catch (err: any) {
      this.logger.error(err);
      throw err;
    }
  }

  /**
   * GET /reports/trend?from=YYYY-MM&to=YYYY-MM
   */
  async trend(userId: string, from: string, to: string, includeMovingAverage = false): Promise<ResponsePayload> {
    try {
      // parse month boundaries
      const [fy, fm] = from.split('-').map(Number);
      const [ty, tm] = to.split('-').map(Number);
      if (!fy || !fm || !ty || !tm) throw new BadRequestException('Invalid from/to format');

      // start inclusive at from month start, end exclusive at (to + 1 month) start
      const start = new Date(fy, fm - 1, 1);
      const end = new Date(ty, tm, 1);

      const pipeline = [
        {
          $match: {
            userId: new Types.ObjectId(userId),
            isDeleted: false,
            date: { $gte: start, $lt: end },
          },
        },
        {
          $group: {
            _id: {
              yearMonth: {
                $dateToString: { format: '%Y-%m', date: '$date' },
              },
            },
            total: { $sum: '$amount' },
          },
        },
        {
          $project: {
            _id: 0,
            month: '$_id.yearMonth',
            total: 1,
          },
        },
        { $sort: { month: 1 as 1 } },
      ];

      const agg = await this.expenseModel.aggregate(pipeline).allowDiskUse(true).exec();
      // compute simple moving average if requested (window 3)
      let movingAverage: { month: string; ma?: number }[] = [];
      if (includeMovingAverage) {
        const window = 3;
        const vals = agg.map((r: any) => ({ month: r.month, total: r.total }));
        for (let i = 0; i < vals.length; i++) {
          const startIdx = Math.max(0, i - (window - 1));
          const slice = vals.slice(startIdx, i + 1);
          const avg = slice.reduce((s, v) => s + v.total, 0) / slice.length;
          movingAverage.push({ month: vals[i].month, ma: Number(avg.toFixed(2)) });
        }
      }

      return {
        success: true,
        message: `Trend report from ${from} to ${to}`,
        data: {
          series: agg,
          movingAverage,
        },
      } as ResponsePayload;
    } catch (err: any) {
      this.logger.error(err);
      throw err;
    }
  }

  private _daysTracked(start: Date, end: Date, count: number): number {
    // fallback: number of days between start and end
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return days;
  }
}
