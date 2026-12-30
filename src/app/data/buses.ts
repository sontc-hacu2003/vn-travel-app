export interface BusRoute {
  id: string;
  operator: string;
  operatorLogo: string;
  from: string;
  to: string;
  fromCode: string;
  toCode: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  price: number;
  busType: string;
  seats: number;
  amenities: string[];
  rating: number;
  bookingUrl: string;
}

export const BUS_PROVINCES = [
  'Hà Nội', 'TP. Hồ Chí Minh', 'Đà Nẵng', 'Đà Lạt', 'Nha Trang',
  'Phú Quốc', 'Cần Thơ', 'Sapa', 'Hạ Long', 'Mũi Né', 'Huế', 'Hội An',
];

export const BUS_ROUTES: BusRoute[] = [
  {
    id: 'b01', operator: 'Phương Trang', operatorLogo: '🚌',
    from: 'Hà Nội', to: 'TP. Hồ Chí Minh', fromCode: 'HAN', toCode: 'SGN',
    departureTime: '18:00', arrivalTime: '14:00', duration: '32h',
    price: 350000, busType: 'Giường nằm', seats: 12,
    amenities: ['wifi', 'ac', 'usb', 'meal'], rating: 4.5,
    bookingUrl: 'https://vexere.com/vi-VN/ve-xe-khach-tu-ha-noi-di-ho-chi-minh',
  },
  {
    id: 'b02', operator: 'Hoàng Long', operatorLogo: '🟡',
    from: 'Hà Nội', to: 'TP. Hồ Chí Minh', fromCode: 'HAN', toCode: 'SGN',
    departureTime: '19:00', arrivalTime: '15:30', duration: '32h 30p',
    price: 320000, busType: 'Giường nằm', seats: 4,
    amenities: ['ac', 'usb'], rating: 4.2,
    bookingUrl: 'https://vexere.com/vi-VN/ve-xe-khach-tu-ha-noi-di-ho-chi-minh',
  },
  {
    id: 'b03', operator: 'Futa Bus', operatorLogo: '🔵',
    from: 'Hà Nội', to: 'TP. Hồ Chí Minh', fromCode: 'HAN', toCode: 'SGN',
    departureTime: '17:30', arrivalTime: '13:00', duration: '31h 30p',
    price: 400000, busType: 'Limousine', seats: 20,
    amenities: ['wifi', 'ac', 'usb', 'meal'], rating: 4.7,
    bookingUrl: 'https://vexere.com/vi-VN/ve-xe-khach-tu-ha-noi-di-ho-chi-minh',
  },
  {
    id: 'b04', operator: 'Phương Trang', operatorLogo: '🚌',
    from: 'TP. Hồ Chí Minh', to: 'Hà Nội', fromCode: 'SGN', toCode: 'HAN',
    departureTime: '18:00', arrivalTime: '14:00', duration: '32h',
    price: 350000, busType: 'Giường nằm', seats: 8,
    amenities: ['wifi', 'ac', 'usb', 'meal'], rating: 4.5,
    bookingUrl: 'https://vexere.com/vi-VN/ve-xe-khach-tu-ho-chi-minh-di-ha-noi',
  },
  {
    id: 'b05', operator: 'Hoàng Long', operatorLogo: '🟡',
    from: 'Hà Nội', to: 'Đà Nẵng', fromCode: 'HAN', toCode: 'DAD',
    departureTime: '19:00', arrivalTime: '10:00', duration: '15h',
    price: 230000, busType: 'Giường nằm', seats: 16,
    amenities: ['ac', 'usb'], rating: 4.3,
    bookingUrl: 'https://vexere.com/vi-VN/ve-xe-khach-tu-ha-noi-di-da-nang',
  },
  {
    id: 'b06', operator: 'Futa Bus', operatorLogo: '🔵',
    from: 'Hà Nội', to: 'Đà Nẵng', fromCode: 'HAN', toCode: 'DAD',
    departureTime: '20:00', arrivalTime: '11:30', duration: '15h 30p',
    price: 270000, busType: 'Limousine', seats: 6,
    amenities: ['wifi', 'ac', 'usb'], rating: 4.6,
    bookingUrl: 'https://vexere.com/vi-VN/ve-xe-khach-tu-ha-noi-di-da-nang',
  },
  {
    id: 'b07', operator: 'Phương Trang', operatorLogo: '🚌',
    from: 'TP. Hồ Chí Minh', to: 'Đà Lạt', fromCode: 'SGN', toCode: 'DLI',
    departureTime: '07:00', arrivalTime: '12:30', duration: '5h 30p',
    price: 150000, busType: 'Ghế ngồi', seats: 25,
    amenities: ['ac'], rating: 4.1,
    bookingUrl: 'https://vexere.com/vi-VN/ve-xe-khach-tu-ho-chi-minh-di-da-lat',
  },
  {
    id: 'b08', operator: 'Thành Bưởi', operatorLogo: '🟢',
    from: 'TP. Hồ Chí Minh', to: 'Đà Lạt', fromCode: 'SGN', toCode: 'DLI',
    departureTime: '22:00', arrivalTime: '04:00', duration: '6h',
    price: 180000, busType: 'Giường nằm', seats: 3,
    amenities: ['ac', 'usb'], rating: 4.4,
    bookingUrl: 'https://vexere.com/vi-VN/ve-xe-khach-tu-ho-chi-minh-di-da-lat',
  },
  {
    id: 'b09', operator: 'Phương Trang', operatorLogo: '🚌',
    from: 'TP. Hồ Chí Minh', to: 'Nha Trang', fromCode: 'SGN', toCode: 'CXR',
    departureTime: '20:00', arrivalTime: '05:30', duration: '9h 30p',
    price: 200000, busType: 'Giường nằm', seats: 18,
    amenities: ['wifi', 'ac', 'usb'], rating: 4.3,
    bookingUrl: 'https://vexere.com/vi-VN/ve-xe-khach-tu-ho-chi-minh-di-nha-trang',
  },
  {
    id: 'b10', operator: 'Hoàng Long', operatorLogo: '🟡',
    from: 'TP. Hồ Chí Minh', to: 'Nha Trang', fromCode: 'SGN', toCode: 'CXR',
    departureTime: '21:00', arrivalTime: '06:30', duration: '9h 30p',
    price: 185000, busType: 'Giường nằm', seats: 10,
    amenities: ['ac'], rating: 4.0,
    bookingUrl: 'https://vexere.com/vi-VN/ve-xe-khach-tu-ho-chi-minh-di-nha-trang',
  },
  {
    id: 'b11', operator: 'Phương Trang', operatorLogo: '🚌',
    from: 'TP. Hồ Chí Minh', to: 'Cần Thơ', fromCode: 'SGN', toCode: 'VCA',
    departureTime: '07:00', arrivalTime: '10:30', duration: '3h 30p',
    price: 90000, busType: 'Ghế ngồi', seats: 30,
    amenities: ['ac'], rating: 4.2,
    bookingUrl: 'https://vexere.com/vi-VN/ve-xe-khach-tu-ho-chi-minh-di-can-tho',
  },
  {
    id: 'b12', operator: 'Kumho Samco', operatorLogo: '🔴',
    from: 'TP. Hồ Chí Minh', to: 'Cần Thơ', fromCode: 'SGN', toCode: 'VCA',
    departureTime: '09:00', arrivalTime: '12:30', duration: '3h 30p',
    price: 100000, busType: 'Ghế ngồi', seats: 15,
    amenities: ['ac', 'usb'], rating: 4.3,
    bookingUrl: 'https://vexere.com/vi-VN/ve-xe-khach-tu-ho-chi-minh-di-can-tho',
  },
  {
    id: 'b13', operator: 'Sapa Express', operatorLogo: '⛰️',
    from: 'Hà Nội', to: 'Sapa', fromCode: 'HAN', toCode: 'SAP',
    departureTime: '22:00', arrivalTime: '05:30', duration: '7h 30p',
    price: 250000, busType: 'Giường nằm', seats: 9,
    amenities: ['wifi', 'ac', 'usb'], rating: 4.6,
    bookingUrl: 'https://vexere.com/vi-VN/ve-xe-khach-tu-ha-noi-di-sapa',
  },
  {
    id: 'b14', operator: 'Hà Long Express', operatorLogo: '⛵',
    from: 'Hà Nội', to: 'Hạ Long', fromCode: 'HAN', toCode: 'HAL',
    departureTime: '07:30', arrivalTime: '11:00', duration: '3h 30p',
    price: 120000, busType: 'Ghế ngồi', seats: 22,
    amenities: ['ac'], rating: 4.1,
    bookingUrl: 'https://vexere.com/vi-VN/ve-xe-khach-tu-ha-noi-di-ha-long',
  },
  {
    id: 'b15', operator: 'Sinh Tourist', operatorLogo: '🌴',
    from: 'TP. Hồ Chí Minh', to: 'Mũi Né', fromCode: 'SGN', toCode: 'MUI',
    departureTime: '07:30', arrivalTime: '12:30', duration: '5h',
    price: 130000, busType: 'Ghế ngồi', seats: 20,
    amenities: ['ac', 'wifi'], rating: 4.2,
    bookingUrl: 'https://vexere.com/vi-VN/ve-xe-khach-tu-ho-chi-minh-di-mui-ne',
  },
  {
    id: 'b16', operator: 'Futa Bus', operatorLogo: '🔵',
    from: 'Hà Nội', to: 'Huế', fromCode: 'HAN', toCode: 'HUI',
    departureTime: '19:30', arrivalTime: '08:00', duration: '12h 30p',
    price: 280000, busType: 'Giường nằm', seats: 14,
    amenities: ['wifi', 'ac', 'usb', 'meal'], rating: 4.5,
    bookingUrl: 'https://vexere.com/vi-VN/ve-xe-khach-tu-ha-noi-di-hue',
  },
  {
    id: 'b17', operator: 'Phương Trang', operatorLogo: '🚌',
    from: 'Đà Nẵng', to: 'Hội An', fromCode: 'DAD', toCode: 'HOI',
    departureTime: '08:00', arrivalTime: '09:00', duration: '1h',
    price: 50000, busType: 'Ghế ngồi', seats: 35,
    amenities: ['ac'], rating: 4.0,
    bookingUrl: 'https://vexere.com/vi-VN/ve-xe-khach-tu-da-nang-di-hoi-an',
  },
];

export function searchBuses(from: string, to: string, _date?: string): BusRoute[] {
  const result = BUS_ROUTES.filter(r => r.from === from && r.to === to);
  return result.length > 0 ? result : [];
}
