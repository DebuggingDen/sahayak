import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { Booking } from './bookings.entity';
import { OrderCreationStatus, PaymentStatus } from '../models';

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => Booking)
  @JoinColumn()
  booking: Booking;

  @Column({type: 'varchar', nullable: true, unique: true })
  razorpayOrderId: string | null;

  @Column({type: 'varchar', nullable: true, unique: true, length: 40 })
  razorpayReceipt: string | null;

  @Column({type: 'varchar', nullable: true })
  razorpayPaymentId: string | null;

  @Column({type: 'varchar', nullable: true })
  razorpaySignature: string | null;

  @Column('decimal', { precision: 10, scale: 2 })
  amount: number;

  @Column('bigint', { nullable: true })
  amountPaise: string | null;

  @Column({ length: 3, default: 'INR' })
  currency: string;

  @Column({
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.PENDING,
  })
  status: PaymentStatus;

  @Column({
    type: 'enum',
    enum: OrderCreationStatus,
    default: OrderCreationStatus.READY,
  })
  orderCreationStatus: OrderCreationStatus;

  @Column({ type: 'timestamptz', nullable: true })
  orderCreationStartedAt: Date | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
