import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { PlaceCardComponent } from './place-card';
import { Place } from '../../../core/models/place.model';

const mockPlace: Place = {
  id: 'osm_1',
  name: 'Phở Bắc',
  category: 'restaurant',
  lat: 21.028,
  lng: 105.854,
  address: '10 Đinh Tiên Hoàng, Hà Nội',
  rating: 8.5,
  source: 'overpass',
};

describe('PlaceCardComponent', () => {
  let fixture: ComponentFixture<PlaceCardComponent>;
  let component: PlaceCardComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlaceCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PlaceCardComponent);
    component = fixture.componentInstance;
    component.place = mockPlace;
    fixture.detectChanges();
  });

  it('should create', () => expect(component).toBeTruthy());

  it('should display place name', () => {
    const h4 = fixture.debugElement.query(By.css('h4'));
    expect(h4.nativeElement.textContent).toContain('Phở Bắc');
  });

  it('should display address when provided', () => {
    const addr = fixture.debugElement.query(By.css('.place-address'));
    expect(addr).toBeTruthy();
    expect(addr.nativeElement.textContent).toContain('Đinh Tiên Hoàng');
  });

  it('should not display address when not provided', () => {
    component.place = { ...mockPlace, address: undefined };
    fixture.detectChanges();
    const addr = fixture.debugElement.query(By.css('.place-address'));
    expect(addr).toBeNull();
  });

  it('should emit select event on click', () => {
    let emitted: Place | undefined;
    component.select.subscribe(p => (emitted = p));
    fixture.debugElement.query(By.css('.place-card')).nativeElement.click();
    expect(emitted).toEqual(mockPlace);
  });

  it('should show correct category icon for restaurant', () => {
    expect(component.categoryIcon).toBe('🍜');
  });

  it('should show correct category label', () => {
    expect(component.categoryLabel).toBe('Nhà hàng');
  });

  it('should return correct iconBg for restaurant', () => {
    expect(component.iconBg).toBe('#FFF3E0');
  });

  it('should return correct iconBg for cafe', () => {
    component.place = { ...mockPlace, category: 'cafe' };
    expect(component.iconBg).toBe('#E8F5E9');
  });
});
