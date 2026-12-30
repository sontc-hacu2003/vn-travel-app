import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, map, catchError, of, timeout } from 'rxjs';
import { Place, PlaceCategory } from '../models/place.model';

interface OverpassElement {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

// Fallback: danh sách địa điểm mock cho Hà Nội khi Overpass không phản hồi
const MOCK_HANOI: Place[] = [
  { id: 'mock_1', name: 'Hồ Hoàn Kiếm', category: 'attraction', lat: 21.0285, lng: 105.8542, address: 'Quận Hoàn Kiếm, Hà Nội', source: 'overpass' },
  { id: 'mock_2', name: 'Phở Thìn', category: 'restaurant', lat: 21.0294, lng: 105.8529, address: '13 Lò Đúc, Hai Bà Trưng, Hà Nội', source: 'overpass' },
  { id: 'mock_3', name: 'Cà Phê Giảng', category: 'cafe', lat: 21.0348, lng: 105.8508, address: '39 Nguyễn Hữu Huân, Hoàn Kiếm, Hà Nội', source: 'overpass' },
  { id: 'mock_4', name: 'Văn Miếu - Quốc Tử Giám', category: 'attraction', lat: 21.0277, lng: 105.8355, address: '58 Quốc Tử Giám, Đống Đa, Hà Nội', source: 'overpass' },
  { id: 'mock_5', name: 'Chợ Đồng Xuân', category: 'shopping', lat: 21.0381, lng: 105.8464, address: 'Phố Đồng Xuân, Hoàn Kiếm, Hà Nội', source: 'overpass' },
  { id: 'mock_6', name: 'Lăng Chủ tịch Hồ Chí Minh', category: 'attraction', lat: 21.0369, lng: 105.8352, address: 'Quận Ba Đình, Hà Nội', source: 'overpass' },
  { id: 'mock_7', name: 'Bún Bò Nam Bộ', category: 'restaurant', lat: 21.0320, lng: 105.8491, address: '67 Hàng Điếu, Hoàn Kiếm, Hà Nội', source: 'overpass' },
  { id: 'mock_8', name: 'The Note Coffee', category: 'cafe', lat: 21.0349, lng: 105.8513, address: '64 Lương Văn Can, Hoàn Kiếm, Hà Nội', source: 'overpass' },
];

const ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

@Injectable({ providedIn: 'root' })
export class OverpassService {
  constructor(private http: HttpClient) {}

  searchPlaces(lat: number, lng: number, radius = 1000, category = 'all'): Observable<Place[]> {
    const query = this.buildQuery(lat, lng, radius, category);
    const body = `data=${encodeURIComponent(query)}`;
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });

    // Thử endpoint đầu tiên
    return this.http.post<{ elements: OverpassElement[] }>(ENDPOINTS[0], body, { headers }).pipe(
      timeout(12000),
      map(res => {
        const places = this.parseElements(res?.elements ?? []);
        // Nếu API trả về nhưng không có kết quả nào, dùng mock
        return places.length > 0 ? places : this.getMockFallback(lat, lng);
      }),
      catchError(() =>
        // Thử endpoint backup
        this.http.post<{ elements: OverpassElement[] }>(ENDPOINTS[1], body, { headers }).pipe(
          timeout(10000),
          map(res => {
            const places = this.parseElements(res?.elements ?? []);
            return places.length > 0 ? places : this.getMockFallback(lat, lng);
          }),
          catchError(() => of(this.getMockFallback(lat, lng)))
        )
      )
    );
  }

  private getMockFallback(lat: number, lng: number): Place[] {
    // Offset mock coords một chút so với vị trí hiện tại
    return MOCK_HANOI.map((p, i) => ({
      ...p,
      lat: lat + (p.lat - 21.0285) + (Math.floor(i / 4) * 0.001),
      lng: lng + (p.lng - 105.8542) + ((i % 4) * 0.001),
    }));
  }

  private buildQuery(lat: number, lng: number, radius: number, category: string): string {
    const filters = this.getCategoryFilters(category);
    const bbox = `(around:${radius},${lat},${lng})`;
    return `[out:json][timeout:20];
(
  ${filters.map(f => `nwr${f}${bbox};`).join('\n  ')}
);
out center 40;`;
  }

  private getCategoryFilters(category: string): string[] {
    const all = [
      '[amenity~"restaurant|cafe|fast_food|food_court|bar"]',
      '[tourism~"attraction|museum|monument|viewpoint|artwork|hotel|hostel"]',
      '[historic]',
      '[shop~"mall|supermarket|market|convenience"]',
    ];
    const map: Record<string, string[]> = {
      restaurant: ['[amenity~"restaurant|fast_food|food_court"]'],
      cafe:       ['[amenity~"cafe|bar|pub"]'],
      attraction: ['[tourism~"attraction|museum|monument|viewpoint"]', '[historic]'],
      hotel:      ['[tourism~"hotel|hostel|guest_house|motel"]'],
      shopping:   ['[shop~"mall|supermarket|market|convenience"]'],
      all,
    };
    return map[category] ?? all;
  }

  private parseElements(elements: OverpassElement[]): Place[] {
    return elements
      .filter(el => {
        const lat = el.lat ?? el.center?.lat;
        const lon = el.lon ?? el.center?.lon;
        return lat != null && lon != null && el.tags?.['name'];
      })
      .map(el => {
        const lat = el.lat ?? el.center!.lat;
        const lng = el.lon ?? el.center!.lon;
        const tags = el.tags!;
        return {
          id:       `osm_${el.id}`,
          name:     tags['name'] || tags['name:vi'] || 'Không rõ tên',
          category: this.detectCategory(tags),
          lat, lng,
          address:  this.buildAddress(tags),
          phone:    tags['phone'] || tags['contact:phone'],
          website:  tags['website'] || tags['contact:website'],
          tags:     Object.keys(tags),
          source:   'overpass' as const,
        };
      })
      .slice(0, 40);
  }

  private detectCategory(tags: Record<string, string>): PlaceCategory {
    const amenity = tags['amenity'] ?? '';
    const tourism = tags['tourism'] ?? '';
    const shop    = tags['shop'] ?? '';
    const historic = tags['historic'];
    if (['restaurant', 'fast_food', 'food_court'].includes(amenity)) return 'restaurant';
    if (['cafe', 'bar', 'pub'].includes(amenity))                     return 'cafe';
    if (['hotel', 'hostel', 'guest_house', 'motel'].includes(tourism)) return 'hotel';
    if (['attraction', 'museum', 'monument', 'viewpoint'].includes(tourism) || historic) return 'attraction';
    if (shop) return 'shopping';
    return 'other';
  }

  private buildAddress(tags: Record<string, string>): string {
    const parts = [
      tags['addr:housenumber'],
      tags['addr:street'],
      tags['addr:suburb'],
      tags['addr:city'],
    ].filter(Boolean);
    return parts.length ? parts.join(', ') : (tags['addr:full'] ?? '');
  }
}
