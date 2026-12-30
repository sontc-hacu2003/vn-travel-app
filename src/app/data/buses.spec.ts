import { BUS_ROUTES, BUS_PROVINCES, searchBuses, BusRoute } from './buses';

describe('buses data', () => {
  it('should have at least 10 bus routes', () => {
    expect(BUS_ROUTES.length).toBeGreaterThanOrEqual(10);
  });

  it('should have required fields on every route', () => {
    BUS_ROUTES.forEach(r => {
      expect(r.id).withContext(`${r.id} missing id`).toBeTruthy();
      expect(r.operator).withContext(`${r.id} missing operator`).toBeTruthy();
      expect(r.from).withContext(`${r.id} missing from`).toBeTruthy();
      expect(r.to).withContext(`${r.id} missing to`).toBeTruthy();
      expect(r.price).withContext(`${r.id} price must be > 0`).toBeGreaterThan(0);
      expect(r.rating).withContext(`${r.id} rating out of range`).toBeGreaterThanOrEqual(1);
      expect(r.rating).withContext(`${r.id} rating out of range`).toBeLessThanOrEqual(5);
    });
  });

  it('should have unique ids', () => {
    const ids = BUS_ROUTES.map(r => r.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });

  it('should include all major province pairs', () => {
    const hanSgn = BUS_ROUTES.filter(r => r.from === 'Hà Nội' && r.to === 'TP. Hồ Chí Minh');
    expect(hanSgn.length).toBeGreaterThan(0);

    const sgdDL = BUS_ROUTES.filter(r => r.from === 'TP. Hồ Chí Minh' && r.to === 'Đà Lạt');
    expect(sgdDL.length).toBeGreaterThan(0);
  });

  it('BUS_PROVINCES should include popular cities', () => {
    expect(BUS_PROVINCES).toContain('Hà Nội');
    expect(BUS_PROVINCES).toContain('TP. Hồ Chí Minh');
    expect(BUS_PROVINCES).toContain('Đà Nẵng');
    expect(BUS_PROVINCES).toContain('Đà Lạt');
  });

  it('searchBuses should return routes matching from/to', () => {
    const results = searchBuses('Hà Nội', 'TP. Hồ Chí Minh');
    expect(results.length).toBeGreaterThan(0);
    results.forEach(r => {
      expect(r.from).toBe('Hà Nội');
      expect(r.to).toBe('TP. Hồ Chí Minh');
    });
  });

  it('searchBuses should return empty array for unknown route', () => {
    const results = searchBuses('Hà Nội', 'Phú Quốc');
    expect(results).toEqual([]);
  });
});
