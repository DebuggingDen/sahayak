import { Injectable, UnauthorizedException } from '@nestjs/common';

import { UsersService } from '../../users/services/users.service';
import { LoginDto, RegisterDto } from '../dto/auth.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) { }

  async register(payload: RegisterDto) {
    return this.usersService.create(payload);
  }

  async login(payload: LoginDto) {
    const user = await this.usersService.findByEmail(
      payload.email,
    );

    if (!user || !user.password) {
      throw new UnauthorizedException('User Not found');
    }

    const passwordMatches = await bcrypt.compare(
      payload.password,
      user.password
    )

    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid credentials')
    }

    const tokenPayload = {
      sub: user.id,
      email: user.email,
      role: user.role
    }

    const accessToken = await this.jwtService.signAsync(tokenPayload);

    return {
      accessToken
    }
  }
}