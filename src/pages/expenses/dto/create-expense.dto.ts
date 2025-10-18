import { IsNotEmpty, IsNumber, IsOptional, IsString, IsMongoId, IsISO8601, IsArray, IsIn } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateExpenseDto {
  @ApiProperty({ example: 'Lunch', description: 'Expense title' })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({ example: 100, description: 'Expense amount' })
  @IsNotEmpty()
  @IsNumber()
  amount: number;

  @ApiProperty({ example: '652f...', description: 'Category ID (MongoDB ObjectId)' })
  @IsNotEmpty()
  @IsMongoId()
  categoryId: string;

  @ApiPropertyOptional({ example: '2025-10-18', description: 'Expense date (ISO8601)' })
  @IsOptional()
  @IsISO8601()
  date?: string;

  @ApiPropertyOptional({ example: 'Business lunch', description: 'Expense note' })
  @IsOptional()
  @IsString()
  note?: string;

  @ApiPropertyOptional({ example: 'cash', description: 'Payment method', enum: ['cash', 'bkash', 'card', 'other'] })
  @IsOptional()
  @IsIn(['cash', 'bkash', 'card', 'other'])
  paymentMethod?: string;

  @ApiPropertyOptional({ example: ['food', 'work'], description: 'Tags for expense', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}
