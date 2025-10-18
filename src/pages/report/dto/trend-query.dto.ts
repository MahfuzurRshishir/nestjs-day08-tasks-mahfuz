import { IsNotEmpty, Matches, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class TrendQueryDto {
  @IsNotEmpty()
  @ApiProperty({ example: '2024-01', description: 'Start month for the trend in YYYY-MM format' })
  @IsNotEmpty()
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, { message: 'from must be in YYYY-MM format' })
  from: string;

  @IsNotEmpty()
  @ApiProperty({ example: '2024-06', description: 'End month for the trend in YYYY-MM format' })
  @IsNotEmpty()
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, { message: 'to must be in YYYY-MM format' })
  to: string;

  @IsOptional()
  @ApiPropertyOptional({ example: 'true', description: 'Optional bool-like param to include moving average' })
  @IsOptional()
  movingAverage?: string;
}
