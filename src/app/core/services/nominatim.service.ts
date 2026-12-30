import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface GeoLocation {
  lat: number;
  lng: number;
  displayName: string;
}

@Injectable({ providedIn: 'root' })
export class NominatimService {
  private readonly baseUrl = environment.nominatim.baseUrl;

  constructor(private http: HttpClient) {}

  search(query: string): Observable<GeoLocation[]> {
    const params = new HttpParams()
      .set('q', `${query}, Vietnam`)
      .set('format', 'json')
      .set('limit', '5')
      .set('countrycodes', 'vn')
      .set('accept-language', 'vi');

    return this.http
      .get<any[]>(`${this.baseUrl}/search`, { params })
      .pipe(
        map(results =>
          results.map(r => ({
            lat:         parseFloat(r.lat),
            lng:         parseFloat(r.lon),
            displayName: r.display_name,
          }))
        ),
        catchError(() => of([]))
      );
  }

  reverse(lat: number, lng: number): Observable<string> {
    const params = new HttpParams()
      .set('lat', lat.toString())
      .set('lon', lng.toString())
      .set('format', 'json')
      .set('accept-language', 'vi');

    return this.http
      .get<any>(`${this.baseUrl}/reverse`, { params })
      .pipe(
        map(r => r.display_name ?? ''),
        catchError(() => of(''))
      );
  }
}
