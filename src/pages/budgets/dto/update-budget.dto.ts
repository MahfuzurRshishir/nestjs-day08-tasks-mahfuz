import { IsOptional, IsNumber, Matches } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateBudgetDto {
  @IsOptional()
  @ApiPropertyOptional({ example: '2024-06', description: 'Month for the budget in YYYY-MM format' })
  @IsOptional()
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, { message: 'Month must be in YYYY-MM format' })
  month?: string;

  @IsOptional()
  @ApiPropertyOptional({ example: 500, description: 'Budget limit for the month' })
  @IsOptional()
  @IsNumber()
  limit?: number;
}
