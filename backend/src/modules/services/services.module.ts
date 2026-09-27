import { Module } from '@nestjs/common';
import { ServicesService } from './services.service';
import { ServicesController } from './services.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Service } from '../../_core/entities/services.entity';
import { Provider } from '../../_core/entities/providers.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Service, Provider])],
  controllers: [ServicesController],
  providers: [ServicesService],
})
export class ServicesModule {}
