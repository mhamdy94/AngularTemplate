import { Entity } from './entity.model';
import { Tenant } from './tenant.model';
import { UserStatus } from '../enums/user.enums';

export type UserStatusCode = UserStatus.None | UserStatus.Inactive | UserStatus.Active;

export type UserApiStatusValue = UserStatusCode | number | string | null | undefined;

export type UserApi = Omit<User, 'status'> & {
  status: UserApiStatusValue;
};

export interface User {
  id: string;
  createdAt: string;
  modifiedAt: string;

  accountId: string;
  entityId: string;

  name: string;
  email: string;
  phone: string;
  username: string;

  status: UserStatusCode;

  account?: Tenant;
  entity?: Entity;
  roles?: string[];
}

export interface CreateUserRequest {
  accountId: string;
  entityId: string;
  name: string;
  username: string;
  password: string;
  email: string;
  phone: string;
}

export interface UpdateUserRequest {
  id: string;
  accountId: string;
  entityId: string;
  name: string;
  username: string;
  password: string;
  email: string;
  phone: string;
}

export interface UpdateUserStatusRequest {
  userId: string;
  status: UserStatusCode;
  disableDate?: string | null;
  notes?: string | null;
}
