import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { FlightsComponent } from './flights';
import { VN_AIRPORTS } from '../../data/airports';

describe('FlightsComponent', () => {
  let fixture: ComponentFixture<FlightsComponent>;
  let component: FlightsComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FlightsComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(FlightsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should default origin to HAN', () => {
    expect(component.origin().iata).toBe('HAN');
  });

  it('should default destination to SGN', () => {
    expect(component.destination().iata).toBe('SGN');
  });

  it('should default adults to 1', () => {
    expect(component.adults()).toBe(1);
  });

  it('should swap origin and destination', () => {
    component.swapRoute();
    expect(component.origin().iata).toBe('SGN');
    expect(component.destination().iata).toBe('HAN');
  });

  it('should increment adults', () => {
    component.incAdults();
    expect(component.adults()).toBe(2);
  });

  it('should decrement adults', () => {
    component.incAdults();
    component.decAdults();
    expect(component.adults()).toBe(1);
  });

  it('adults cannot go below 1', () => {
    component.decAdults();
    expect(component.adults()).toBe(1);
  });

  it('adults cannot exceed 9', () => {
    for (let i = 0; i < 15; i++) component.incAdults();
    expect(component.adults()).toBe(9);
  });

  it('should format duration PT2H15M → "2h 15p"', () => {
    expect(component.formatDuration('PT2H15M')).toBe('2h 15p');
  });

  it('should format duration PT1H → "1h"', () => {
    expect(component.formatDuration('PT1H')).toBe('1h');
  });

  it('should format duration PT45M → "45p"', () => {
    expect(component.formatDuration('PT45M')).toBe('45p');
  });

  it('should format price in VND', () => {
    const result = component.formatPrice('1250000', 'VND');
    expect(result).toContain('đ');
    expect(result).toContain('1');
  });

  it('should format price USD to VND', () => {
    const result = component.formatPrice('50', 'USD');
    expect(result).toContain('đ');
    // 50 USD * 25000 = 1,250,000
    expect(result).toContain('1');
  });

  it('should format time from ISO datetime', () => {
    expect(component.formatTime('2025-07-01T06:00:00')).toBe('06:00');
    expect(component.formatTime('2025-07-01T18:30:00')).toBe('18:30');
  });

  it('should stopsLabel return "Bay thẳng" for 1 segment', () => {
    expect(component.stopsLabel([{}])).toBe('Bay thẳng');
  });

  it('should stopsLabel return "1 điểm dừng" for 2 segments', () => {
    expect(component.stopsLabel([{}, {}])).toBe('1 điểm dừng');
  });

  it('should show popular routes when not searched', () => {
    expect(component.hasSearched()).toBeFalse();
    fixture.detectChanges();
    const popularSection = fixture.debugElement.query(By.css('.popular-section'));
    expect(popularSection).toBeTruthy();
  });

  it('should have 4 popular routes', () => {
    expect(component.popularRoutes.length).toBe(4);
  });

  it('should show loading skeletons when loading', () => {
    component.loading.set(true);
    component.hasSearched.set(true);
    fixture.detectChanges();
    const skels = fixture.debugElement.queryAll(By.css('.skel-card'));
    expect(skels.length).toBe(3);
  });

  it('sortedResults sorts by price ascending', () => {
    component.results.set([
      { id: '1', price: { total: '2000000', currency: 'VND', grandTotal: '2000000' }, itineraries: [{ duration: 'PT2H', segments: [{ departure: { iataCode: 'HAN', at: '2025-07-01T10:00:00' }, arrival: { iataCode: 'SGN', at: '' }, carrierCode: 'VJ', number: '1', duration: 'PT2H' }] }], validatingAirlineCodes: ['VJ'], numberOfBookableSeats: 5 },
      { id: '2', price: { total: '1000000', currency: 'VND', grandTotal: '1000000' }, itineraries: [{ duration: 'PT2H', segments: [{ departure: { iataCode: 'HAN', at: '2025-07-01T08:00:00' }, arrival: { iataCode: 'SGN', at: '' }, carrierCode: 'VN', number: '2', duration: 'PT2H' }] }], validatingAirlineCodes: ['VN'], numberOfBookableSeats: 3 },
    ]);
    component.sortBy.set('price');
    expect(component.sortedResults()[0].price.total).toBe('1000000');
    expect(component.sortedResults()[1].price.total).toBe('2000000');
  });

  it('sortedResults sorts by time ascending', () => {
    component.results.set([
      { id: '1', price: { total: '1000000', currency: 'VND', grandTotal: '1000000' }, itineraries: [{ duration: 'PT2H', segments: [{ departure: { iataCode: 'HAN', at: '2025-07-01T10:00:00' }, arrival: { iataCode: 'SGN', at: '' }, carrierCode: 'VJ', number: '1', duration: 'PT2H' }] }], validatingAirlineCodes: ['VJ'], numberOfBookableSeats: 5 },
      { id: '2', price: { total: '2000000', currency: 'VND', grandTotal: '2000000' }, itineraries: [{ duration: 'PT2H', segments: [{ departure: { iataCode: 'HAN', at: '2025-07-01T06:00:00' }, arrival: { iataCode: 'SGN', at: '' }, carrierCode: 'VN', number: '2', duration: 'PT2H' }] }], validatingAirlineCodes: ['VN'], numberOfBookableSeats: 3 },
    ]);
    component.sortBy.set('time');
    expect(component.sortedResults()[0].id).toBe('2'); // 06:00 < 10:00
  });

  it('filteredAirports filters by city name', () => {
    component.pickerSearch.set('hà nội');
    const result = component.filteredAirports();
    expect(result.some(a => a.iata === 'HAN')).toBeTrue();
  });

  it('filteredAirports filters by IATA code', () => {
    component.pickerSearch.set('SGN');
    const result = component.filteredAirports();
    expect(result.some(a => a.iata === 'SGN')).toBeTrue();
    expect(result.length).toBe(1);
  });

  it('should swap same airport when selecting duplicate', () => {
    component.showPickerFor.set('origin');
    component.selectAirport(VN_AIRPORTS[1]); // SGN — same as destination
    // destination should become old origin (HAN)
    expect(component.origin().iata).toBe('SGN');
    expect(component.destination().iata).toBe('HAN');
  });
});
