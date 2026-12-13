import { User } from './entities/users.entity';
import { Request } from 'express';

export enum UserRole {
  CUSTOMER = 'CUSTOMER',
  PROVIDER = 'PROVIDER',
  ADMIN = 'ADMIN',
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
}

export interface AuthRequest extends Request {
  user: Omit<User, 'password'>;
}

export enum BookingStatus {
  PENDING = 1,
  CONFIRMED = 2,
  CANCELLED = 3,
  COMPLETED = 4,
}

export enum PaymentStatus {
  PENDING = 1,
  SUCCESS = 2,
  FAILED = 3,
}

export enum OrderCreationStatus {
  CREATING = 'CREATING',
  READY = 'READY',
  RETRYABLE_FAILURE = 'RETRYABLE_FAILURE',
  RECONCILIATION_REQUIRED = 'RECONCILIATION_REQUIRED',
}
