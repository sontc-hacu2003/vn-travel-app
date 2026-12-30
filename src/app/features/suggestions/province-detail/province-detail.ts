import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Province } from '../../../core/models/province.model';
import { getProvince } from '../../../data/provinces';

@Component({
  selector: 'app-province-detail',
  standalone: true,
  imports: [RouterLink],
  template: `
    @if (province(); as p) {
      <div class="screen">

        <!-- Hero -->
        <div class="hero" [style.background]="p.gradient">
          <button class="back-btn" (click)="goBack()">‹</button>
          <div class="hero-emoji">{{ p.emoji }}</div>
          <div class="hero-content">
            <span class="hero-region">{{ regionLabel(p.region) }}</span>
            <h1>{{ p.name }}</h1>
            <p class="hero-tagline">{{ p.tagline }}</p>
          </div>
        </div>

        <div class="page-content">

          <!-- Description -->
          <p class="description">{{ p.description }}</p>

          <!-- Quick actions -->
          <div class="quick-actions">
            <a
              class="action-btn"
              [href]="exploreUrl(p)"
              routerLink="/explore"
              [queryParams]="{ lat: p.lat, lng: p.lng, name: p.name }"
            >
              <span>🗺️</span>
              <span>Khám phá trên bản đồ</span>
            </a>
          </div>

          <div class="divider"></div>

          <!-- Highlights -->
          <div class="section">
            <div class="section-header">
              <h3>🏛️ Điểm tham quan</h3>
            </div>
            <div class="tag-list">
              @for (item of p.highlights; track item) {
                <span class="tag">{{ item }}</span>
              }
            </div>
          </div>

          <div class="divider"></div>

          <!-- Cuisine -->
          <div class="section">
            <div class="section-header">
              <h3>🍜 Đặc sản ẩm thực</h3>
            </div>
            <div class="cuisine-list">
              @for (food of p.cuisine; track food) {
                <div class="cuisine-item">
                  <span class="food-icon">🍽️</span>
                  <span>{{ food }}</span>
                </div>
              }
            </div>
          </div>

          <div class="divider"></div>

          <!-- Best time -->
          <div class="section">
            <div class="section-header">
              <h3>🌤️ Thời điểm đẹp nhất</h3>
            </div>
            <div class="info-box">
              <span>📅</span>
              <p>{{ p.bestTime }}</p>
            </div>
          </div>

          <div class="divider"></div>

          <!-- Tips -->
          <div class="section">
            <div class="section-header">
              <h3>💡 Mẹo du lịch</h3>
            </div>
            <div class="tips-list">
              @for (tip of p.tips; track tip; let i = $index) {
                <div class="tip-item">
                  <span class="tip-num">{{ i + 1 }}</span>
                  <span>{{ tip }}</span>
                </div>
              }
            </div>
          </div>

        </div>
      </div>
    } @else {
      <div class="screen not-found">
        <button class="back-btn-plain" (click)="goBack()">‹ Quay lại</button>
        <span>😕</span>
        <h3>Không tìm thấy tỉnh thành này</h3>
      </div>
    }
  `,
  styles: [`
    .hero {
      position: relative;
      padding: 20px var(--spacing) 28px;
      padding-top: calc(20px + env(safe-area-inset-top));
      display: flex;
      flex-direction: column;
      min-height: 240px;
      justify-content: flex-end;
    }

    .back-btn {
      position: absolute;
      top: calc(16px + env(safe-area-inset-top));
      left: var(--spacing);
      background: rgba(0,0,0,0.3);
      border: none;
      color: #fff;
      font-size: 26px;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      line-height: 1;
      padding-bottom: 2px;
    }

    .hero-emoji {
      font-size: 56px;
      margin-bottom: 12px;
      filter: drop-shadow(0 4px 8px rgba(0,0,0,0.3));
    }

    .hero-region {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: rgba(255,255,255,0.7);
      display: block;
      margin-bottom: 4px;
    }

    h1 { color: #fff; font-size: 30px; margin-bottom: 6px; }

    .hero-tagline {
      color: rgba(255,255,255,0.85);
      font-size: 14px;
      font-weight: 400;
    }

    .description {
      font-size: 14px;
      color: var(--gray-700);
      line-height: 1.7;
      margin-bottom: 20px;
    }

    .quick-actions { margin-bottom: 4px; }

    .action-btn {
      display: flex;
      align-items: center;
      gap: 10px;
      background: var(--primary);
      color: #fff;
      text-decoration: none;
      border-radius: var(--radius-lg);
      padding: 14px 18px;
      font-size: 14px;
      font-weight: 700;
      box-shadow: 0 4px 12px rgba(232,97,26,0.3);
    }

    .section { margin-bottom: 4px; }

    .tag-list {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .tag {
      background: var(--primary-light);
      color: var(--primary);
      padding: 6px 14px;
      border-radius: var(--radius-full);
      font-size: 13px;
      font-weight: 600;
    }

    .cuisine-list { display: flex; flex-direction: column; gap: 2px; }

    .cuisine-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 0;
      border-bottom: 1px solid var(--gray-100);
      font-size: 14px;
      color: var(--gray-700);
      .food-icon { font-size: 18px; }
      &:last-child { border-bottom: none; }
    }

    .info-box {
      display: flex;
      align-items: center;
      gap: 12px;
      background: var(--gray-100);
      border-radius: var(--radius-md);
      padding: 14px;
      font-size: 14px;
      color: var(--gray-700);
      span { font-size: 22px; flex: 0 0 auto; }
      p { line-height: 1.5; }
    }

    .tips-list { display: flex; flex-direction: column; gap: 12px; }

    .tip-item {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      font-size: 14px;
      color: var(--gray-700);
    }

    .tip-num {
      flex: 0 0 24px;
      height: 24px;
      background: var(--primary);
      color: #fff;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 700;
    }

    .not-found {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 12px;
      padding: 60px 20px;
      text-align: center;
      span { font-size: 48px; }
      h3 { color: var(--gray-700); }
    }

    .back-btn-plain {
      position: absolute;
      top: 20px;
      left: var(--spacing);
      background: none;
      border: none;
      font-size: 16px;
      color: var(--primary);
      cursor: pointer;
      font-weight: 600;
      font-family: 'Be Vietnam Pro', sans-serif;
    }
  `]
})
export class ProvinceDetailComponent implements OnInit {
  province = signal<Province | null>(null);

  constructor(private route: ActivatedRoute, private router: Router) {}

  ngOnInit() {
    const slug = this.route.snapshot.paramMap.get('slug') ?? '';
    this.province.set(getProvince(slug) ?? null);
  }

  goBack() { this.router.navigate(['/']); }

  regionLabel(r: string) {
    return { north: 'Miền Bắc', central: 'Miền Trung', south: 'Miền Nam' }[r] ?? '';
  }

  exploreUrl(p: Province) {
    return `/explore?lat=${p.lat}&lng=${p.lng}`;
  }
}
