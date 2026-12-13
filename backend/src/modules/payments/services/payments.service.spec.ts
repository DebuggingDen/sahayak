import { ConflictException, ServiceUnavailableException } from '@nestjs/common';
import { EntityManager, Repository, SelectQueryBuilder } from 'typeorm';
import Razorpay from 'razorpay';
import type { Orders } from 'razorpay/dist/types/orders';
import type { Payments } from 'razorpay/dist/types/payments';
import * as crypto from 'crypto';
import { Booking } from '../../../_core/entities/bookings.entity';
import { Payment } from '../../../_core/entities/payments.entity';
import {
  BookingStatus,
  OrderCreationStatus,
  PaymentStatus,
} from '../../../_core/models';
import { PaymentsService } from './payments.service';

type FakeQueryBuilder = {
  innerJoin: jest.Mock;
  innerJoinAndSelect: jest.Mock;
  where: jest.Mock;
  andWhere: jest.Mock;
  setLock: jest.Mock;
  getOne: jest.Mock;
};

function createQueryBuilder<T>(
  reader: () => T | null | Promise<T | null>,
  lockCalls: unknown[][],
): SelectQueryBuilder<T> {
  const builder = {} as FakeQueryBuilder;
  builder.innerJoin = jest.fn().mockReturnValue(builder);
  builder.innerJoinAndSelect = jest.fn().mockReturnValue(builder);
  builder.where = jest.fn().mockReturnValue(builder);
  builder.andWhere = jest.fn().mockReturnValue(builder);
  builder.setLock = jest.fn((...args: unknown[]) => {
    lockCalls.push(args);
    return builder;
  });
  builder.getOne = jest.fn(reader);
  return builder as unknown as SelectQueryBuilder<T>;
}

describe('PaymentsService', () => {
  let service: PaymentsService;
  let razorpay: Razorpay;
  let paymentRepository: Repository<Payment>;
  let bookingRepository: Repository<Booking>;
  let currentPayment: Payment | null;
  let currentBooking: Booking | null;
  let lockCalls: unknown[][];
  let activeTransactions: number;
  let transactionTail: Promise<void>;
  let savePayment: jest.Mock;

  const booking = {
    id: 'booking-id',
    status: BookingStatus.PENDING,
    service: { price: '12.34' },
  } as Booking;

  beforeEach(() => {
    process.env.RAZORPAY_KEY_ID = 'test-key';
    process.env.RAZORPAY_KEY_SECRET = 'test-secret';
    currentPayment = null;
    booking.status = BookingStatus.PENDING;
    currentBooking = booking;
    lockCalls = [];
    activeTransactions = 0;
    transactionTail = Promise.resolve();

    const manager = {
      getRepository: jest.fn((entity: unknown) =>
        entity === Booking ? bookingRepository : paymentRepository,
      ),
    };

    const transaction = jest.fn(
      async <T>(callback: (manager: EntityManager) => Promise<T>) => {
        const previous = transactionTail;
        let release!: () => void;
        transactionTail = new Promise<void>((resolve) => {
          release = resolve;
        });
        await previous;
        activeTransactions += 1;
        try {
          return await callback(manager as unknown as EntityManager);
        } finally {
          activeTransactions -= 1;
          release();
        }
      },
    );

    const bookingRepo = {
      manager: { transaction },
      createQueryBuilder: jest.fn(() =>
        createQueryBuilder(() => currentBooking, lockCalls),
      ),
    };

    const paymentRepo = {
      manager: { transaction },
      createQueryBuilder: jest.fn(() =>
        createQueryBuilder(() => currentPayment, lockCalls),
      ),
      findOne: jest.fn(() => Promise.resolve(currentPayment)),
      create: jest.fn((values: Partial<Payment>) => ({
        id: 'payment-id',
        createdAt: new Date(),
        updatedAt: new Date(),
        ...values,
      })),
      merge: jest.fn((entity: Payment, values: Partial<Payment>) =>
        Object.assign(entity, values),
      ),
      save: jest.fn((entity: Payment) => {
        currentPayment = entity;
        return Promise.resolve(entity);
      }),
    };

    bookingRepository = bookingRepo as unknown as Repository<Booking>;
    paymentRepository = paymentRepo as unknown as Repository<Payment>;
    savePayment = paymentRepo.save;
    service = new PaymentsService(paymentRepository, bookingRepository);
    razorpay = (service as unknown as { razorpay: Razorpay }).razorpay;
  });

  it('commits a paise-denominated reservation before calling Razorpay', async () => {
    const createOrder = jest.fn(
      (request: Orders.RazorpayOrderCreateRequestBody) => {
        expect(activeTransactions).toBe(0);
        expect(currentPayment?.orderCreationStatus).toBe(
          OrderCreationStatus.CREATING,
        );
        expect(currentPayment?.amountPaise).toBe('1234');
        expect(currentPayment?.currency).toBe('INR');
        expect(currentPayment?.orderCreationStartedAt).toBeInstanceOf(Date);
        expect(request.amount).toBe(1234);

        return Promise.resolve({
          id: 'order-id',
          amount: 1234,
          currency: 'INR',
          receipt: request.receipt ?? '',
          status: 'created',
        } as Orders.RazorpayOrder);
      },
    );
    Object.defineProperty(razorpay.orders, 'create', {
      configurable: true,
      value: createOrder,
    });

    const result = await service.createOrder('booking-id', 'customer-id');

    expect(result).toEqual({
      orderId: 'order-id',
      amount: 1234,
      currency: 'INR',
      keyId: process.env.RAZORPAY_KEY_ID,
    });
    expect(lockCalls).toContainEqual([
      'pessimistic_write',
      undefined,
      ['booking'],
    ]);
    expect(currentPayment?.orderCreationStatus).toBe(OrderCreationStatus.READY);
    expect(currentPayment?.razorpayOrderId).toBe('order-id');
  });

  it('reuses a valid pending order instead of creating another', async () => {
    currentPayment = {
      id: 'payment-id',
      booking,
      razorpayOrderId: 'existing-order',
      razorpayReceipt: 'existing-receipt',
      amount: 12.34,
      amountPaise: '1234',
      currency: 'INR',
      status: PaymentStatus.PENDING,
      orderCreationStatus: OrderCreationStatus.READY,
      orderCreationStartedAt: new Date(),
      createdAt: new Date(),
    } as Payment;

    const fetchOrder = jest.fn(() =>
      Promise.resolve({
        id: 'existing-order',
        receipt: 'existing-receipt',
        amount: 1234,
        currency: 'INR',
        status: 'attempted',
        amount_due: 1234,
      } as Orders.RazorpayOrder),
    );
    Object.defineProperty(razorpay.orders, 'fetch', {
      configurable: true,
      value: fetchOrder,
    });
    const createOrder = jest.fn();
    Object.defineProperty(razorpay.orders, 'create', {
      configurable: true,
      value: createOrder,
    });

    const result = await service.createOrder('booking-id', 'customer-id');

    expect(result.orderId).toBe('existing-order');
    expect(createOrder).not.toHaveBeenCalled();
  });

  it('serializes overlapping requests and does not create a second order', async () => {
    let resolveCreate!: (order: Orders.RazorpayOrder) => void;
    const pendingCreate = new Promise<Orders.RazorpayOrder>((resolve) => {
      resolveCreate = resolve;
    });

    let receipt: string | undefined;
    const createOrder = jest.fn(
      (request: Orders.RazorpayOrderCreateRequestBody) => {
        receipt = request.receipt;
        return pendingCreate;
      },
    );
    Object.defineProperty(razorpay.orders, 'create', {
      configurable: true,
      value: createOrder,
    });
    Object.defineProperty(razorpay.orders, 'all', {
      configurable: true,
      value: jest.fn(() =>
        Promise.resolve({ entity: 'collection', count: 0, items: [] }),
      ),
    });

    const firstRequest = service.createOrder('booking-id', 'customer-id');
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(createOrder).toHaveBeenCalledTimes(1);

    await expect(
      service.createOrder('booking-id', 'customer-id'),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(createOrder).toHaveBeenCalledTimes(1);

    resolveCreate({
      id: 'order-id',
      amount: 1234,
      currency: 'INR',
      receipt: receipt ?? '',
      status: 'created',
    } as Orders.RazorpayOrder);

    await expect(firstRequest).resolves.toMatchObject({ orderId: 'order-id' });
  });

  it('recovers the Razorpay order when saving its ID fails', async () => {
    let receipt: string | undefined;
    const createOrder = jest.fn(
      (request: Orders.RazorpayOrderCreateRequestBody) => {
        receipt = request.receipt;
        return Promise.resolve({
          id: 'created-before-db-error',
          amount: 1234,
          currency: 'INR',
          receipt: request.receipt ?? '',
          status: 'created',
        } as Orders.RazorpayOrder);
      },
    );
    Object.defineProperty(razorpay.orders, 'create', {
      configurable: true,
      value: createOrder,
    });

    let saveCount = 0;
    savePayment.mockImplementation((payment: Payment) => {
      saveCount += 1;
      if (saveCount === 2) {
        payment.razorpayOrderId = null;
        payment.orderCreationStatus = OrderCreationStatus.CREATING;
        return Promise.reject(new Error('database unavailable'));
      }
      currentPayment = payment;
      return Promise.resolve(payment);
    });

    await expect(
      service.createOrder('booking-id', 'customer-id'),
    ).rejects.toThrow('could not be saved locally');

    expect(currentPayment?.orderCreationStatus).toBe(
      OrderCreationStatus.CREATING,
    );

    Object.defineProperty(razorpay.orders, 'all', {
      configurable: true,
      value: jest.fn(() =>
        Promise.resolve({
          entity: 'collection',
          count: 1,
          items: [
            {
              id: 'created-before-db-error',
              receipt: receipt ?? '',
              amount: 1234,
              currency: 'INR',
              status: 'created',
            } as Orders.RazorpayOrder,
          ],
        }),
      ),
    });

    const result = await service.createOrder('booking-id', 'customer-id');

    expect(result.orderId).toBe('created-before-db-error');
    expect(createOrder).toHaveBeenCalledTimes(1);
    expect(currentPayment?.orderCreationStatus).toBe(OrderCreationStatus.READY);
  });

  it('rejects bookings that are not owned by the customer or are cancelled', async () => {
    const createOrder = jest.fn();
    Object.defineProperty(razorpay.orders, 'create', {
      configurable: true,
      value: createOrder,
    });
    currentBooking = null;

    await expect(
      service.createOrder('booking-id', 'other-customer'),
    ).rejects.toThrow('Booking not found');
    expect(createOrder).not.toHaveBeenCalled();

    currentBooking = { ...booking, status: BookingStatus.CANCELLED };
    await expect(
      service.createOrder('booking-id', 'customer-id'),
    ).rejects.toThrow('This booking cannot be paid');
    expect(createOrder).not.toHaveBeenCalled();

    currentBooking = { ...booking, status: BookingStatus.COMPLETED };
    await expect(
      service.createOrder('booking-id', 'customer-id'),
    ).rejects.toThrow('This booking cannot be paid');
    expect(createOrder).not.toHaveBeenCalled();
  });

  it('does not blindly create another order after an ambiguous provider timeout', async () => {
    const createOrder = jest.fn(() =>
      Promise.reject(new Error('socket timeout')),
    );
    Object.defineProperty(razorpay.orders, 'create', {
      configurable: true,
      value: createOrder,
    });
    Object.defineProperty(razorpay.orders, 'all', {
      configurable: true,
      value: jest.fn(() =>
        Promise.resolve({ entity: 'collection', count: 0, items: [] }),
      ),
    });

    await expect(
      service.createOrder('booking-id', 'customer-id'),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(currentPayment?.orderCreationStatus).toBe(
      OrderCreationStatus.RECONCILIATION_REQUIRED,
    );

    await expect(
      service.createOrder('booking-id', 'customer-id'),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(createOrder).toHaveBeenCalledTimes(1);
  });

  it('allows a new attempt only after an explicit provider rejection', async () => {
    let calls = 0;
    const createOrder = jest.fn(
      (request: Orders.RazorpayOrderCreateRequestBody) => {
        calls += 1;
        if (calls === 1) {
          return Promise.reject(
            Object.assign(new Error('Request rejected'), { statusCode: 400 }),
          );
        }
        return Promise.resolve({
          id: 'replacement-order',
          amount: 1234,
          currency: 'INR',
          receipt: request.receipt ?? '',
          status: 'created',
        } as Orders.RazorpayOrder);
      },
    );
    Object.defineProperty(razorpay.orders, 'create', {
      configurable: true,
      value: createOrder,
    });

    await expect(
      service.createOrder('booking-id', 'customer-id'),
    ).rejects.toThrow('Razorpay rejected the order request');
    expect(currentPayment?.orderCreationStatus).toBe(
      OrderCreationStatus.RETRYABLE_FAILURE,
    );

    const result = await service.createOrder('booking-id', 'customer-id');
    expect(result.orderId).toBe('replacement-order');
    expect(createOrder).toHaveBeenCalledTimes(2);
  });

  it('treats old CREATING reservations as reconciliation work, not permission to retry', async () => {
    currentPayment = {
      id: 'payment-id',
      booking,
      razorpayOrderId: null,
      razorpayReceipt: 'old-receipt',
      amount: 12.34,
      amountPaise: '1234',
      currency: 'INR',
      status: PaymentStatus.PENDING,
      orderCreationStatus: OrderCreationStatus.CREATING,
      orderCreationStartedAt: new Date(Date.now() - 10 * 60 * 1000),
      createdAt: new Date(),
    } as Payment;

    Object.defineProperty(razorpay.orders, 'all', {
      configurable: true,
      value: jest.fn(() =>
        Promise.resolve({ entity: 'collection', count: 0, items: [] }),
      ),
    });
    const createOrder = jest.fn();
    Object.defineProperty(razorpay.orders, 'create', {
      configurable: true,
      value: createOrder,
    });

    await expect(
      service.createOrder('booking-id', 'customer-id'),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(currentPayment?.orderCreationStatus).toBe(
      OrderCreationStatus.RECONCILIATION_REQUIRED,
    );
    expect(createOrder).not.toHaveBeenCalled();
  });

  it('verifies a captured Razorpay payment and does not rewrite duplicate success', async () => {
    currentPayment = {
      id: 'payment-id',
      booking,
      razorpayOrderId: 'order-id',
      razorpayReceipt: 'receipt-id',
      amount: 12.34,
      amountPaise: '1234',
      currency: 'INR',
      status: PaymentStatus.PENDING,
      orderCreationStatus: OrderCreationStatus.READY,
      orderCreationStartedAt: new Date(),
      createdAt: new Date(),
    } as Payment;

    const paymentId = 'razorpay-payment-id';
    const secret = process.env.RAZORPAY_KEY_SECRET ?? '';
    const signature = crypto
      .createHmac('sha256', secret)
      .update(`order-id|${paymentId}`)
      .digest('hex');

    const fetchPayment = jest.fn(() =>
      Promise.resolve({
        id: paymentId,
        order_id: 'order-id',
        amount: 1234,
        currency: 'INR',
        status: 'captured',
        captured: true,
      } as Payments.RazorpayPayment),
    );
    Object.defineProperty(razorpay.payments, 'fetch', {
      configurable: true,
      value: fetchPayment,
    });

    const payload = {
      razorpayOrderId: 'order-id',
      razorpayPaymentId: paymentId,
      razorpaySignature: signature,
    };

    const firstResult = await service.verifyPayment('customer-id', payload);
    expect(firstResult.status).toBe(PaymentStatus.SUCCESS);
    expect(currentPayment?.status).toBe(PaymentStatus.SUCCESS);
    expect(savePayment).toHaveBeenCalledTimes(1);

    const duplicateResult = await service.verifyPayment('customer-id', payload);
    expect(duplicateResult).toEqual(firstResult);
    expect(savePayment).toHaveBeenCalledTimes(1);
    expect(fetchPayment).toHaveBeenCalledTimes(1);

    await expect(
      service.verifyPayment('customer-id', {
        ...payload,
        razorpaySignature: 'invalid-signature',
      }),
    ).rejects.toThrow('Payment verification failed');
    expect(currentPayment?.status).toBe(PaymentStatus.SUCCESS);
    expect(savePayment).toHaveBeenCalledTimes(1);
  });

  it('does not change payment state when Razorpay payment details do not match', async () => {
    currentPayment = {
      id: 'payment-id',
      booking,
      razorpayOrderId: 'order-id',
      razorpayReceipt: 'receipt-id',
      amount: 12.34,
      amountPaise: '1234',
      currency: 'INR',
      status: PaymentStatus.PENDING,
      orderCreationStatus: OrderCreationStatus.READY,
      orderCreationStartedAt: new Date(),
      createdAt: new Date(),
    } as Payment;

    const paymentId = 'razorpay-payment-id';
    const signature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET ?? '')
      .update(`order-id|${paymentId}`)
      .digest('hex');

    const payload = {
      razorpayOrderId: 'order-id',
      razorpayPaymentId: paymentId,
      razorpaySignature: signature,
    };

    const mismatches: Partial<Payments.RazorpayPayment>[] = [
      { order_id: 'another-order' },
      { amount: 1235 },
      { currency: 'USD' },
      { status: 'authorized', captured: false },
      { captured: false },
    ];

    for (const mismatch of mismatches) {
      Object.defineProperty(razorpay.payments, 'fetch', {
        configurable: true,
        value: jest.fn(() =>
          Promise.resolve({
            id: paymentId,
            order_id: 'order-id',
            amount: 1234,
            currency: 'INR',
            status: 'captured',
            captured: true,
            ...mismatch,
          } as Payments.RazorpayPayment),
        ),
      });

      await expect(
        service.verifyPayment('customer-id', payload),
      ).rejects.toThrow('Razorpay payment details do not match');
    }

    expect(currentPayment?.status).toBe(PaymentStatus.PENDING);
    expect(savePayment).not.toHaveBeenCalled();
  });
});
