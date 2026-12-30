import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, catchError, of, forkJoin } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface FlightResult {
  id: string;
  airline: string;
  priceVND: number;
  departureAt: string;   // "HH:MM" local time, or "" if unknown
  arrivalAt: string;     // "HH:MM" local time, or "" if unknown
  departDate: string;    // "YYYY-MM-DD"
  originCode: string;
  destCode: string;
  durationMinutes: number;
  stops: number;
  bookingLink: string;
  isApprox: boolean;     // true = giá tham khảo tháng, không phải ngày cụ thể
}

interface TpV3Ticket {
  origin: string; destination: string; price: number; airline: string;
  departure_at: string; duration_to: number; transfers: number; link: string;
}

interface TpMatrixEntry {
  depart_date: string; origin: string; destination: string;
  value: number; number_of_changes: number; duration: number;
  gate: string; actual: boolean;
}

const USD_TO_VND = 25500;

function localTime(isoWithOffset: string, addMinutes = 0): string {
  // "2027-01-13T05:00:00+07:00" → extract H:M, add minutes, return "HH:MM"
  const timePart = isoWithOffset.split('T')[1] ?? '';
  const [h, m] = timePart.split(':').map(Number);
  const total = h * 60 + m + addMinutes;
  const rh = Math.floor(total / 60) % 24;
  const rm = total % 60;
  return `${String(rh).padStart(2, '0')}:${String(rm).padStart(2, '0')}`;
}

const TP_BASE = environment.production
  ? 'https://api.travelpayouts.com'
  : '/tp-api';

@Injectable({ providedIn: 'root' })
export class TravelpayoutsService {
  private readonly token = environment.travelpayouts.token;

  constructor(private http: HttpClient) {}

  get isConfigured(): boolean { return !!this.token; }

  searchFlights(origin: string, dest: string, date: string): Observable<FlightResult[]> {
    const month = date.substring(0, 7);

    const v3$ = this.http
      .get<{ success: boolean; data: TpV3Ticket[] }>(
        `${TP_BASE}/aviasales/v3/prices_for_dates`,
        { params: new HttpParams()
            .set('origin', origin).set('destination', dest)
            .set('departure_at', date).set('one_way', 'true')
            .set('currency', 'usd').set('limit', '10')
            .set('sorting', 'price').set('token', this.token) }
      )
      .pipe(
        map(res => (res?.data ?? []).map(t => this.mapV3(t))),
        catchError(() => of([] as FlightResult[]))
      );

    const matrix$ = this.http
      .get<{ data: TpMatrixEntry[] }>(
        `${TP_BASE}/v2/prices/month-matrix`,
        { params: new HttpParams()
            .set('origin', origin).set('destination', dest)
            .set('month', month).set('currency', 'usd')
            .set('token', this.token) }
      )
      .pipe(
        map(res => (res?.data ?? [])
          .filter(e => e.actual && e.depart_date >= date)
          .sort((a, b) => a.value - b.value)
          .slice(0, 7)
          .map(e => this.mapMatrix(e, true))
        ),
        catchError(() => of([] as FlightResult[]))
      );

    return forkJoin([v3$, matrix$]).pipe(
      map(([v3, matrix]) => {
        const v3Dates = new Set(v3.map(f => f.departDate));
        const extra = matrix.filter(f => !v3Dates.has(f.departDate));
        return [...v3, ...extra]
          .sort((a, b) => a.priceVND - b.priceVND)
          .slice(0, 8);
      })
    );
  }

  travelokaUrl(origin: string, dest: string, date: string): string {
    // Traveloka fulltwosearch format: ?ap=SGN.BKK&dt=31-12-2026&ps=1.0.0&sc=ECONOMY
    // date input: YYYY-MM-DD → convert to D-M-YYYY
    const [y, m, d] = date.split('-');
    const dt = `${parseInt(d)}-${parseInt(m)}-${y}`;
    return `https://www.traveloka.com/vi-vn/flight/fulltwosearch?ap=${origin}.${dest}&dt=${dt}&ps=1.0.0&sc=ECONOMY`;
  }

  private mapV3(t: TpV3Ticket): FlightResult {
    return {
      id: `v3_${t.airline}_${t.departure_at}`,
      airline: t.airline,
      priceVND: Math.round(t.price * USD_TO_VND),
      departureAt: localTime(t.departure_at),
      arrivalAt: localTime(t.departure_at, t.duration_to),
      departDate: t.departure_at.split('T')[0],
      originCode: t.origin,
      destCode: t.destination,
      durationMinutes: t.duration_to,
      stops: t.transfers,
      bookingLink: this.travelokaUrl(t.origin, t.destination, t.departure_at.split('T')[0]),
      isApprox: false,
    };
  }

  private mapMatrix(e: TpMatrixEntry, isApprox = false): FlightResult {
    const d = e.depart_date.replace(/-/g, '').slice(2);
    return {
      id: `mx_${e.depart_date}_${e.value}`,
      airline: 'MULTI',
      priceVND: Math.round(e.value * USD_TO_VND),
      departureAt: '',
      arrivalAt: '',
      departDate: e.depart_date,
      originCode: e.origin,
      destCode: e.destination,
      durationMinutes: e.duration,
      stops: e.number_of_changes,
      bookingLink: this.travelokaUrl(e.origin, e.destination, e.depart_date),
      isApprox,
    };
  }
}
