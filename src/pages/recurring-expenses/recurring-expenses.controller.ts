import { Controller, Post, Get, Put, Delete, Body, Param, Req, Query, DefaultValuePipe, ParseBoolPipe } from '@nestjs/common';
import { RecurringExpensesService } from './recurring-expenses.service';
import { CreateRecurringExpenseDto } from './dto/create-recurring-expense.dto';
import { UpdateRecurringExpenseDto } from './dto/update-recurring-expense.dto';
import { ResponsePayload } from '../../interfaces/core/response-payload.interface';
import { AuthGuard } from '@nestjs/passport';
import { UseGuards } from '@nestjs/common';

@UseGuards(AuthGuard('jwt'))
@Controller('recurring-expenses')
export class RecurringExpensesController {
    constructor(private readonly recurringService: RecurringExpensesService) { }

    @Post('create')
    async create(@Req() req: any, @Body() dto: CreateRecurringExpenseDto): Promise<ResponsePayload> {
        const userId = req.user.userId;
        return this.recurringService.create(userId, dto);
    }

    @Get()
    async findAll(@Req() req: any): Promise<ResponsePayload> {
        const userId = req.user.userId;
        return this.recurringService.findAll(userId);
    }

    @Put(':id')
    async update(
        @Req() req: any,
        @Param('id') id: string,
        @Body() dto: UpdateRecurringExpenseDto,
    ): Promise<ResponsePayload> {
        const userId = req.user.userId;
        return this.recurringService.update(userId, id, dto);
    }

    @Delete(':id')
    async delete(
        @Req() req: any,
        @Param('id') id: string,
        @Query('permanent', new DefaultValuePipe(false), ParseBoolPipe) permanent: boolean,
    ): Promise<ResponsePayload> {
        const userId = req.user.userId;
        return this.recurringService.delete(userId, id, permanent);
    }
}
