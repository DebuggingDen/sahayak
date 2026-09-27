import {
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Availability } from '../../../_core/entities/availability.entity';
import { Provider } from '../../../_core/entities/providers.entity';
import { CreateAvailabilityDto, UpdateAvailabilityDto } from '../dto/availability.dto';

@Injectable()
export class AvailabilityService {
    constructor(
        @InjectRepository(Availability)
        private readonly availabilityRepository: Repository<Availability>,

        @InjectRepository(Provider)
        private readonly providerRepository: Repository<Provider>,
    ) { }

    async create(
        userId: string,
        payload: CreateAvailabilityDto,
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

        // save user of that request and availability for that user(provider)
        const availability = this.availabilityRepository.create({
            ...payload,
            provider,
        });

        return this.availabilityRepository.save(availability);
    }

    async findByProviderId(providerId: string) {
        return this.availabilityRepository.find({
            where: {
                provider: {
                    id: providerId,
                },
                status: true,
            },
            order: {
                dayOfWeek: 'ASC',
                startTime: 'ASC',
            },
        });
    }

    async update(
        availabilityId: string,
        userId: string,
        payload: UpdateAvailabilityDto,
    ) {
        const availability = await this.availabilityRepository.findOne({
            where: {
                id: availabilityId,
                provider: {
                    user: {
                        id: userId,
                    },
                },
            },
        });

        if (!availability) {
            throw new NotFoundException('Availability not found');
        }

        Object.assign(availability, payload);

        return this.availabilityRepository.save(availability);
    }

    async remove(
        availabilityId: string,
        userId: string,
    ) {
        const availability = await this.availabilityRepository.findOne({
            where: {
                id: availabilityId,
                provider: {
                    user: {
                        id: userId,
                    },
                },
            },
        });

        if (!availability) {
            throw new NotFoundException('Availability not found');
        }

        availability.status = false;

        return this.availabilityRepository.save(availability);
    }
}