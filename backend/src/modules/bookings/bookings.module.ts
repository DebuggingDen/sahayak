import { Module } from '@nestjs/common';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './services/bookings.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Booking } from '../../_core/entities/bookings.entity';
import { Provider } from '../../_core/entities/providers.entity';
import { Service } from '../../_core/entities/services.entity';
import { User } from '../../_core/entities/users.entity';
import { Availability } from '../../_core/entities/availability.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Booking,
      User,
      Provider,
      Service,
      Availability,
    ]),
  ],
  controllers: [BookingsController],
  providers: [BookingsService],
})
export class BookingsModule { }
