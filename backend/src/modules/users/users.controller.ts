import { Body, Controller, Post } from '@nestjs/common';
import { UsersService } from './services/users.service';
import { User } from '../../_core/entities/users.entity';
import { CreateUserDto } from './dto/user.dto';

@Controller('user')
export class UsersController {
  constructor(private readonly usersService: UsersService) { }

  @Post()
  async create(
    @Body() body: CreateUserDto,
  ) {
    return this.usersService.create(body);
  }
}
