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
  VN: 'Vietnam Airlines',
  VJ: 'VietJet Air',
  QH: 'Bamboo Airways',
  BL: 'Pacific Airlines',
  BR: 'EVA Air',
  TG: 'Thai Airways',
};

export const AIRLINE_COLORS: Record<string, string> = {
  VN: '#003087',
  VJ: '#E31837',
  QH: '#00A650',
  BL: '#FF6600',
};
