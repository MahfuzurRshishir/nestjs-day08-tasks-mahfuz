import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { BudgetsService } from './budgets.service';
import { CreateBudgetDto } from './dto/create-budget.dto';
import { UpdateBudgetDto } from './dto/update-budget.dto';
import { ResponsePayload } from '../../interfaces/core/response-payload.interface';

@UseGuards(AuthGuard('jwt'))
@Controller('budgets')
export class BudgetsController {
  constructor(private readonly budgetsService: BudgetsService) { }

  @Post('create')
  async create(@Req() req: any, @Body() dto: CreateBudgetDto): Promise<ResponsePayload> {
    const userId = req.user.userId;
    return this.budgetsService.create(userId, dto);
  }

  @Get()
  async findAll(
    @Req() req: any,
    @Query('month') month?: string,
  ): Promise<ResponsePayload> {
    const userId = req.user.userId;
    return this.budgetsService.findAll(userId, month);
  }

  @Put(':id')
  async update(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: UpdateBudgetDto,
  ): Promise<ResponsePayload> {
    const userId = req.user.userId;
    return this.budgetsService.update(userId, id, dto);
  }

  @Delete(':id')
  async delete(@Req() req: any, @Param('id') id: string): Promise<ResponsePayload> {
    const userId = req.user.userId;
    return this.budgetsService.delete(userId, id);
  }
}
