import { Body, Controller, Post, UseGuards, Request, Get, Param, Patch } from '@nestjs/common';
import { ServicesService } from './services.service';
import { UserRole } from '../../_core/models';
import type { AuthRequest } from '../../_core/models';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt.auth.guard';
import { RolesGuard } from '../auth/guards/role.guard';
import { CreateServiceDto, UpdateServiceDto } from './dto/services.dto';

@Controller('services')
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) { }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PROVIDER)
  create(
    @Request() req: AuthRequest,
    @Body() createServiceDto: CreateServiceDto,
  ) {
    return this.servicesService.create(
      req.user.id,
      createServiceDto,
    );
  }

  @Get()
  findAll() {
    return this.servicesService.findAll();
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.servicesService.findById(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PROVIDER)
  update(
    @Param('id') id: string,
    @Request() req: AuthRequest,
    @Body() updateServiceDto: UpdateServiceDto,
  ) {
    return this.servicesService.update(
      id,
      req.user.id,
      updateServiceDto,
    );
  }
}
