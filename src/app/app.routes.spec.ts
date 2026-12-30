import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideRouter } from '@angular/router';
import { provideLocationMocks } from '@angular/common/testing';
import { routes } from './app.routes';

// Kiểm tra tất cả routes đã khai báo — phòng lỗi "click không thấy gì"
describe('App Routes', () => {
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideLocationMocks()],
    });
    router = TestBed.inject(Router);
  });

  it('should have route for home "/"', () => {
    const route = router.config.find(r => r.path === '');
    expect(route).toBeTruthy();
  });

  it('should have route for "/suggestions/:slug"', () => {
    const route = router.config.find(r => r.path === 'suggestions/:slug');
    expect(route).toBeTruthy();
    expect(route?.loadComponent).toBeTruthy();
  });

  it('should have route for "/flights"', () => {
    expect(router.config.find(r => r.path === 'flights')).toBeTruthy();
  });

  it('should have route for "/buses"', () => {
    expect(router.config.find(r => r.path === 'buses')).toBeTruthy();
  });

  it('should have route for "/explore"', () => {
    expect(router.config.find(r => r.path === 'explore')).toBeTruthy();
  });

  it('should have route for "/planner"', () => {
    expect(router.config.find(r => r.path === 'planner')).toBeTruthy();
  });

  it('should have wildcard route as last entry', () => {
    const last = router.config[router.config.length - 1];
    expect(last.path).toBe('**');
  });

  it('all routes with loadComponent should be lazy loaded', () => {
    routes
      .filter(r => r.path !== '**')
      .forEach(r => {
        expect(r.loadComponent).withContext(`Route "/${r.path}" thiếu loadComponent`).toBeTruthy();
      });
  });
});
