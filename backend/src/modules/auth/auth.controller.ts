import { Request, Body, Controller, Get, Post, UseGuards } from '@nestjs/common';

import { AuthService } from './services/auth.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import { JwtAuthGuard } from './guards/jwt.auth.guard';
import { UserRole } from 'src/_core/models';
import type { AuthRequest } from 'src/_core/models';
import { Roles } from './decorators/roles.decorator';
import { RolesGuard } from './guards/role.guard';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
  ) { }

  @Post('register')
  register(@Body() body: RegisterDto) {
    return this.authService.register(body);
  }

  @Post('login')
  login(@Body() body: LoginDto) {
    return this.authService.login(body)
  }

  //temporary
  @Get('me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @UseGuards(JwtAuthGuard)
  getMe(@Request() req: AuthRequest) {
    return req.user;
  }
}