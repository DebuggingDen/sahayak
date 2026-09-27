import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Provider } from '../../../_core/entities/providers.entity';
import { Repository } from 'typeorm';
import { CreateProviderDto, UpdateProviderDto } from '../dto/providers.dto';

@Injectable()
export class ProvidersService {
    constructor(
        @InjectRepository(Provider)
        private readonly providerRepository: Repository<Provider>
    ) { }

    async create(
        userId: string,
        createProviderDto: CreateProviderDto,
    ) {
        const existingProvider = await this.findByUserId(userId);

        if (existingProvider) {
            throw new ConflictException(
                'Provider profile already exists',
            );
        }
        const provider = this.providerRepository.create({
            ...createProviderDto,
            user: {
                id: userId,
            },
        });

        return this.providerRepository.save(provider);
    }

    async findByUserId(userId: string) {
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
        return provider;
    }

    async update(
        userId: string,
        updateProviderDto: UpdateProviderDto,
    ) {
        const provider = await this.findByUserId(userId);

        Object.assign(provider, updateProviderDto);

        return this.providerRepository.save(provider);
    }

    async findById(id: string) {
        const provider = await this.providerRepository.findOne({
            where: { id },
        });
        if (!provider) {
            throw new NotFoundException('Provider profile not found');
        }
        return provider;
    }
}
