import { Body, Controller, Post, UseGuards, Request, Get, Patch, Param } from '@nestjs/common';
import { UserRole } from '../../_core/models';
import type { AuthRequest } from '../../_core/models';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt.auth.guard';
import { RolesGuard } from '../auth/guards/role.guard';
import { CreateProviderDto, UpdateProviderDto } from './dto/providers.dto';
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

  @Get('me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PROVIDER)
  getMe(@Request() req: AuthRequest) {
    return this.providerService.findByUserId(req.user.id);
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PROVIDER)
  update(
    @Request() req: AuthRequest,
    @Body() updateProviderDto: UpdateProviderDto,
  ) {
    return this.providerService.update(
      req.user.id,
      updateProviderDto,
    );
  }

  @Get(':id')
  getById(@Param('id') id: string) {
    return this.providerService.findById(id);
  }
}
