import { Module } from '@nestjs/common';
import { ServicesService } from './services.service';
import { ServicesController } from './services.controller';
import { TypeOrmModule } from 'node_modules/@nestjs/typeorm/dist/typeorm.module';
import { Service } from 'src/_core/entities/services.entity';
import { Provider } from 'src/_core/entities/providers.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Service, Provider])],
  controllers: [ServicesController],
  providers: [ServicesService],
})
export class ServicesModule {}
