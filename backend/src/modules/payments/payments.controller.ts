import {
  Body,
  Controller,
  Param,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';

import { PaymentsService } from './services/payments.service';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../_core/models';
import type { AuthRequest } from '../../_core/models';
import { JwtAuthGuard } from '../auth/guards/jwt.auth.guard';
import { RolesGuard } from '../auth/guards/role.guard';
import { VerifyPaymentDto } from './dto/payments.dto';

@Controller('payments')
export class PaymentsController {
  constructor(
    private readonly paymentsService: PaymentsService,
  ) { }

  @Post('order/:bookingId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.CUSTOMER)
  createOrder(
    @Param('bookingId') bookingId: string,
    @Request() req: AuthRequest,
  ) {
    return this.paymentsService.createOrder(
      bookingId,
      req.user.id,
    );
  }

  @Post('verify')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.CUSTOMER)
  verifyPayment(
    @Request() req: AuthRequest,
    @Body() body: VerifyPaymentDto,
  ) {
    return this.paymentsService.verifyPayment(
      req.user.id,
      body,
    );
  }
}