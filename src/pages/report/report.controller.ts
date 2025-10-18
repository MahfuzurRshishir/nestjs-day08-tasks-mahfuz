import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ReportService } from './report.service';
import { SummaryQueryDto } from './dto/summary-query.dto';
import { TrendQueryDto } from './dto/trend-query.dto';
import { ResponsePayload } from '../../interfaces/core/response-payload.interface';

@UseGuards(AuthGuard('jwt'))
@Controller('reports')
export class ReportController {
  constructor(private readonly reportService: ReportService) { }

  @Get('summary')
  async summary(@Req() req: any, @Query() query: SummaryQueryDto): Promise<ResponsePayload> {
    const userId = req.user.userId ?? req.user.sub;
    return this.reportService.summary(userId, query.month);
  }

  @Get('trend')
  async trend(@Req() req: any, @Query() query: TrendQueryDto): Promise<ResponsePayload> {
    const userId = req.user.userId ?? req.user.sub;
    const includeMA = query.movingAverage === 'true' || query['movingAverage'] === '1';
    return this.reportService.trend(userId, query.from, query.to, includeMA);
  }
}
