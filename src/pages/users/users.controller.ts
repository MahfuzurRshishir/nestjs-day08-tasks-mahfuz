import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { UsersService } from './users.service';
import { UserResponse } from './interfaces/user-response.interface';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';


@UseGuards(AuthGuard('jwt'))
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) { }

  @Get('me')
  @ApiBearerAuth()
  async me(@Req() req: any): Promise<UserResponse> {
    const userId = req.user?.userId ?? req.user?.sub;
    const user = await this.usersService.findById(userId);

    return {
      success: true,
      message: 'User profile fetched',
      data: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
      },
    };
  }
}
