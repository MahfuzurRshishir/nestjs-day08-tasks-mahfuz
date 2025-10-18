import { IsNotEmpty, IsOptional, IsString, IsMongoId, IsNumber, Matches } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateBudgetDto {
  @ApiProperty({ example: '2024-06', description: 'Month for the budget in YYYY-MM format' })
  @IsNotEmpty()
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, { message: 'Month must be in YYYY-MM format' })
  month: string;

  @ApiProperty({ example: 500, description: 'Budget limit for the month' })
  @IsNotEmpty()
  @IsNumber()
  limit: number;

  @ApiPropertyOptional({ example: '60c72b2f9b1e8e5d6c8f1234', description: 'Optional category ID for the budget' })
  @IsOptional()
  @IsMongoId()
  categoryId?: string;
}
