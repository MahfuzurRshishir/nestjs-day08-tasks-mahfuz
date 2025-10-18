import { IsNotEmpty, IsNumber, IsOptional, IsString, IsEnum, IsDateString, IsMongoId } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateRecurringExpenseDto {
  @ApiProperty({ example: 'Netflix Subscription', description: 'Title of the recurring expense' })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({ example: 15.99, description: 'Amount of the recurring expense' })
  @IsNotEmpty()
  @IsNumber()
  amount: number;

  @ApiProperty({ example: '60c72b2f9b1e8e5d6c8f1234', description: 'Category ID for the recurring expense' })
  @IsNotEmpty()
  @IsMongoId()
  categoryId: string;

  @ApiProperty({ example: 'monthly', description: 'Cadence of the recurring expense', enum: ['daily', 'weekly', 'monthly'] })
  @IsNotEmpty()
  @IsEnum(['daily', 'weekly', 'monthly'])
  cadence: string;

  @ApiProperty({ example: '2024-06-01', description: 'Start date of the recurring expense' })
  @IsNotEmpty()
  @IsDateString()
  startDate: string;

  @ApiPropertyOptional({ example: '2024-12-01', description: 'End date of the recurring expense (optional)' })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}
