import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-suggestions',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="screen">

      <!-- Red Airbnb-style header -->
      <div class="header">
        <div class="header-top">
          <div>
            <p class="greeting">Xin chào, Traveller 👋</p>
            <h1>Khám phá<br><span class="highlight">Việt Nam</span></h1>
          </div>
          <div class="avatar">🧳</div>
        </div>

        <div class="search-bar" style="margin-top: 16px">
          <span class="search-icon">🔍</span>
          <input type="text" placeholder="Tìm điểm đến, địa danh..." />
          <button class="filter-btn">⚙️</button>
        </div>
      </div>

      <div class="page-content">

        <!-- Featured -->
        <div class="section-header">
          <h3>Điểm đến nổi bật</h3>
          <a href="#">Tất cả</a>
        </div>

        <div class="scroll-row" style="margin-bottom: 24px">
          @for (p of featuredProvinces; track p.slug) {
            <a [routerLink]="['/suggestions', p.slug]" class="featured-card">
              <div class="featured-img" [style.background]="p.gradient">
                <span class="featured-emoji">{{ p.emoji }}</span>
                <div class="featured-overlay"></div>
                <button class="heart-btn">♡</button>
                <div class="featured-info">
                  <span class="badge badge-dark">{{ p.tag }}</span>
                  <h4>{{ p.name }}</h4>
                  <p>{{ p.tagline }}</p>
                </div>
              </div>
            </a>
          }
        </div>

        <!-- Region filter -->
        <div class="section-header">
          <h3>Theo vùng miền</h3>
        </div>

        <div class="scroll-row" style="margin-bottom: 16px">
          @for (r of regions; track r.id) {
            <button
              class="chip"
              [class.active]="activeRegion === r.id"
              (click)="activeRegion = r.id"
            >{{ r.label }}</button>
          }
        </div>

        <!-- Province grid -->
        <div class="province-grid">
          @for (p of filteredProvinces(); track p.slug) {
            <a [routerLink]="['/suggestions', p.slug]" class="province-card">
              <div class="province-img" [style.background]="p.gradient">
                <span>{{ p.emoji }}</span>
              </div>
              <div class="province-info">
                <h4>{{ p.name }}</h4>
                <p>{{ p.highlight }}</p>
                <div class="province-meta">
                  <span class="rating">{{ p.rating }}</span>
                  <span class="province-dist">{{ p.distance }}</span>
                </div>
              </div>
            </a>
          }
        </div>

      </div>
    </div>
  `,
  styles: [`
    .header {
      background: linear-gradient(160deg, #FF385C 0%, #E0314F 100%);
      padding: 20px var(--spacing) 20px;
      padding-top: calc(20px + env(safe-area-inset-top));
      flex-shrink: 0;
    }

    .header-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
    }

    .greeting {
      font-size: 13px;
      color: rgba(255,255,255,0.8);
      margin-bottom: 4px;
      font-weight: 500;
    }

    h1 {
      color: #fff;
      font-size: 24px;
      line-height: 1.25;
    }

    .highlight { color: rgba(255,255,255,0.9); font-style: italic; }

    .avatar {
      width: 44px;
      height: 44px;
      background: rgba(255,255,255,0.2);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 22px;
      border: 2px solid rgba(255,255,255,0.4);
    }

    // Featured cards
    .featured-card {
      flex: 0 0 220px;
      text-decoration: none;
      color: inherit;
      border-radius: var(--radius-lg);
      overflow: hidden;
      box-shadow: var(--shadow-md);
    }

    .featured-img {
      height: 160px;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .featured-emoji {
      font-size: 48px;
      position: absolute;
      top: 16px;
      right: 16px;
      opacity: 0.7;
    }

    .featured-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(to top, rgba(0,0,0,0.75) 0%, transparent 60%);
    }

    .heart-btn {
      position: absolute;
      top: 10px;
      left: 10px;
      background: rgba(255,255,255,0.9);
      border: none;
      border-radius: 50%;
      width: 32px;
      height: 32px;
      font-size: 15px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 2;
      color: var(--gray-700);
    }

    .featured-info {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      padding: 12px 14px;
      color: #fff;
      z-index: 2;

      .badge { margin-bottom: 6px; font-size: 10px; }
      h4 { font-size: 16px; font-weight: 700; margin-bottom: 2px; }
      p  { font-size: 11px; opacity: 0.85; }
    }

    // Province grid
    .province-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }

    .province-card {
      text-decoration: none;
      color: inherit;
      border-radius: var(--radius-lg);
      overflow: hidden;
      background: var(--bg);
      box-shadow: var(--shadow-sm);
      border: 1px solid var(--gray-200);
      transition: transform 0.2s;

      &:active { transform: scale(0.97); }
    }

    .province-img {
      height: 90px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 32px;
    }

    .province-info {
      padding: 10px 10px 12px;

      h4 { font-size: 13px; font-weight: 700; margin-bottom: 2px; }
      p  {
        font-size: 11px; color: var(--gray-600); margin-bottom: 6px;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      }
    }

    .province-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .province-dist {
      font-size: 10px;
      color: var(--gray-400);
      font-weight: 500;
    }
  `]
})
export class SuggestionsComponent {
  activeRegion = 'all';

  regions = [
    { id: 'all',     label: 'Tất cả' },
    { id: 'north',   label: '🌿 Miền Bắc' },
    { id: 'central', label: '☀️ Miền Trung' },
    { id: 'south',   label: '🌴 Miền Nam' },
  ];

  featuredProvinces = [
    { slug: 'ha-long',   name: 'Vịnh Hạ Long',  tagline: 'Di sản thiên nhiên thế giới', tag: 'Trending', emoji: '⛵', gradient: 'linear-gradient(135deg,#1a6b8a,#0d4f69)', region: 'north' },
    { slug: 'hoi-an',    name: 'Hội An',          tagline: 'Phố cổ huyền bí ánh đèn',    tag: 'Phổ biến', emoji: '🏮', gradient: 'linear-gradient(135deg,#c8622a,#8b3a1a)', region: 'central' },
    { slug: 'phu-quoc',  name: 'Phú Quốc',        tagline: 'Đảo ngọc biển xanh cát trắng',tag: 'Hot',     emoji: '🏝️', gradient: 'linear-gradient(135deg,#1a7a5e,#0d5940)', region: 'south' },
    { slug: 'sapa',      name: 'Sa Pa',            tagline: 'Mây mù núi rừng Tây Bắc',   tag: 'Mới',      emoji: '⛰️', gradient: 'linear-gradient(135deg,#4a6741,#2d4228)', region: 'north' },
    { slug: 'da-lat',    name: 'Đà Lạt',           tagline: 'Thành phố ngàn hoa sương mù',tag: 'Lãng mạn',emoji: '🌸', gradient: 'linear-gradient(135deg,#7b4fa0,#4a2d6b)', region: 'south' },
  ];

  allProvinces = [
    { slug: 'ha-noi',      name: 'Hà Nội',       highlight: 'Hồ Hoàn Kiếm, Phố cổ',    emoji: '🏯', rating: '4.8', distance: '~0 km',    gradient: 'linear-gradient(135deg,#2c3e6b,#1a2540)', region: 'north' },
    { slug: 'ha-long',     name: 'Hạ Long',       highlight: 'Vịnh Hạ Long, hang động',  emoji: '⛵', rating: '4.9', distance: '~160 km',  gradient: 'linear-gradient(135deg,#1a6b8a,#0d4f69)', region: 'north' },
    { slug: 'sapa',        name: 'Sa Pa',          highlight: 'Ruộng bậc thang, trekking',emoji: '⛰️', rating: '4.7', distance: '~380 km',  gradient: 'linear-gradient(135deg,#4a6741,#2d4228)', region: 'north' },
    { slug: 'ninh-binh',   name: 'Ninh Bình',     highlight: 'Tràng An, Tam Cốc',        emoji: '🛶', rating: '4.6', distance: '~95 km',   gradient: 'linear-gradient(135deg,#5a7a3a,#3d5228)', region: 'north' },
    { slug: 'da-nang',     name: 'Đà Nẵng',       highlight: 'Biển Mỹ Khê, Bà Nà Hills', emoji: '🌉', rating: '4.8', distance: '~800 km',  gradient: 'linear-gradient(135deg,#c8622a,#7a3a18)', region: 'central' },
    { slug: 'hoi-an',      name: 'Hội An',         highlight: 'Phố cổ, đèn lồng, biển',  emoji: '🏮', rating: '4.9', distance: '~860 km',  gradient: 'linear-gradient(135deg,#c8622a,#8b3a1a)', region: 'central' },
    { slug: 'hue',         name: 'Huế',            highlight: 'Đại Nội, lăng tẩm vua',   emoji: '👑', rating: '4.7', distance: '~690 km',  gradient: 'linear-gradient(135deg,#8b4a2a,#5a2d18)', region: 'central' },
    { slug: 'nha-trang',   name: 'Nha Trang',      highlight: 'Biển xanh, lặn san hô',   emoji: '🌊', rating: '4.6', distance: '~1300 km', gradient: 'linear-gradient(135deg,#1a6b6b,#0d4040)', region: 'central' },
    { slug: 'ho-chi-minh', name: 'TP. HCM',        highlight: 'Trung tâm thương mại sầm uất',emoji: '🌆', rating: '4.7', distance: '~1760 km', gradient: 'linear-gradient(135deg,#8b2a2a,#5a1818)', region: 'south' },
    { slug: 'da-lat',      name: 'Đà Lạt',         highlight: 'Hoa, thác, sương mù',     emoji: '🌸', rating: '4.8', distance: '~1500 km', gradient: 'linear-gradient(135deg,#7b4fa0,#4a2d6b)', region: 'south' },
    { slug: 'phu-quoc',    name: 'Phú Quốc',       highlight: 'Đảo ngọc, lặn biển',      emoji: '🏝️', rating: '4.9', distance: '~1800 km', gradient: 'linear-gradient(135deg,#1a7a5e,#0d5940)', region: 'south' },
    { slug: 'can-tho',     name: 'Cần Thơ',        highlight: 'Chợ nổi Cái Răng, miền Tây',emoji: '🚤', rating: '4.5', distance: '~1870 km', gradient: 'linear-gradient(135deg,#2a6b2a,#1a4a1a)', region: 'south' },
  ];

  filteredProvinces() {
    if (this.activeRegion === 'all') return this.allProvinces;
    return this.allProvinces.filter(p => p.region === this.activeRegion);
  }
}
