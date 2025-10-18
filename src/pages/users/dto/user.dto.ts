import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UserDto {
  @ApiProperty({ example: '652f...', description: 'User ID' })
  readonly id: string;

  @ApiProperty({ example: 'Jane Doe', description: 'User name' })
  readonly name: string;

  @ApiProperty({ example: 'jane@example.com', description: 'User email' })
  readonly email: string;

  @ApiPropertyOptional({ example: '2025-10-18T12:00:00.000Z', description: 'Created at' })
  readonly createdAt?: Date;

  @ApiPropertyOptional({ example: '2025-10-18T12:00:00.000Z', description: 'Updated at' })
  readonly updatedAt?: Date;
}

