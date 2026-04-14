import { UserApi } from '../../../shared/models/user.model';

export type UserLoginResponse = {
  user?: UserApi;
  responseType: number;
  token?: string | null;
  suspendedUntil?: string | null;
  isSuspended: boolean;
};
