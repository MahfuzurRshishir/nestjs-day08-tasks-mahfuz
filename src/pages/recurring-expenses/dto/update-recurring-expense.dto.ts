import { IsOptional, IsNotEmpty, IsNumber, IsMongoId, IsEnum, IsDateString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateRecurringExpenseDto {
  @ApiPropertyOptional({ example: 'Netflix Subscription', description: 'Title of the recurring expense' })
  @IsOptional()
  @IsNotEmpty()
  title?: string;

  @ApiPropertyOptional({ example: 15.99, description: 'Amount of the recurring expense' })
  @IsOptional()
  @IsNumber()
  amount?: number;

  @ApiPropertyOptional({ example: '60c72b2f9b1e8e5d6c8f1234', description: 'Category ID for the recurring expense' })
  @IsOptional()
  @IsMongoId()
  categoryId?: string;

  @ApiPropertyOptional({ example: 'monthly', description: 'Cadence of the recurring expense', enum: ['daily', 'weekly', 'monthly'] })
  @IsOptional()
  @IsEnum(['daily', 'weekly', 'monthly'])
  cadence?: 'daily' | 'weekly' | 'monthly';

  @ApiPropertyOptional({ example: '2024-06-01', description: 'Start date of the recurring expense' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ example: '2024-12-01', description: 'End date of the recurring expense (optional)' })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}
