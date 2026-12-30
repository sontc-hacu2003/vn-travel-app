import { TestBed } from '@angular/core/testing';
import { PlannerComponent } from './planner';
import { TripService } from '../../core/services/trip.service';

describe('PlannerComponent', () => {
  let component: PlannerComponent;
  let tripService: TripService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [PlannerComponent],
    }).compileComponents();

    tripService = TestBed.inject(TripService);
    const fixture = TestBed.createComponent(PlannerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => localStorage.clear());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should start with no selected trip', () => {
    expect(component.selectedTrip()).toBeNull();
  });

  it('should open a trip and set activeDayIndex to 0', () => {
    const trip = tripService.create({
      name: 'Test', destination: 'HN',
      startDate: '2026-05-01', endDate: '2026-05-03', coverEmoji: '🏖️',
    });
    component.openTrip(trip);
    expect(component.selectedTrip()?.id).toBe(trip.id);
    expect(component.activeDayIndex()).toBe(0);
  });

  it('should compute activeDay correctly', () => {
    const trip = tripService.create({
      name: 'T', destination: 'D',
      startDate: '2026-06-01', endDate: '2026-06-02', coverEmoji: '🌆',
    });
    component.openTrip(trip);
    component.activeDayIndex.set(1);
    expect(component.activeDay()?.date).toBe('2026-06-02');
  });

  it('should return correct type icon', () => {
    expect(component.typeIcon('food')).toBe('🍜');
    expect(component.typeIcon('place')).toBe('🏛️');
    expect(component.typeIcon('hotel')).toBe('🏨');
  });

  it('should return correct type color for transport', () => {
    expect(component.typeColor('transport')).toBe('#4ECDC4');
  });

  it('should format short date correctly', () => {
    expect(component.formatShortDate('2026-12-25')).toBe('25/12');
    expect(component.formatShortDate('2026-01-05')).toBe('5/1');
  });
});
