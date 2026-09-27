import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../../../_core/entities/users.entity';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { CreateUserDto } from '../dto/user.dto';

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
    ) { }

    async findByEmail(email: string): Promise<User | null> {
        return this.userRepository.findOne({
            where: {
                email,
            },
        });
    }

    async findById(id: string): Promise<Omit<User, 'password'>> {
        const user = await this.userRepository.findOne({
            where: { id },
        });

        if (!user) {
            throw new BadRequestException('User not found');
        }

        const { password, ...safeUser } = user;

        return safeUser;
    }
    async create(payload: CreateUserDto): Promise<Omit<User, 'password'>> {
        const existingUser = await this.userRepository.findOne({
            where: {
                email: payload.email,
            },
        });

        if (existingUser) {
            throw new ConflictException('Email already exists');
        }

        const hashedPassword = await bcrypt.hash(payload.password, 10);

        const user = this.userRepository.create({
            ...payload,
            password: hashedPassword,
        });

        const savedUser = await this.userRepository.save(user);

        const { password, ...safeUser } = savedUser;
        return safeUser;
    }
}