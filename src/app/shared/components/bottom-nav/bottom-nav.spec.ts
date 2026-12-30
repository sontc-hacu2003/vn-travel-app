import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { By } from '@angular/platform-browser';
import { BottomNavComponent } from './bottom-nav';

describe('BottomNavComponent', () => {
  let fixture: ComponentFixture<BottomNavComponent>;
  let component: BottomNavComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BottomNavComponent, RouterTestingModule],
    }).compileComponents();

    fixture = TestBed.createComponent(BottomNavComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render 5 nav items', () => {
    const items = fixture.debugElement.queryAll(By.css('.nav-item'));
    expect(items.length).toBe(5);
  });

  it('should have correct nav paths', () => {
    const paths = component.navItems.map(i => i.path);
    expect(paths).toContain('/');
    expect(paths).toContain('/flights');
    expect(paths).toContain('/buses');
    expect(paths).toContain('/planner');
    expect(paths).toContain('/explore');
  });

  it('should have correct labels', () => {
    const labels = component.navItems.map(i => i.label);
    expect(labels).toContain('Trang chủ');
    expect(labels).toContain('Máy bay');
    expect(labels).toContain('Xe khách');
    expect(labels).toContain('Lịch trình');
    expect(labels).toContain('Địa điểm');
  });

  it('should render nav labels in template', () => {
    const labelEls = fixture.debugElement.queryAll(By.css('.nav-label'));
    const texts = labelEls.map(el => el.nativeElement.textContent.trim());
    expect(texts).toContain('Trang chủ');
    expect(texts).toContain('Máy bay');
  });
});
