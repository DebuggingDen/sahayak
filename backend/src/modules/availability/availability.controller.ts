import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';

import { AvailabilityService } from './services/availability.service';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../_core/models';
import type { AuthRequest } from '../../_core/models';
import { JwtAuthGuard } from '../auth/guards/jwt.auth.guard';
import { RolesGuard } from '../auth/guards/role.guard';
import { CreateAvailabilityDto, UpdateAvailabilityDto } from './dto/availability.dto';



@Controller('availability')
export class AvailabilityController {
  constructor(
    private readonly availabilityService: AvailabilityService,
  ) { }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PROVIDER)
  create(
    @Request() req: AuthRequest,
    @Body() body: CreateAvailabilityDto,
  ) {
    return this.availabilityService.create(
      req.user.id,
      body,
    );
  }

  @Get('provider/:providerId')
  findByProviderId(
    @Param('providerId') providerId: string,
  ) {
    return this.availabilityService.findByProviderId(providerId);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PROVIDER)
  update(
    @Param('id') id: string,
    @Request() req: AuthRequest,
    @Body() body: UpdateAvailabilityDto,
  ) {
    return this.availabilityService.update(
      id,
      req.user.id,
      body,
    );
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PROVIDER)
  remove(
    @Param('id') id: string,
    @Request() req: AuthRequest,
  ) {
    return this.availabilityService.remove(
      id,
      req.user.id,
    );
  }
}