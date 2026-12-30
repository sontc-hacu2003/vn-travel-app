export interface Place {
  id: string;
  name: string;
  category: PlaceCategory;
  lat: number;
  lng: number;
  address?: string;
  rating?: number;
  description?: string;
  imageUrl?: string;
  openingHours?: string;
  phone?: string;
  website?: string;
  tags?: string[];
  source: 'overpass' | 'opentripmap';
}

export type PlaceCategory =
  | 'restaurant'
  | 'cafe'
  | 'attraction'
  | 'hotel'
  | 'shopping'
  | 'other';

export interface PlaceFilter {
  category: PlaceCategory | 'all';
  radius: number;
}

export const CATEGORY_LABELS: Record<PlaceCategory | 'all', string> = {
  all:        'Tất cả',
  restaurant: 'Nhà hàng',
  cafe:       'Café',
  attraction: 'Địa điểm',
  hotel:      'Khách sạn',
  shopping:   'Mua sắm',
  other:      'Khác',
};

export const CATEGORY_ICONS: Record<PlaceCategory | 'all', string> = {
  all:        '🗺️',
  restaurant: '🍜',
  cafe:       '☕',
  attraction: '🏛️',
  hotel:      '🏨',
  shopping:   '🛍️',
  other:      '📍',
};
