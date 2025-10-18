import { ResponsePayload } from '../../../interfaces/core/response-payload.interface';

export interface AuthResponse extends ResponsePayload {
  data?: {
    id?: string;
    email?: string;
    accessToken?: string;
  };
}
