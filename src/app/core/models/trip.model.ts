export interface TripItem {
  id: string;
  time?: string;
  title: string;
  note?: string;
  type: 'place' | 'food' | 'transport' | 'hotel' | 'other';
  lat?: number;
  lng?: number;
}

export interface TripDay {
  date: string;
  items: TripItem[];
}

export interface Trip {
  id: string;
  name: string;
  destination: string;
  startDate: string;
  endDate: string;
  coverEmoji: string;
  days: TripDay[];
  createdAt: string;
}
