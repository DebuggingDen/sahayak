import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import Razorpay from 'razorpay';
import * as crypto from 'crypto';
import { Payment } from '../../../_core/entities/payments.entity';
import { Booking } from '../../../_core/entities/bookings.entity';
import { BookingStatus, PaymentStatus } from '../../../_core/models';
import { VerifyPaymentDto } from '../dto/payments.dto';

@Injectable()
export class PaymentsService {
    private readonly razorpay: Razorpay;

    constructor(
        @InjectRepository(Payment)
        private readonly paymentRepository: Repository<Payment>,

        @InjectRepository(Booking)
        private readonly bookingRepository: Repository<Booking>,
    ) {
        this.razorpay = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID as string,
            key_secret: process.env.RAZORPAY_KEY_SECRET as string,
        });
    }

    async createOrder(
        bookingId: string,
        userId: string,
    ) {
        // Find the booking and make sure it belongs to this customer
        const booking = await this.bookingRepository.findOne({
            where: {
                id: bookingId,
                customer: {
                    id: userId,
                },
            },
            relations: {
                service: true,
            },
        });

        if (!booking) {
            throw new NotFoundException('Booking not found');
        }

        // Only pending/confirmed bookings can be paid
        if (
            booking.status !== BookingStatus.PENDING &&
            booking.status !== BookingStatus.CONFIRMED
        ) {
            throw new BadRequestException(
                'This booking cannot be paid',
            );
        }

        // Amount comes from the service, not from frontend
        const amount = Number(booking.service.price);

        // Create Razorpay order
        const order = await this.razorpay.orders.create({
            amount: Math.round(amount * 100),
            currency: 'INR',
            receipt: booking.id,
        });

        // Save payment record
        const payment = this.paymentRepository.create({
            booking,
            razorpayOrderId: order.id,
            amount,
            status: PaymentStatus.PENDING,
        });

        await this.paymentRepository.save(payment);

        // Return only what frontend needs
        return {
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            keyId: process.env.RAZORPAY_KEY_ID,
        };
    }

    async verifyPayment(
        userId: string,
        payload: VerifyPaymentDto,
    ) {
        const payment = await this.paymentRepository.findOne({
            where: {
                razorpayOrderId: payload.razorpayOrderId,
                booking: {
                    customer: {
                        id: userId,
                    },
                },
            },
            relations: {
                booking: true,
            },
        });

        if (!payment) {
            throw new NotFoundException('Payment not found');
        }

        // Create signature using Razorpay secret
        const generatedSignature = crypto
            .createHmac(
                'sha256',
                process.env.RAZORPAY_KEY_SECRET as string,
            )
            .update(
                `${payload.razorpayOrderId}|${payload.razorpayPaymentId}`,
            )
            .digest('hex');

        // Compare Razorpay signature with generated signature
        if (generatedSignature !== payload.razorpaySignature) {
            payment.status = PaymentStatus.FAILED;

            await this.paymentRepository.save(payment);

            throw new BadRequestException(
                'Payment verification failed',
            );
        }

        // Payment successfully verified
        payment.razorpayPaymentId =
            payload.razorpayPaymentId;

        payment.razorpaySignature =
            payload.razorpaySignature;

        payment.status = PaymentStatus.SUCCESS;

        await this.paymentRepository.save(payment);

        return {
            message: 'Payment verified successfully',
            paymentId: payment.id,
            status: payment.status,
        };
    }
} 