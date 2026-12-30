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
      map(res => this.parseElements(res?.elements ?? [])),
      catchError(() =>
        this.http.post<{ elements: OverpassElement[] }>(ENDPOINTS[1], body, { headers }).pipe(
          timeout(10000),
          map(res => this.parseElements(res?.elements ?? [])),
          catchError(() => of([] as Place[]))
        )
      )
    );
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
