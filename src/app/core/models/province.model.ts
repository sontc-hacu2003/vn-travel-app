export interface Province {
  slug: string;
  name: string;
  region: 'north' | 'central' | 'south';
  emoji: string;
  gradient: string;
  tagline: string;
  description: string;
  highlights: string[];
  cuisine: string[];
  bestTime: string;
  tips: string[];
  lat: number;
  lng: number;
}
