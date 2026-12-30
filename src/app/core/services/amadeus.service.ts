import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, of, switchMap, catchError, map, delay } from 'rxjs';
import { FlightOffer, FlightSearchParams } from '../models/flight.model';
import { environment } from '../../../environments/environment';

interface TokenResponse {
  access_token: string;
  expires_in: number;
}

const MOCK_TIMES = ['06:00', '08:30', '10:00', '12:30', '15:00', '18:00'];
const MOCK_AIRLINES = ['VN', 'VJ', 'QH'];
const pad = (n: number) => String(n).padStart(2, '0');

@Injectable({ providedIn: 'root' })
export class AmadeusService {
  private readonly cfg = environment.amadeus;
  private cachedToken = '';
  private tokenExpiresAt = 0;

  constructor(private http: HttpClient) {}

  searchFlights(params: FlightSearchParams): Observable<FlightOffer[]> {
    if (!this.cfg.clientId) {
      // Delay 600ms để loading state hiển thị rõ ràng
      return of(this.getMockFlights(params)).pipe(delay(600));
    }
    return this.getToken().pipe(
      switchMap(token => this.callFlightOffers(token, params)),
      catchError(() => of(this.getMockFlights(params)).pipe(delay(300)))
    );
  }

  private getToken(): Observable<string> {
    if (this.cachedToken && Date.now() < this.tokenExpiresAt) {
      return of(this.cachedToken);
    }
    const body = new HttpParams()
      .set('grant_type', 'client_credentials')
      .set('client_id', this.cfg.clientId)
      .set('client_secret', this.cfg.clientSecret);
    return this.http.post<TokenResponse>(
      `${this.cfg.baseUrl}/v1/security/oauth2/token`,
      body.toString(),
      { headers: new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' }) }
    ).pipe(
      map(res => {
        this.cachedToken = res.access_token;
        this.tokenExpiresAt = Date.now() + (res.expires_in - 60) * 1000;
        return res.access_token;
      })
    );
  }

  private callFlightOffers(token: string, p: FlightSearchParams): Observable<FlightOffer[]> {
    const params = new HttpParams()
      .set('originLocationCode', p.origin)
      .set('destinationLocationCode', p.destination)
      .set('departureDate', p.departureDate)
      .set('adults', p.adults.toString())
      .set('currencyCode', 'VND')
      .set('max', '10');
    return this.http.get<{ data: FlightOffer[] }>(
      `${this.cfg.baseUrl}/v2/shopping/flight-offers`,
      { headers: { Authorization: `Bearer ${token}` }, params }
    ).pipe(map(res => res.data ?? []));
  }

  getMockFlights(params: FlightSearchParams): FlightOffer[] {
    const baseDate = params.departureDate || '2026-01-01';

    // Seed dựa trên route để mỗi tuyến có giá/giờ riêng
    const seed = (params.origin.charCodeAt(0) + params.destination.charCodeAt(1)) % 7;
    const basePrice = [690, 790, 890, 990, 1150, 1290, 1450][seed];
    const timeOffset = seed % 3; // dịch khung giờ

    const offers: FlightOffer[] = [];

    for (let i = 0; i < 6; i++) {
      const airline = MOCK_AIRLINES[(i + seed) % MOCK_AIRLINES.length];
      const timeIdx = (i + timeOffset) % MOCK_TIMES.length;
      const departHour = parseInt(MOCK_TIMES[timeIdx].split(':')[0]);
      const departMin  = parseInt(MOCK_TIMES[timeIdx].split(':')[1]);

      // Thời gian bay thay đổi theo route seed
      const durationH = 1 + (seed % 2);
      const durationM = [15, 30, 45, 0, 20, 10][i];
      const totalMin = departMin + durationM;
      const arriveH = departHour + durationH + Math.floor(totalMin / 60);
      const arriveM = totalMin % 60;
      const direct = i !== 2; // chuyến index 2 có 1 điểm dừng

      const seg1 = {
        departure: { iataCode: params.origin,                at: `${baseDate}T${pad(departHour)}:${pad(departMin)}:00` },
        arrival:   { iataCode: direct ? params.destination : 'SGN', at: `${baseDate}T${pad(arriveH)}:${pad(arriveM)}:00` },
        carrierCode: airline,
        number: `${100 + i * 11 + seed}`,
        duration: `PT${durationH}H${durationM}M`,
      };

      const segments: typeof seg1[] = [seg1];
      if (!direct) {
        segments.push({
          departure: { iataCode: 'SGN', at: `${baseDate}T${pad(arriveH + 1)}:30:00` },
          arrival:   { iataCode: params.destination, at: `${baseDate}T${pad(arriveH + 2)}:50:00` },
          carrierCode: airline,
          number: `${200 + i + seed}`,
          duration: 'PT1H20M',
        });
      }

      const totalDuration = direct ? `PT${durationH}H${durationM}M` : `PT${durationH + 2}H${durationM + 50}M`;
      const price = (basePrice + i * 150 + seed * 50) * 1000;

      offers.push({
        id: `mock_${params.origin}_${params.destination}_${i}`,
        price: { total: String(price), currency: 'VND', grandTotal: String(price) },
        itineraries: [{ duration: totalDuration, segments }],
        validatingAirlineCodes: [airline],
        numberOfBookableSeats: 3 + i * 2,
      });
    }
    return offers;
  }
}
