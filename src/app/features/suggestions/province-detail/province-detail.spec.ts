import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { By } from '@angular/platform-browser';
import { ProvinceDetailComponent } from './province-detail';
import { PROVINCES, getProvince } from '../../../data/provinces';

describe('ProvinceDetailComponent', () => {
  let fixture: ComponentFixture<ProvinceDetailComponent>;
  let component: ProvinceDetailComponent;

  const setupWithSlug = async (slug: string) => {
    await TestBed.configureTestingModule({
      imports: [ProvinceDetailComponent, RouterTestingModule],
      providers: [{
        provide: ActivatedRoute,
        useValue: { snapshot: { paramMap: convertToParamMap({ slug }) } },
      }],
    }).compileComponents();
    fixture = TestBed.createComponent(ProvinceDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  it('should create', async () => {
    await setupWithSlug('ha-noi');
    expect(component).toBeTruthy();
  });

  it('should load province by slug', async () => {
    await setupWithSlug('ha-noi');
    expect(component.province()?.name).toBe('Hà Nội');
  });

  it('should load correct province for hoi-an', async () => {
    await setupWithSlug('hoi-an');
    expect(component.province()?.name).toBe('Hội An');
    expect(component.province()?.region).toBe('central');
  });

  it('should set province to null for unknown slug', async () => {
    await setupWithSlug('unknown-province-xyz');
    expect(component.province()).toBeNull();
  });

  it('should render hero section with province name', async () => {
    await setupWithSlug('da-lat');
    const h1 = fixture.debugElement.query(By.css('h1'));
    expect(h1.nativeElement.textContent).toContain('Đà Lạt');
  });

  it('should render highlights list', async () => {
    await setupWithSlug('ha-noi');
    const tags = fixture.debugElement.queryAll(By.css('.tag'));
    expect(tags.length).toBe(component.province()!.highlights.length);
  });

  it('should render cuisine list', async () => {
    await setupWithSlug('ha-noi');
    const items = fixture.debugElement.queryAll(By.css('.cuisine-item'));
    expect(items.length).toBe(component.province()!.cuisine.length);
  });

  it('should render tips list', async () => {
    await setupWithSlug('phu-quoc');
    const tips = fixture.debugElement.queryAll(By.css('.tip-item'));
    expect(tips.length).toBe(component.province()!.tips.length);
  });

  it('should show not-found state for invalid slug', async () => {
    await setupWithSlug('invalid');
    const notFound = fixture.debugElement.query(By.css('.not-found'));
    expect(notFound).toBeTruthy();
  });

  it('should regionLabel return correct Vietnamese label', async () => {
    await setupWithSlug('ha-noi');
    expect(component.regionLabel('north')).toBe('Miền Bắc');
    expect(component.regionLabel('central')).toBe('Miền Trung');
    expect(component.regionLabel('south')).toBe('Miền Nam');
  });
});

// Kiểm tra data tĩnh provinces.ts
describe('Provinces data', () => {
  it('should have at least 10 provinces', () => {
    expect(PROVINCES.length).toBeGreaterThanOrEqual(10);
  });

  it('should all provinces have required fields', () => {
    PROVINCES.forEach(p => {
      expect(p.slug).withContext(`Province thiếu slug`).toBeTruthy();
      expect(p.name).withContext(`Province thiếu name`).toBeTruthy();
      expect(p.lat).withContext(`${p.name} thiếu lat`).toBeTruthy();
      expect(p.lng).withContext(`${p.name} thiếu lng`).toBeTruthy();
      expect(p.highlights.length).withContext(`${p.name} thiếu highlights`).toBeGreaterThan(0);
      expect(p.cuisine.length).withContext(`${p.name} thiếu cuisine`).toBeGreaterThan(0);
      expect(p.tips.length).withContext(`${p.name} thiếu tips`).toBeGreaterThan(0);
    });
  });

  it('should getProvince return correct province', () => {
    const p = getProvince('hoi-an');
    expect(p?.name).toBe('Hội An');
  });

  it('should getProvince return undefined for unknown slug', () => {
    expect(getProvince('not-exist')).toBeUndefined();
  });

  it('should all slugs be unique', () => {
    const slugs = PROVINCES.map(p => p.slug);
    const unique = new Set(slugs);
    expect(unique.size).toBe(slugs.length);
  });
});
