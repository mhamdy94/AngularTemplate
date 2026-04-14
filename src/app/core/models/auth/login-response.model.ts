import { User } from '../../../shared/models/user.model';
import { LoginResponseType } from './login-response-type.enum';

export type LoginResponse = {
  user?: User;
  responseType: LoginResponseType;
  token?: string;
  suspendedUntil?: string | null;
  isSuspended: boolean;
};
