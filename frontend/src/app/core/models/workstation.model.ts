
export type WorkstationStatus = 'AVAILABLE' | 'UNAVAILABLE';

export interface Workstation {
  id: number;
  zoneId?: number;

  zone?: {
    id: number;
    name?: string;
    code?: string;
  };

  code: string;
  status: WorkstationStatus;
  accessiblePmr: boolean;
}
