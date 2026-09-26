import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './services/payments.service';
import { Payment } from 'src/_core/entities/payments.entity';
import { Booking } from 'src/_core/entities/bookings.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Payment,
      Booking,
    ]),
  ],
  controllers: [PaymentsController],
  providers: [PaymentsService],
})
export class PaymentsModule {}
