import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { AmadeusService } from './amadeus.service';

describe('AmadeusService', () => {
  let service: AmadeusService;
  let httpMock: HttpTestingController;

  const mockParams = {
    origin: 'HAN',
    destination: 'SGN',
    departureDate: '2025-07-01',
    adults: 1,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AmadeusService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AmadeusService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should use mock data when clientId is empty', () => {
    // environment.amadeus.clientId is '' in test env
    service.searchFlights(mockParams).subscribe(offers => {
      expect(offers.length).toBeGreaterThan(0);
      // No HTTP requests should be made
    });
    httpMock.expectNone(() => true);
  });

  it('should return mock flights with VND prices', () => {
    service.searchFlights(mockParams).subscribe(offers => {
      offers.forEach(o => {
        const price = Number(o.price.total);
        expect(price).toBeGreaterThan(0);
        expect(o.price.currency).toBe('VND');
      });
    });
    httpMock.expectNone(() => true);
  });

  it('should return at least 4 mock flights', () => {
    service.searchFlights(mockParams).subscribe(offers => {
      expect(offers.length).toBeGreaterThanOrEqual(4);
    });
    httpMock.expectNone(() => true);
  });

  it('should mock flights have valid itineraries', () => {
    service.searchFlights(mockParams).subscribe(offers => {
      offers.forEach(o => {
        expect(o.itineraries.length).toBeGreaterThan(0);
        expect(o.itineraries[0].segments.length).toBeGreaterThan(0);
        const seg = o.itineraries[0].segments[0];
        expect(seg.departure.iataCode).toBe('HAN');
      });
    });
    httpMock.expectNone(() => true);
  });

  it('getMockFlights should include direct flights', () => {
    const flights = service.getMockFlights(mockParams);
    const direct = flights.filter(f => f.itineraries[0].segments.length === 1);
    expect(direct.length).toBeGreaterThan(0);
  });

  it('getMockFlights should include connecting flights', () => {
    const flights = service.getMockFlights(mockParams);
    const connecting = flights.filter(f => f.itineraries[0].segments.length > 1);
    expect(connecting.length).toBeGreaterThan(0);
  });

  it('getMockFlights should use different airlines', () => {
    const flights = service.getMockFlights(mockParams);
    const airlines = new Set(flights.map(f => f.validatingAirlineCodes[0]));
    expect(airlines.size).toBeGreaterThan(1);
  });

  it('should use mock data for any valid params', () => {
    const p2 = { origin: 'SGN', destination: 'PQC', departureDate: '2025-08-01', adults: 2 };
    service.searchFlights(p2).subscribe(offers => {
      expect(offers.length).toBeGreaterThan(0);
    });
    httpMock.expectNone(() => true);
  });
});
