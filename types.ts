
export enum StudentStatus {
  SAFE = 'SAFE',
  WARNING = 'WARNING',
  MISSING = 'MISSING',
}

export interface Student {
  id: string;
  name: string;
  status: StudentStatus;
  battery: number;
  distance: number; // in meters from the group center
  lastSeen: string;
  lat: number;
  lng: number;
}

export interface TripStop {
  id: string;
  type: 'bus' | 'site' | 'restroom' | 'food';
  name: string;
  time: string;
}

export interface Trip {
  id: string;
  name: string;
  destination: string;
  stops: TripStop[];
  active: boolean;
}
