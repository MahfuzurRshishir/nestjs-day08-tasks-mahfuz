import { ResponsePayload } from '../../../interfaces/core/response-payload.interface';

export interface UserResponse extends ResponsePayload {
  data?: {
    id?: string;
    name?: string;
    email?: string;
    createdAt?: Date;
    updatedAt?: Date;
  };
}
