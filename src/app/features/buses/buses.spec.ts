import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { BusesComponent } from './buses';

describe('BusesComponent', () => {
  let component: BusesComponent;
  let fixture: ComponentFixture<BusesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BusesComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(BusesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should start with default cities', () => {
    expect(component.fromCity()).toBe('Hà Nội');
    expect(component.toCity()).toBe('TP. Hồ Chí Minh');
  });

  it('should swap cities', () => {
    component.swapRoute();
    expect(component.fromCity()).toBe('TP. Hồ Chí Minh');
    expect(component.toCity()).toBe('Hà Nội');
  });

  it('should show results after search', fakeAsync(() => {
    component.search();
    expect(component.loading()).toBeTrue();
    tick(400);
    expect(component.loading()).toBeFalse();
    expect(component.hasSearched()).toBeTrue();
    expect(component.results().length).toBeGreaterThan(0);
  }));

  it('should clear old results when starting new search', fakeAsync(() => {
    component.search();
    tick(400);
    expect(component.results().length).toBeGreaterThan(0);

    component.swapRoute();
    component.search();
    expect(component.results().length).toBe(0); // cleared immediately
    tick(400);
    // may be empty (no route for HCM→HN) but that's fine
  }));

  it('should return empty results for unknown route', fakeAsync(() => {
    component.fromCity.set('Hà Nội');
    component.toCity.set('Phú Quốc');
    component.search();
    tick(400);
    expect(component.results()).toEqual([]);
  }));

  it('should toggle from picker', () => {
    component.togglePicker('from');
    expect(component.showFromPicker()).toBeTrue();
    expect(component.showToPicker()).toBeFalse();
    component.togglePicker('from');
    expect(component.showFromPicker()).toBeFalse();
  });

  it('should select from city and close picker', () => {
    component.showFromPicker.set(true);
    component.selectFrom('Đà Nẵng');
    expect(component.fromCity()).toBe('Đà Nẵng');
    expect(component.showFromPicker()).toBeFalse();
  });

  it('should format price correctly', () => {
    expect(component.formatPrice(150000)).toContain('150');
    expect(component.formatPrice(150000)).toContain('đ');
  });

  it('should sort results by price (lowest first)', fakeAsync(() => {
    component.search();
    tick(400);
    component.sortBy.set('price');
    const prices = component.sortedResults().map(r => r.price);
    for (let i = 0; i < prices.length - 1; i++) {
      expect(prices[i]).toBeLessThanOrEqual(prices[i + 1]);
    }
  }));

  it('quickSearch should set cities and trigger search', fakeAsync(() => {
    component.quickSearch('TP. Hồ Chí Minh', 'Đà Lạt');
    expect(component.fromCity()).toBe('TP. Hồ Chí Minh');
    expect(component.toCity()).toBe('Đà Lạt');
    tick(400);
    expect(component.results().length).toBeGreaterThan(0);
  }));
});
