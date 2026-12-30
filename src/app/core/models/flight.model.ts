export interface FlightSegment {
  departure: { iataCode: string; at: string };
  arrival:   { iataCode: string; at: string };
  carrierCode: string;
  number: string;
  duration: string;
}

export interface FlightOffer {
  id: string;
  price: { total: string; currency: string; grandTotal: string };
  itineraries: Array<{ duration: string; segments: FlightSegment[] }>;
  validatingAirlineCodes: string[];
  numberOfBookableSeats: number;
}

export interface FlightSearchParams {
  origin: string;
  destination: string;
  departureDate: string;
  adults: number;
}

export const AIRLINE_NAMES: Record<string, string> = {
  MULTI: 'Nhiều hãng',
  VN: 'Vietnam Airlines',
  VJ: 'VietJet Air',
  QH: 'Bamboo Airways',
  BL: 'Pacific Airlines',
  '9G': 'Sun PhuQuoc Airways',
  BR: 'EVA Air',
  TG: 'Thai Airways',
  CX: 'Cathay Pacific',
  SQ: 'Singapore Airlines',
  MH: 'Malaysia Airlines',
  AK: 'AirAsia',
  FD: 'Thai AirAsia',
  Z8: 'Aviastar',
  PQ: 'SkyUp Airlines',
  PS: 'Ukraine Intl',
  W5: 'Mahan Air',
  HX: 'Hong Kong Airlines',
  KA: 'Cathay Dragon',
  OZ: 'Asiana Airlines',
  KE: 'Korean Air',
  NH: 'ANA',
  JL: 'Japan Airlines',
};

export const AIRLINE_COLORS: Record<string, string> = {
  MULTI: '#888',
  VN: '#003087',
  VJ: '#E31837',
  QH: '#00A650',
  BL: '#FF6600',
  '9G': '#F4A300',
  BR: '#6B3FA0',
  TG: '#6B0E1E',
  CX: '#006564',
  SQ: '#003380',
  MH: '#CC0001',
  AK: '#FF0000',
  KE: '#0054A0',
  NH: '#1A2B6B',
  JL: '#E60012',
};
