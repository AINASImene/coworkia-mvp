
export type ReservationStatus =
  | 'CONFIRMED'
  | 'CANCELLED'
  | 'COMPLETED';

export interface Reservation {
  id: number;
  user?: {
    id: number;
    firstName?: string;
    lastName?: string;
  };
  workstation?: WorkstationReference;
  userId?: number;
  workstationId?: number;
  startAt: string;
  endAt: string;
  status: ReservationStatus;
  createdAt?: string;
}

export interface WorkstationReference {
  id: number;
  code: string;
}
