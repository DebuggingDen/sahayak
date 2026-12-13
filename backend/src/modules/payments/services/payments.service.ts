import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import Razorpay from 'razorpay';
import type { Orders } from 'razorpay/dist/types/orders';
import type { Payments } from 'razorpay/dist/types/payments';
import * as crypto from 'crypto';
import { Payment } from '../../../_core/entities/payments.entity';
import { Booking } from '../../../_core/entities/bookings.entity';
import {
  BookingStatus,
  OrderCreationStatus,
  PaymentStatus,
} from '../../../_core/models';
import { VerifyPaymentDto } from '../dto/payments.dto';

interface OrderReservation {
  newlyReserved: boolean;
  paymentId: string;
  bookingId: string;
  receipt: string;
  amountPaise: number;
  currency: string;
  orderId: string | null;
  state: OrderCreationStatus;
  startedAt: Date | null;
}

@Injectable()
export class PaymentsService {
  private readonly razorpay: Razorpay;
  private readonly razorpayKeySecret: string;
  private readonly logger = new Logger(PaymentsService.name);
  private readonly staleReservationMs = 5 * 60 * 1000;

  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,

    @InjectRepository(Booking)
    private readonly bookingRepository: Repository<Booking>,
  ) {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      throw new Error('Razorpay credentials are not configured');
    }

    this.razorpayKeySecret = keySecret;
    this.razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
  }

  async createOrder(bookingId: string, userId: string) {
    const reservation = await this.reserveOrder(bookingId, userId);

    if (reservation.newlyReserved) {
      return this.createReservedOrder(reservation);
    }

    if (reservation.state === OrderCreationStatus.CREATING) {
      if (reservation.orderId) {
        return this.fetchAndReuseOrder(reservation);
      }

      return this.recoverOrder(reservation);
    }

    if (reservation.state === OrderCreationStatus.RECONCILIATION_REQUIRED) {
      if (reservation.orderId) {
        return this.fetchAndReuseOrder(reservation);
      }
      return this.recoverOrder(reservation);
    }

    if (reservation.state === OrderCreationStatus.READY) {
      if (!reservation.orderId) {
        await this.updateOrderCreationState(
          reservation,
          OrderCreationStatus.RECONCILIATION_REQUIRED,
        );
        return this.recoverOrder({
          ...reservation,
          state: OrderCreationStatus.RECONCILIATION_REQUIRED,
        });
      }

      return this.fetchAndReuseOrder(reservation);
    }

    throw new ConflictException(
      'The payment reservation is in an unsupported state and requires reconciliation.',
    );
  }

  private async reserveOrder(
    bookingId: string,
    userId: string,
  ): Promise<OrderReservation> {
    return this.bookingRepository.manager.transaction(async (manager) => {
      const booking = await manager
        .getRepository(Booking)
        .createQueryBuilder('booking')
        .innerJoin('booking.customer', 'customer')
        .innerJoinAndSelect('booking.service', 'service')
        .where('booking.id = :bookingId', { bookingId })
        .andWhere('customer.id = :userId', { userId })
        .setLock('pessimistic_write', undefined, ['booking'])
        .getOne();

      if (!booking) {
        throw new NotFoundException('Booking not found');
      }

      if (
        booking.status !== BookingStatus.PENDING &&
        booking.status !== BookingStatus.CONFIRMED
      ) {
        throw new BadRequestException('This booking cannot be paid');
      }

      const paymentRepository = manager.getRepository(Payment);
      let payment = await paymentRepository
        .createQueryBuilder('payment')
        .innerJoin('payment.booking', 'booking')
        .where('booking.id = :bookingId', { bookingId })
        .setLock('pessimistic_write', undefined, ['payment'])
        .getOne();

      if (payment?.status === PaymentStatus.SUCCESS) {
        throw new ConflictException('This booking has already been paid');
      }

      if (payment) {
        const reservation = this.toReservation(payment, bookingId);

        if (
          payment.orderCreationStatus === OrderCreationStatus.READY &&
          payment.razorpayOrderId
        ) {
          return reservation;
        }

        if (
          payment.orderCreationStatus === OrderCreationStatus.CREATING ||
          payment.orderCreationStatus ===
            OrderCreationStatus.RECONCILIATION_REQUIRED ||
          payment.orderCreationStatus === OrderCreationStatus.READY
        ) {
          if (
            payment.orderCreationStatus === OrderCreationStatus.CREATING &&
            reservation.startedAt &&
            Date.now() - reservation.startedAt.getTime() >
              this.staleReservationMs
          ) {
            payment.orderCreationStatus =
              OrderCreationStatus.RECONCILIATION_REQUIRED;
            await paymentRepository.save(payment);
            reservation.state = OrderCreationStatus.RECONCILIATION_REQUIRED;
          }

          return reservation;
        }
      }

      const amount = Number(booking.service.price);
      const amountPaise = Math.round(amount * 100);

      if (!Number.isSafeInteger(amountPaise) || amountPaise <= 0) {
        throw new BadRequestException('Booking has an invalid payment amount');
      }

      const reservationData = {
        booking,
        amount,
        amountPaise: String(amountPaise),
        currency: 'INR',
        razorpayOrderId: null,
        razorpayPaymentId: null,
        razorpaySignature: null,
        razorpayReceipt: crypto.randomUUID(),
        orderCreationStatus: OrderCreationStatus.CREATING,
        orderCreationStartedAt: new Date(),
        status: PaymentStatus.PENDING,
      };

      payment = payment
        ? paymentRepository.merge(payment, reservationData)
        : paymentRepository.create(reservationData);

      const savedPayment = await paymentRepository.save(payment);
      return this.toReservation(savedPayment, bookingId, true);
    });
  }

  private toReservation(
    payment: Payment,
    bookingId: string,
    newlyReserved = false,
  ): OrderReservation {
    const amountPaise = payment.amountPaise
      ? Number(payment.amountPaise)
      : Math.round(Number(payment.amount) * 100);

    return {
      newlyReserved,
      paymentId: payment.id,
      bookingId,
      receipt: payment.razorpayReceipt ?? bookingId,
      amountPaise,
      currency: payment.currency ?? 'INR',
      orderId: payment.razorpayOrderId ?? null,
      state: payment.orderCreationStatus,
      startedAt: payment.orderCreationStartedAt ?? payment.createdAt ?? null,
    };
  }

  private async createReservedOrder(reservation: OrderReservation) {
    let order: Orders.RazorpayOrder;

    try {
      order = await this.razorpay.orders.create({
        amount: reservation.amountPaise,
        currency: reservation.currency,
        receipt: reservation.receipt,
      });
    } catch (error) {
      const state = this.isDefinitiveProviderRejection(error)
        ? OrderCreationStatus.RETRYABLE_FAILURE
        : OrderCreationStatus.RECONCILIATION_REQUIRED;

      await this.updateOrderCreationState(reservation, state);

      if (state === OrderCreationStatus.RETRYABLE_FAILURE) {
        throw new BadGatewayException(
          'Razorpay rejected the order request. You can retry after resolving the request error.',
        );
      }

      throw new ServiceUnavailableException(
        'Razorpay order creation has an unknown outcome. Retry safely to reconcile the existing request.',
      );
    }

    try {
      await this.persistReadyOrder(reservation, order.id);
    } catch (error) {
      this.logger.error(
        `Razorpay order ${order.id} was created but could not be saved for reservation ${reservation.paymentId}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw new ServiceUnavailableException(
        'The Razorpay order was created but could not be saved locally. Retry to reconcile it; do not start a new order.',
      );
    }

    return this.orderResponse(order.id, Number(order.amount), order.currency);
  }

  private async recoverOrder(reservation: OrderReservation) {
    let result: {
      entity: string;
      count: number;
      items: Orders.RazorpayOrder[];
    };

    try {
      result = await this.razorpay.orders.all({
        receipt: reservation.receipt,
        count: 100,
      });
    } catch (error) {
      this.logger.error(
        `Unable to reconcile Razorpay receipt ${reservation.receipt}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw new ServiceUnavailableException(
        'The order reservation is awaiting reconciliation. No replacement order was created.',
      );
    }

    const matches = result.items.filter(
      (order) => order.receipt === reservation.receipt,
    );

    if (matches.length === 0) {
      throw new ConflictException(
        'Order creation is still being reconciled. No replacement order was created.',
      );
    }

    if (matches.length !== 1) {
      await this.updateOrderCreationState(
        reservation,
        OrderCreationStatus.RECONCILIATION_REQUIRED,
      );
      throw new ConflictException(
        'Multiple Razorpay orders match this reservation. Manual reconciliation is required.',
      );
    }

    return this.validateAndPersistOrder(reservation, matches[0]);
  }

  private async fetchAndReuseOrder(reservation: OrderReservation) {
    if (!reservation.orderId) {
      throw new ConflictException(
        'The saved Razorpay order is unavailable for reuse.',
      );
    }

    let order: Orders.RazorpayOrder;

    try {
      order = await this.razorpay.orders.fetch(reservation.orderId);
    } catch (error) {
      this.logger.error(
        `Unable to fetch Razorpay order ${reservation.orderId}`,
        error instanceof Error ? error.stack : String(error),
      );
      await this.updateOrderCreationState(
        reservation,
        OrderCreationStatus.RECONCILIATION_REQUIRED,
      );
      throw new ServiceUnavailableException(
        'The existing Razorpay order could not be validated. No replacement order was created.',
      );
    }

    return this.validateAndPersistOrder(reservation, order);
  }

  private async validateAndPersistOrder(
    reservation: OrderReservation,
    order: Orders.RazorpayOrder,
  ) {
    if (
      order.receipt !== reservation.receipt ||
      Number(order.amount) !== reservation.amountPaise ||
      order.currency !== reservation.currency
    ) {
      await this.updateOrderCreationState(
        reservation,
        OrderCreationStatus.RECONCILIATION_REQUIRED,
      );
      throw new ConflictException(
        'The Razorpay order does not match the saved reservation.',
      );
    }

    await this.persistReadyOrder(reservation, order.id);

    if (order.status === 'paid') {
      throw new ConflictException(
        'This Razorpay order is already paid and requires payment verification.',
      );
    }

    if (order.status !== 'created' && order.status !== 'attempted') {
      await this.updateOrderCreationState(
        reservation,
        OrderCreationStatus.RECONCILIATION_REQUIRED,
      );
      throw new ConflictException(
        'This Razorpay order is not available for payment. Reconciliation is required.',
      );
    }

    return this.orderResponse(order.id, Number(order.amount), order.currency);
  }

  private orderResponse(orderId: string, amount: number, currency: string) {
    return {
      orderId,
      amount,
      currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    };
  }

  private async persistReadyOrder(
    reservation: OrderReservation,
    orderId: string,
  ) {
    await this.bookingRepository.manager.transaction(async (manager) => {
      const payment = await manager
        .getRepository(Payment)
        .createQueryBuilder('payment')
        .where('payment.id = :paymentId', {
          paymentId: reservation.paymentId,
        })
        .setLock('pessimistic_write', undefined, ['payment'])
        .getOne();

      if (
        !payment ||
        (payment.razorpayReceipt &&
          payment.razorpayReceipt !== reservation.receipt)
      ) {
        throw new ConflictException('The payment reservation has changed');
      }

      if (
        payment.status === PaymentStatus.SUCCESS &&
        payment.razorpayOrderId !== orderId
      ) {
        throw new ConflictException('A successful payment cannot be replaced');
      }

      payment.razorpayReceipt = reservation.receipt;
      payment.razorpayOrderId = orderId;
      payment.orderCreationStatus = OrderCreationStatus.READY;
      await manager.getRepository(Payment).save(payment);
    });
  }

  private async updateOrderCreationState(
    reservation: OrderReservation,
    state: OrderCreationStatus,
  ) {
    await this.bookingRepository.manager.transaction(async (manager) => {
      const repository = manager.getRepository(Payment);
      const payment = await repository
        .createQueryBuilder('payment')
        .where('payment.id = :paymentId', {
          paymentId: reservation.paymentId,
        })
        .setLock('pessimistic_write', undefined, ['payment'])
        .getOne();

      if (
        !payment ||
        (payment.razorpayReceipt &&
          payment.razorpayReceipt !== reservation.receipt) ||
        payment.status === PaymentStatus.SUCCESS
      ) {
        return;
      }

      if (
        state === OrderCreationStatus.RETRYABLE_FAILURE &&
        payment.orderCreationStatus === OrderCreationStatus.READY &&
        payment.razorpayOrderId
      ) {
        return;
      }

      payment.razorpayReceipt = reservation.receipt;
      payment.orderCreationStatus = state;
      await repository.save(payment);
    });
  }

  private isDefinitiveProviderRejection(error: unknown): boolean {
    if (
      typeof error !== 'object' ||
      error === null ||
      !('statusCode' in error)
    ) {
      return false;
    }

    const statusCode = Number(error.statusCode);
    return [400, 401, 403, 422].includes(statusCode);
  }

  async verifyPayment(userId: string, payload: VerifyPaymentDto) {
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

    const generatedSignature = crypto
      .createHmac('sha256', this.razorpayKeySecret)
      .update(`${payload.razorpayOrderId}|${payload.razorpayPaymentId}`)
      .digest('hex');

    if (!/^[a-f0-9]{64}$/i.test(payload.razorpaySignature)) {
      throw new BadRequestException('Payment verification failed');
    }

    const generatedSignatureBytes = Buffer.from(generatedSignature, 'hex');
    const receivedSignatureBytes = Buffer.from(
      payload.razorpaySignature,
      'hex',
    );

    if (
      !crypto.timingSafeEqual(generatedSignatureBytes, receivedSignatureBytes)
    ) {
      throw new BadRequestException('Payment verification failed');
    }

    if (payment.status === PaymentStatus.SUCCESS) {
      if (
        payment.razorpayPaymentId === payload.razorpayPaymentId &&
        payment.razorpaySignature === payload.razorpaySignature
      ) {
        return this.verifiedPaymentResponse(payment);
      }

      throw new ConflictException(
        'A different payment has already been verified for this order',
      );
    }

    let razorpayPayment: Payments.RazorpayPayment;

    try {
      razorpayPayment = await this.razorpay.payments.fetch(
        payload.razorpayPaymentId,
      );
    } catch (error) {
      this.logger.error(
        `Unable to fetch Razorpay payment ${payload.razorpayPaymentId}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw new ServiceUnavailableException(
        'Unable to verify the payment with Razorpay. No payment state was changed.',
      );
    }

    const expectedAmountPaise = payment.amountPaise
      ? Number(payment.amountPaise)
      : Math.round(Number(payment.amount) * 100);

    if (
      razorpayPayment.order_id !== payload.razorpayOrderId ||
      razorpayPayment.amount !== expectedAmountPaise ||
      razorpayPayment.currency !== payment.currency ||
      razorpayPayment.status !== 'captured' ||
      razorpayPayment.captured !== true
    ) {
      throw new BadRequestException(
        'Razorpay payment details do not match the saved payment reservation',
      );
    }

    return this.bookingRepository.manager.transaction(async (manager) => {
      const lockedPayment = await manager
        .getRepository(Payment)
        .createQueryBuilder('payment')
        .innerJoin('payment.booking', 'booking')
        .innerJoin('booking.customer', 'customer')
        .where('payment.razorpayOrderId = :orderId', {
          orderId: payload.razorpayOrderId,
        })
        .andWhere('customer.id = :userId', { userId })
        .setLock('pessimistic_write', undefined, ['payment'])
        .getOne();

      if (!lockedPayment) {
        throw new NotFoundException('Payment not found');
      }

      if (lockedPayment.status === PaymentStatus.SUCCESS) {
        if (
          lockedPayment.razorpayPaymentId === payload.razorpayPaymentId &&
          lockedPayment.razorpaySignature === payload.razorpaySignature
        ) {
          return this.verifiedPaymentResponse(lockedPayment);
        }

        throw new ConflictException(
          'A different payment has already been verified for this order',
        );
      }

      const lockedAmountPaise = lockedPayment.amountPaise
        ? Number(lockedPayment.amountPaise)
        : Math.round(Number(lockedPayment.amount) * 100);

      if (
        lockedPayment.razorpayOrderId !== payload.razorpayOrderId ||
        lockedAmountPaise !== razorpayPayment.amount ||
        lockedPayment.currency !== razorpayPayment.currency
      ) {
        throw new ConflictException(
          'The payment reservation changed while verification was in progress',
        );
      }

      lockedPayment.razorpayPaymentId = payload.razorpayPaymentId;
      lockedPayment.razorpaySignature = payload.razorpaySignature;
      lockedPayment.status = PaymentStatus.SUCCESS;

      const savedPayment = await manager
        .getRepository(Payment)
        .save(lockedPayment);
      return this.verifiedPaymentResponse(savedPayment);
    });
  }

  private verifiedPaymentResponse(payment: Payment) {
    return {
      message: 'Payment verified successfully',
      paymentId: payment.id,
      status: payment.status,
    };
  }
}
