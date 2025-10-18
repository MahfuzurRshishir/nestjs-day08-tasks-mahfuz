import { IsOptional, IsString, IsNumber, IsIn, IsArray, IsISO8601 } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateExpenseDto {
  @ApiPropertyOptional({ example: 'Dinner', description: 'Expense title' })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({ example: 150, description: 'Expense amount' })
  @IsOptional()
  @IsNumber()
  amount?: number;

  @ApiPropertyOptional({ example: '2025-10-18', description: 'Expense date (ISO8601)' })
  @IsOptional()
  @IsISO8601()
  date?: string;

  @ApiPropertyOptional({ example: 'Team dinner', description: 'Expense note' })
  @IsOptional()
  @IsString()
  note?: string;

  @ApiPropertyOptional({ example: 'card', description: 'Payment method', enum: ['cash', 'bkash', 'card', 'other'] })
  @IsOptional()
  @IsIn(['cash', 'bkash', 'card', 'other'])
  paymentMethod?: string;

  @ApiPropertyOptional({ example: ['work', 'team'], description: 'Tags for expense', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

}
