import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { OverpassService } from './overpass.service';

const PRIMARY   = 'https://overpass-api.de/api/interpreter';
const SECONDARY = 'https://overpass.kumi.systems/api/interpreter';

const MOCK_RESPONSE = {
  elements: [
    {
      type: 'node', id: 1, lat: 21.028, lon: 105.854,
      tags: { name: 'Phở Hà Nội', amenity: 'restaurant', 'addr:street': 'Đinh Tiên Hoàng' }
    },
    {
      type: 'way', id: 2, center: { lat: 21.030, lon: 105.856 },
      tags: { name: 'Hồ Hoàn Kiếm', tourism: 'attraction' }
    },
    {
      type: 'node', id: 3, lat: 21.031, lon: 105.857,
      tags: { amenity: 'cafe' } // no name — should be filtered
    },
  ]
};

describe('OverpassService', () => {
  let service: OverpassService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [OverpassService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(OverpassService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should POST to primary endpoint', () => {
    service.searchPlaces(21.028, 105.854).subscribe();
    const req = httpMock.expectOne(PRIMARY);
    expect(req.request.method).toBe('POST');
    req.flush(MOCK_RESPONSE);
  });

  it('should parse node elements correctly', () => {
    service.searchPlaces(21.028, 105.854).subscribe(places => {
      const pho = places.find(p => p.name === 'Phở Hà Nội');
      expect(pho).toBeTruthy();
      expect(pho?.category).toBe('restaurant');
      expect(pho?.lat).toBe(21.028);
    });
    httpMock.expectOne(PRIMARY).flush(MOCK_RESPONSE);
  });

  it('should use center coords for way elements', () => {
    service.searchPlaces(21.028, 105.854).subscribe(places => {
      const way = places.find(p => p.name === 'Hồ Hoàn Kiếm');
      expect(way?.lat).toBe(21.030);
      expect(way?.lng).toBe(105.856);
    });
    httpMock.expectOne(PRIMARY).flush(MOCK_RESPONSE);
  });

  it('should filter out elements without name', () => {
    service.searchPlaces(21.028, 105.854).subscribe(places => {
      expect(places.every(p => p.name)).toBeTrue();
      expect(places.length).toBe(2); // 3 elements minus 1 without name
    });
    httpMock.expectOne(PRIMARY).flush(MOCK_RESPONSE);
  });

  it('should set source as "overpass"', () => {
    service.searchPlaces(21.028, 105.854).subscribe(places => {
      expect(places.every(p => p.source === 'overpass')).toBeTrue();
    });
    httpMock.expectOne(PRIMARY).flush(MOCK_RESPONSE);
  });

  it('should fallback to secondary endpoint when primary fails', () => {
    service.searchPlaces(21.028, 105.854).subscribe(places => {
      expect(places.length).toBe(2);
    });
    // Primary fails
    httpMock.expectOne(PRIMARY).flush('err', { status: 500, statusText: 'Error' });
    // Secondary succeeds
    httpMock.expectOne(SECONDARY).flush(MOCK_RESPONSE);
  });

  it('should return mock fallback when both endpoints fail', () => {
    service.searchPlaces(21.028, 105.854).subscribe(places => {
      expect(places.length).toBeGreaterThan(0);
    });
    httpMock.expectOne(PRIMARY).flush('err', { status: 503, statusText: 'Error' });
    httpMock.expectOne(SECONDARY).flush('err', { status: 503, statusText: 'Error' });
  });

  it('should return mock fallback when primary returns empty elements', () => {
    service.searchPlaces(21.028, 105.854).subscribe(places => {
      expect(places.length).toBeGreaterThan(0);
    });
    httpMock.expectOne(PRIMARY).flush({ elements: [] });
  });
});
