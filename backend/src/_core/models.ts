import { User } from "./entities/users.entity";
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