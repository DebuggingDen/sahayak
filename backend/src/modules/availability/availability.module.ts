import { Module } from '@nestjs/common';
import { AvailabilityController } from './availability.controller';
import { AvailabilityService } from './services/availability.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Availability } from '../../_core/entities/availability.entity';
import { Provider } from '../../_core/entities/providers.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Availability, Provider]),
  ],
  controllers: [AvailabilityController],
  providers: [AvailabilityService],
})
export class AvailabilityModule {}
