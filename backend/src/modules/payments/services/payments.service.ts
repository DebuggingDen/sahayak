import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import Razorpay from 'razorpay';

import { Payment } from 'src/_core/entities/payments.entity';
import { Booking } from 'src/_core/entities/bookings.entity';
import { BookingStatus, PaymentStatus } from 'src/_core/models';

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
} 