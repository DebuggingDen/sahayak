import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/_core/entities/users.entity';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { CreateUserDto } from '../dto/user.dto';

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
    ) { }

    async create(payload: CreateUserDto): Promise<User> {
        const hashedPassword = await bcrypt.hash(payload.password, 10);

        const user = this.userRepository.create({
            ...payload,
            password: hashedPassword,
        });

        return this.userRepository.save(user);
    }
}
