import { Observable } from 'rxjs';
import { LoginCredentials } from './login-credentials.model';
import { LoginResponse } from './login-response.model';

export interface IAuthApi {
  login(credentials: LoginCredentials): Observable<LoginResponse>;
}
