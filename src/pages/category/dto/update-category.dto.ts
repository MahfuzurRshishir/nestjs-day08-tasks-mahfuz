import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateCategoryDto {
  @ApiPropertyOptional({ example: 'Groceries', description: 'Name of the category' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: 'groceries', description: 'Slug for the category' })
  @IsOptional()
  @IsString()
  slug?: string;

  @ApiPropertyOptional({ example: '#FF5733', description: 'Color code for the category' })
  @IsOptional()
  @IsString()
  color?: string;

  @ApiPropertyOptional({ example: 'shopping-cart', description: 'Icon for the category' })
  @IsOptional()
  @IsString()
  icon?: string;
}
