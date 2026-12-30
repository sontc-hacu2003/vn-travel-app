export interface Airport {
  iata: string;
  name: string;
  city: string;
  emoji: string;
}

export const VN_AIRPORTS: Airport[] = [
  { iata: 'HAN', name: 'Nội Bài',      city: 'Hà Nội',           emoji: '🏛️' },
  { iata: 'SGN', name: 'Tân Sơn Nhất', city: 'TP. Hồ Chí Minh', emoji: '🌆' },
  { iata: 'DAD', name: 'Đà Nẵng',      city: 'Đà Nẵng',          emoji: '🌉' },
  { iata: 'CXR', name: 'Cam Ranh',     city: 'Nha Trang',        emoji: '🏖️' },
  { iata: 'PQC', name: 'Phú Quốc',     city: 'Phú Quốc',         emoji: '🏝️' },
  { iata: 'DLI', name: 'Liên Khương',  city: 'Đà Lạt',           emoji: '🌸' },
  { iata: 'HUI', name: 'Phú Bài',      city: 'Huế',              emoji: '🏯' },
  { iata: 'VCA', name: 'Cần Thơ',      city: 'Cần Thơ',          emoji: '🌊' },
  { iata: 'VDH', name: 'Đồng Hới',     city: 'Quảng Bình',       emoji: '🏔️' },
  { iata: 'VII', name: 'Vinh',         city: 'Nghệ An',           emoji: '🌿' },
];

export function getAirport(iata: string): Airport | undefined {
  return VN_AIRPORTS.find(a => a.iata === iata);
}
