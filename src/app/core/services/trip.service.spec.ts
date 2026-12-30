import { TestBed } from '@angular/core/testing';
import { TripService } from './trip.service';

describe('TripService', () => {
  let service: TripService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [TripService] });
    service = TestBed.inject(TripService);
  });

  afterEach(() => localStorage.clear());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should start with empty trips', () => {
    expect(service.getAll()().length).toBe(0);
  });

  it('should create a trip with correct fields', () => {
    const trip = service.create({
      name: 'Test Trip', destination: 'Đà Nẵng',
      startDate: '2026-01-01', endDate: '2026-01-03', coverEmoji: '🏖️',
    });
    expect(trip.name).toBe('Test Trip');
    expect(trip.destination).toBe('Đà Nẵng');
    expect(trip.coverEmoji).toBe('🏖️');
    expect(trip.id).toBeTruthy();
  });

  it('should generate correct number of days', () => {
    const trip = service.create({
      name: 'T', destination: 'D',
      startDate: '2026-01-01', endDate: '2026-01-03', coverEmoji: '🌆',
    });
    expect(trip.days.length).toBe(3);
    expect(trip.days[0].date).toBe('2026-01-01');
    expect(trip.days[2].date).toBe('2026-01-03');
  });

  it('should persist trips to localStorage', () => {
    service.create({
      name: 'Persist', destination: 'HN',
      startDate: '2026-02-01', endDate: '2026-02-02', coverEmoji: '🏔️',
    });
    const raw = JSON.parse(localStorage.getItem('vn_trips') ?? '[]');
    expect(raw.length).toBe(1);
    expect(raw[0].name).toBe('Persist');
  });

  it('should delete a trip', () => {
    const trip = service.create({
      name: 'Del', destination: 'D',
      startDate: '2026-01-01', endDate: '2026-01-01', coverEmoji: '🌊',
    });
    service.delete(trip.id);
    expect(service.getAll()().length).toBe(0);
  });

  it('should add an item to a specific day', () => {
    const trip = service.create({
      name: 'T', destination: 'D',
      startDate: '2026-03-01', endDate: '2026-03-02', coverEmoji: '🏯',
    });
    service.addItem(trip.id, '2026-03-01', { title: 'Phở', type: 'food' });
    const updated = service.getById(trip.id)!;
    expect(updated.days[0].items.length).toBe(1);
    expect(updated.days[0].items[0].title).toBe('Phở');
  });

  it('should remove an item from a day', () => {
    const trip = service.create({
      name: 'T', destination: 'D',
      startDate: '2026-03-01', endDate: '2026-03-01', coverEmoji: '⛵',
    });
    service.addItem(trip.id, '2026-03-01', { title: 'Bún bò', type: 'food' });
    const after = service.getById(trip.id)!;
    const itemId = after.days[0].items[0].id;
    service.removeItem(trip.id, '2026-03-01', itemId);
    expect(service.getById(trip.id)!.days[0].items.length).toBe(0);
  });

  it('should getById return undefined for unknown id', () => {
    expect(service.getById('nonexistent')).toBeUndefined();
  });
});
