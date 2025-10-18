import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({ example: 'Jane Doe', description: 'User name' })
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'jane@example.com', description: 'User email' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'securepass', description: 'User password', minLength: 6 })
  @IsNotEmpty()
  @MinLength(6)
  password: string;
}
