import { Body, Controller, Post, UseGuards, Request } from '@nestjs/common';
import { UserRole } from 'src/_core/models';
import type { AuthRequest } from 'src/_core/models';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt.auth.guard';
import { RolesGuard } from '../auth/guards/role.guard';
import { CreateProviderDto } from './dto/providers.dto';
import { ProvidersService } from './services/providers.service';

@Controller('providers')
export class ProvidersController {
  constructor(
    private readonly providerService: ProvidersService,
  ) { }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PROVIDER)
  create(
    @Request() req: AuthRequest,
    @Body() createProviderDto: CreateProviderDto,
  ) {
    return this.providerService.create(
      req.user.id,
      createProviderDto,
    );
  }
}
