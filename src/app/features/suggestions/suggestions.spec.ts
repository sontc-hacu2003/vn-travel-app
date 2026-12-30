import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterLink } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { By } from '@angular/platform-browser';
import { SuggestionsComponent } from './suggestions';
import { routes } from '../../app.routes';

describe('SuggestionsComponent', () => {
  let fixture: ComponentFixture<SuggestionsComponent>;
  let component: SuggestionsComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SuggestionsComponent, RouterTestingModule],
    }).compileComponents();

    fixture = TestBed.createComponent(SuggestionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have 5 featured provinces', () => {
    expect(component.featuredProvinces.length).toBe(5);
  });

  it('should have 4 regions including "all"', () => {
    expect(component.regions.length).toBe(4);
    expect(component.regions[0].id).toBe('all');
  });

  it('should default to "all" region', () => {
    expect(component.activeRegion).toBe('all');
  });

  it('should return all provinces when region is "all"', () => {
    component.activeRegion = 'all';
    expect(component.filteredProvinces().length).toBe(component.allProvinces.length);
  });

  it('should filter provinces by "north" region', () => {
    component.activeRegion = 'north';
    const result = component.filteredProvinces();
    expect(result.every(p => p.region === 'north')).toBeTrue();
    expect(result.length).toBeGreaterThan(0);
  });

  it('should filter provinces by "central" region', () => {
    component.activeRegion = 'central';
    const result = component.filteredProvinces();
    expect(result.every(p => p.region === 'central')).toBeTrue();
  });

  it('should filter provinces by "south" region', () => {
    component.activeRegion = 'south';
    const result = component.filteredProvinces();
    expect(result.every(p => p.region === 'south')).toBeTrue();
  });

  it('should render dark header section', () => {
    const header = fixture.debugElement.query(By.css('.header'));
    expect(header).toBeTruthy();
  });

  it('should render search bar', () => {
    const searchBar = fixture.debugElement.query(By.css('.search-bar'));
    expect(searchBar).toBeTruthy();
  });

  it('should render region filter chips', () => {
    const chips = fixture.debugElement.queryAll(By.css('.chip'));
    expect(chips.length).toBe(4);
  });

  it('should change active region on chip click', () => {
    const chips = fixture.debugElement.queryAll(By.css('.chip'));
    chips[1].nativeElement.click();
    fixture.detectChanges();
    expect(component.activeRegion).toBe('north');
  });

  it('should featured province slugs be URL-safe and match routes pattern', () => {
    // Mỗi featured province phải có slug hợp lệ → đủ để router navigate đúng
    component.featuredProvinces.forEach(p => {
      expect(p.slug).withContext(`Province "${p.name}" thiếu slug`).toBeTruthy();
      expect(p.slug).withContext(`Slug "${p.slug}" không phải format URL hợp lệ`).toMatch(/^[a-z0-9-]+$/);
    });
    // Route suggestions/:slug phải tồn tại (đủ để click có tác dụng)
    const slugRoute = routes.find(r => r.path === 'suggestions/:slug');
    expect(slugRoute).withContext('Route suggestions/:slug chưa khai báo').toBeTruthy();
  });

  it('should route "/suggestions/:slug" exist in app routes', () => {
    const slugRoute = routes.find(r => r.path === 'suggestions/:slug');
    expect(slugRoute).toBeTruthy('Route suggestions/:slug chưa được khai báo trong app.routes.ts');
  });

  it('should all provinces have required fields', () => {
    component.allProvinces.forEach(p => {
      expect(p.slug).toBeTruthy();
      expect(p.name).toBeTruthy();
      expect(p.emoji).toBeTruthy();
      expect(p.region).toMatch(/^(north|central|south)$/);
      expect(p.rating).toBeTruthy();
    });
  });

  it('should featured provinces have tag field', () => {
    component.featuredProvinces.forEach(p => {
      expect(p.tag).toBeTruthy();
      expect(p.tagline).toBeTruthy();
    });
  });
});
