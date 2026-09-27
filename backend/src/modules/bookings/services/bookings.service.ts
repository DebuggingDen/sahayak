import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThan, MoreThan, Repository } from 'typeorm';

import { Booking } from '../../../_core/entities/bookings.entity';
import { User } from '../../../_core/entities/users.entity';
import { BookingStatus, UserRole } from '../../../_core/models';
import { CreateBookingDto, UpdateBookingStatusDto } from '../dto/bookings.dto';
import { Availability } from '../../../_core/entities/availability.entity';
import { Service } from '../../../_core/entities/services.entity';

@Injectable()
export class BookingsService {
    constructor(
        @InjectRepository(Booking)
        private readonly bookingRepository: Repository<Booking>,

        @InjectRepository(User)
        private readonly userRepository: Repository<User>,

        @InjectRepository(Service)
        private readonly serviceRepository: Repository<Service>,

        @InjectRepository(Availability)
        private readonly availabilityRepository: Repository<Availability>,
    ) { }

    async create(
        userId: string,
        payload: CreateBookingDto,
    ) {
        const customer = await this.userRepository.findOne({
            where: {
                id: userId,
            },
        });

        if (!customer) {
            throw new NotFoundException('Customer not found');
        }

        const service = await this.serviceRepository.findOne({
            where: {
                id: payload.serviceId,
                status: true,
            },
            relations: {
                provider: true,
            },
        });

        if (!service) {
            throw new NotFoundException('Service not found');
        }

        const startTime = new Date(
            `2000-01-01T${payload.startTime}:00`,
        );

        const endTime = new Date(startTime);
        endTime.setMinutes(
            endTime.getMinutes() + service.duration,
        );

        if (endTime.getDate() !== startTime.getDate()) {
            throw new BadRequestException(
                'Booking cannot go to the next day',
            );
        }

        const formattedEndTime = endTime
            .toTimeString()
            .slice(0, 5);

        //CHECK AVAILABILITY OF PROVIDER
        const bookingDate = new Date(
            `${payload.bookingDate}T00:00:00`,
        );

        const dayOfWeek = bookingDate.getDay();

        const availability = await this.availabilityRepository.findOne({
            where: {
                provider: {
                    id: service.provider.id,
                },
                dayOfWeek,
                status: true,
            },
        });

        if (!availability) {
            throw new BadRequestException(
                'Provider is not available on this day',
            );
        }

        if (
            payload.startTime < availability.startTime ||
            formattedEndTime > availability.endTime
        ) {
            throw new BadRequestException(
                'Booking time is outside provider availability',
            );
        }

        // CHECK IF PROVIDER ALREADY HAS A BOOKING AT THIS TIME
        const existingBooking = await this.bookingRepository.findOne({
            where: [
                {
                    provider: {
                        id: service.provider.id,
                    },
                    bookingDate: payload.bookingDate,
                    status: BookingStatus.PENDING,
                    startTime: LessThan(formattedEndTime),
                    endTime: MoreThan(payload.startTime),
                },
                {
                    provider: {
                        id: service.provider.id,
                    },
                    bookingDate: payload.bookingDate,
                    status: BookingStatus.CONFIRMED,
                    startTime: LessThan(formattedEndTime),
                    endTime: MoreThan(payload.startTime),
                },
            ],
        });

        if (existingBooking) {
            throw new BadRequestException(
                'This time slot is already booked',
            );
        }

        const booking = this.bookingRepository.create({
            customer,
            provider: service.provider,
            service,
            bookingDate: payload.bookingDate,
            startTime: payload.startTime,
            endTime: formattedEndTime,
            status: BookingStatus.PENDING,
        });

        return this.bookingRepository.save(booking);
    }

    async findMyBookings(userId: string) {
        return this.bookingRepository.find({
            where: {
                customer: {
                    id: userId,
                },
            },
            relations: {
                provider: true,
                service: true,
            },
            order: {
                bookingDate: 'DESC',
                startTime: 'DESC',
            },
        });
    }

    async findProviderBookings(userId: string) {
        return this.bookingRepository.find({
            where: {
                provider: {
                    user: {
                        id: userId,
                    },
                },
            },
            relations: {
                customer: true,
                service: true,
            },
            order: {
                bookingDate: 'DESC',
                startTime: 'DESC',
            },
        });
    }

    async updateStatus(
        bookingId: string,
        userId: string,
        payload: UpdateBookingStatusDto,
    ) {
        // Find booking and make sure it belongs to this provider
        const booking = await this.bookingRepository.findOne({
            where: {
                id: bookingId,
                provider: {
                    user: {
                        id: userId,
                    },
                },
            },
        });

        if (!booking) {
            throw new NotFoundException('Booking not found');
        }

        // Booking can only be updated from PENDING or CONFIRMED
        if (
            booking.status !== BookingStatus.PENDING &&
            booking.status !== BookingStatus.CONFIRMED
        ) {
            throw new BadRequestException(
                'This booking cannot be updated',
            );
        }

        // Provider can only set these statuses
        if (
            payload.status !== BookingStatus.CONFIRMED &&
            payload.status !== BookingStatus.CANCELLED &&
            payload.status !== BookingStatus.COMPLETED
        ) {
            throw new BadRequestException(
                'Invalid booking status',
            );
        }

        // COMPLETED is allowed only after CONFIRMED
        if (
            payload.status === BookingStatus.COMPLETED &&
            booking.status !== BookingStatus.CONFIRMED
        ) {
            throw new BadRequestException(
                'Only confirmed bookings can be completed',
            );
        }

        booking.status = payload.status;

        return this.bookingRepository.save(booking);
    }

    async cancel(
        bookingId: string,
        userId: string,
    ) {
        // Find booking and make sure it belongs to this customer
        const booking = await this.bookingRepository.findOne({
            where: {
                id: bookingId,
                customer: {
                    id: userId,
                },
            },
        });

        if (!booking) {
            throw new NotFoundException('Booking not found');
        }

        // Customer can cancel only pending or confirmed bookings
        if (
            booking.status !== BookingStatus.PENDING &&
            booking.status !== BookingStatus.CONFIRMED
        ) {
            throw new BadRequestException(
                'This booking cannot be cancelled',
            );
        }

        // Change status instead of deleting the booking
        booking.status = BookingStatus.CANCELLED;

        return this.bookingRepository.save(booking);
    }

    async findById(
        bookingId: string,
        userId: string,
        role: UserRole,
    ) {
        const booking = await this.bookingRepository.findOne({
            where: {
                id: bookingId,
            },
            relations: {
                customer: true,
                provider: {
                    user: true,
                },
                service: true,
            },
        });

        if (!booking) {
            throw new NotFoundException('Booking not found');
        }

        // Customer can only see their own booking
        if (
            role === UserRole.CUSTOMER &&
            booking.customer.id !== userId
        ) {
            throw new NotFoundException('Booking not found');
        }

        // Provider can only see their own bookings
        if (
            role === UserRole.PROVIDER &&
            booking.provider.user.id !== userId
        ) {
            throw new NotFoundException('Booking not found');
        }

        return booking;
    }
}