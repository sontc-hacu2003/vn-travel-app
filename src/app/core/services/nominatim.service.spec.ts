import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { NominatimService } from './nominatim.service';
import { environment } from '../../../environments/environment';

describe('NominatimService', () => {
  let service: NominatimService;
  let httpMock: HttpTestingController;

  const mockSearchResult = [
    { lat: '21.0285', lon: '105.8542', display_name: 'Hà Nội, Việt Nam' },
    { lat: '21.0300', lon: '105.8600', display_name: 'Hoàn Kiếm, Hà Nội, Việt Nam' },
  ];

  const mockReverseResult = {
    display_name: 'Đinh Tiên Hoàng, Hoàn Kiếm, Hà Nội, Việt Nam',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [NominatimService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(NominatimService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should search and return GeoLocation array', () => {
    service.search('Hà Nội').subscribe(results => {
      expect(results.length).toBe(2);
      expect(results[0].lat).toBe(21.0285);
      expect(results[0].lng).toBe(105.8542);
      expect(results[0].displayName).toBe('Hà Nội, Việt Nam');
    });
    const req = httpMock.expectOne(r => r.url.includes('/search'));
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('countrycodes')).toBe('vn');
    req.flush(mockSearchResult);
  });

  it('should append Vietnam to search query', () => {
    service.search('Đà Lạt').subscribe();
    const req = httpMock.expectOne(r => r.url.includes('/search'));
    expect(req.request.params.get('q')).toContain('Vietnam');
    req.flush([]);
  });

  it('should return empty array on search error', () => {
    service.search('xyz').subscribe(results => {
      expect(results).toEqual([]);
    });
    const req = httpMock.expectOne(r => r.url.includes('/search'));
    req.flush('error', { status: 503, statusText: 'Service Unavailable' });
  });

  it('should reverse geocode lat/lng to address string', () => {
    service.reverse(21.0285, 105.8542).subscribe(addr => {
      expect(addr).toBe('Đinh Tiên Hoàng, Hoàn Kiếm, Hà Nội, Việt Nam');
    });
    const req = httpMock.expectOne(r => r.url.includes('/reverse'));
    expect(req.request.params.get('lat')).toBe('21.0285');
    req.flush(mockReverseResult);
  });

  it('should return empty string on reverse error', () => {
    service.reverse(0, 0).subscribe(addr => {
      expect(addr).toBe('');
    });
    const req = httpMock.expectOne(r => r.url.includes('/reverse'));
    req.flush('error', { status: 500, statusText: 'Error' });
  });
});
