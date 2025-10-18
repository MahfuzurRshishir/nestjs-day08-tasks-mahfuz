import {
  Controller, Post, Body, UseGuards, DefaultValuePipe, ParseIntPipe, Req, Put, Param, Delete, Get, Query, Res, Header, Patch
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { ExpensesService } from './expense.service';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { ResponsePayload } from '../../interfaces/core/response-payload.interface';
import type { Response } from 'express';
import * as JSONStream from 'jsonstream';

@ApiTags('expenses')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('expenses')
export class ExpenseController {
  constructor(private readonly expenseService: ExpensesService) { }

  @Post('create')
  async create(@Req() req: any, @Body() dto: CreateExpenseDto): Promise<ResponsePayload> {
    const userId = req.user?.userId ?? req.user?.sub;
    return this.expenseService.create(userId, dto);
  }

  @Put(':id')
  async update(@Req() req: any, @Param('id') id: string, @Body() dto: UpdateExpenseDto): Promise<ResponsePayload> {
    const userId = req.user?.userId ?? req.user?.sub;
    return this.expenseService.update(userId, id, dto);
  }

  @Delete(':id')
  async remove(@Req() req: any, @Param('id') id: string): Promise<ResponsePayload> {
    const userId = req.user?.userId ?? req.user?.sub;
    return this.expenseService.softDelete(userId, id);
  }

  @Patch(':id/restore')
  async restore(@Req() req: any, @Param('id') id: string): Promise<ResponsePayload> {
    const userId = req.user?.userId ?? req.user?.sub;
    return this.expenseService.restore(userId, id);
  }


  /**
   * GET /expenses
   * List all expenses (with filters, pagination, and sorting)
   */
  @Get()
  async getAll(
    @Req() req,
    @Query('month') month?: string,
    @Query('categoryId') categoryId?: string,
    @Query('paymentMethod') paymentMethod?: string,
    @Query('minAmount') minAmount?: string,
    @Query('maxAmount') maxAmount?: string,
    @Query('q') q?: string,
    @Query('sort') sort = '-date',
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page = 1,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit = 10,
  ) {
    const userId = req.user.userId;
    return this.expenseService.findAllWithFilters(
      userId,
      { month, categoryId, paymentMethod, minAmount, maxAmount, q, sort },
      { page, limit },
    );
  }

  /**
   * Export endpoint
   * GET /expenses/export?month=YYYY-MM&categoryId=...&format=csv|json
   */
  @Get('export')
  async export(
    @Req() req: any,
    @Res() res: Response,
    @Query('month') month?: string,
    @Query('categoryId') categoryId?: string,
    @Query('format') format?: string,
  ) {
    const userId = req.user?.userId ?? req.user?.sub;
    const cursor = await this.expenseService.findForExport(userId, month, categoryId);

    const fmt = (format || 'csv').toLowerCase();

    if (fmt === 'json') {
      // stream JSON array
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="expenses-${month || 'all'}.json"`);
      // pipe mongoose cursor to JSONStream.stringify()
      cursor.pipe(JSONStream.stringify()).pipe(res);
    } else {
      // CSV: write header, then stream each record as CSV row
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="expenses-${month || 'all'}.csv"`);

      // write CSV header
      res.write('id,title,amount,date,category,categorySlug,paymentMethod,tags,note\r\n');

      for await (const doc of cursor) {
        const row = [
          doc._id?.toString?.() ?? '',
          `"${(doc.title ?? '').replace(/"/g, '""')}"`,
          doc.amount ?? '',
          (doc.date ? new Date(doc.date).toISOString() : ''),
          `"${(doc.categoryId?.name ?? '').replace(/"/g, '""')}"`,
          `"${(doc.categoryId?.slug ?? '').replace(/"/g, '""')}"`,
          doc.paymentMethod ?? '',
          `"${(doc.tags ?? []).join('|').replace(/"/g, '""')}"`,
          `"${(doc.note ?? '').replace(/"/g, '""')}"`,
        ].join(',');
        res.write(row + '\r\n');
      }
      res.end();
    }
  }

  @Patch(':id/receipt')
  async updateReceipt(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: { fileId?: string | null },
  ): Promise<ResponsePayload> {
    const userId = req.user?.userId ?? req.user?.sub;
    return this.expenseService.updateReceipt(userId, id, body.fileId);
  }
}
