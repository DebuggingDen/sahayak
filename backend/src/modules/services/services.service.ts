import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Service } from '../../_core/entities/services.entity';
import { Repository } from 'typeorm';
import { CreateServiceDto, UpdateServiceDto } from './dto/services.dto';
import { Provider } from '../../_core/entities/providers.entity';

@Injectable()
export class ServicesService {
    constructor(
        @InjectRepository(Service)
        private readonly serviceRepository: Repository<Service>,
        @InjectRepository(Provider)
        private readonly providerRepository: Repository<Provider>,
    ) { }

    async create(
        userId: string,
        createServiceDto: CreateServiceDto,
    ) {
        const provider = await this.providerRepository.findOne({
            where: {
                user: {
                    id: userId,
                },
            },
        });

        if (!provider) {
            throw new NotFoundException('Provider profile not found');
        }

        const service = this.serviceRepository.create({
            ...createServiceDto,
            provider
        });

        return this.serviceRepository.save(service);
    }

    async findAll() {
        return this.serviceRepository.find({
            where: {
                status: true,
            },
        });
    }

    async findById(id: string) {
        return this.serviceRepository.findOne({
            where: {
                id,
                status: true,
            },
            relations: {
                provider: true,
            },
        });
    }

    async update(
        serviceId: string,
        userId: string,
        updateServiceDto: UpdateServiceDto,
    ) {
        const service = await this.serviceRepository.findOne({
            where: {
                id: serviceId,
                provider: {
                    user: {
                        id: userId,
                    },
                },
            },
        });

        if (!service) {
            throw new NotFoundException('Service not found');
        }

        Object.assign(service, updateServiceDto);

        return this.serviceRepository.save(service);
    }
}