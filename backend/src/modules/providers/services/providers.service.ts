import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Provider } from 'src/_core/entities/providers.entity';
import { Repository } from 'typeorm';
import { CreateProviderDto } from '../dto/providers.dto';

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
        const provider = this.providerRepository.create({
            ...createProviderDto,
            user: {
                id: userId,
            },
        });

        return this.providerRepository.save(provider);
    }
}
