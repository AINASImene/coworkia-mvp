export interface OccupancyHistory {
  id: number;
  workstation?: {
    id: number;
    code: string;
  };
  reservation?: {
    id: number;
  };
  eventType: string;
  eventAt: string;
}
