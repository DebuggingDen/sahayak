import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';

import { BookingsService } from './services/bookings.service';
import { Roles } from '../auth/decorators/roles.decorator';

import { UserRole } from '../../_core/models';
import type { AuthRequest } from '../../_core/models';
import { RolesGuard } from '../auth/guards/role.guard';
import { JwtAuthGuard } from '../auth/guards/jwt.auth.guard';
import { CreateBookingDto, UpdateBookingStatusDto } from './dto/bookings.dto';

@Controller('bookings')
export class BookingsController {
  constructor(
    private readonly bookingsService: BookingsService,
  ) { }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.CUSTOMER)
  create(
    @Request() req: AuthRequest,
    @Body() body: CreateBookingDto,
  ) {
    return this.bookingsService.create(
      req.user.id,
      body,
    );
  }

  @Get('my')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.CUSTOMER)
  findMyBookings(@Request() req: AuthRequest) {
    return this.bookingsService.findMyBookings(
      req.user.id,
    );
  }

  @Get('provider')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PROVIDER)
  findProviderBookings(@Request() req: AuthRequest) {
    return this.bookingsService.findProviderBookings(
      req.user.id,
    );
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PROVIDER)
  updateStatus(
    @Param('id') id: string,
    @Request() req: AuthRequest,
    @Body() payload: UpdateBookingStatusDto,
  ) {
    return this.bookingsService.updateStatus(
      id,
      req.user.id,
      payload,
    );
  }

  @Patch(':id/cancel')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.CUSTOMER)
  cancel(
    @Param('id') id: string,
    @Request() req: AuthRequest,
  ) {
    return this.bookingsService.cancel(
      id,
      req.user.id,
    );
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.CUSTOMER, UserRole.PROVIDER)
  findById(
    @Param('id') id: string,
    @Request() req: AuthRequest,
  ) {
    return this.bookingsService.findById(
      id,
      req.user.id,
      req.user.role,
    );
  }
}