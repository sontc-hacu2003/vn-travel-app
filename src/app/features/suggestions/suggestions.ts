import { Component, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-suggestions',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="screen">

      <!-- Hero header with image background -->
      <div class="header">
        <div class="header-overlay"></div>
        <div class="header-content">
          <div class="header-top">
            <div>
              <p class="greeting">Xin chào, Traveller 👋</p>
              <h1>Khám phá<br><span class="highlight">Việt Nam</span></h1>
            </div>
            <div class="avatar">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.9)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
              </svg>
            </div>
          </div>

          <div class="search-bar" style="margin-top: 16px">
            <span class="search-icon">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.85)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
            </span>
            <input type="text" placeholder="Tìm điểm đến, địa danh..."
                   [value]="searchQuery()"
                   (input)="searchQuery.set($any($event.target).value)" />
          </div>
        </div>
      </div>

      <div class="page-content">

        <!-- Featured -->
        <div class="section-header">
          <h3>Điểm đến nổi bật</h3>
          <span></span>
        </div>

        <!-- Featured grid: 1 big + 2 small | 3 small -->
        <div class="featured-grid" style="margin-bottom: 24px">
          @for (p of featuredProvinces; track p.slug; let i = $index) {
            <a [routerLink]="['/suggestions', p.slug]"
               class="featured-card"
               [class.featured-card--big]="i === 0">
              <div class="featured-img" [style.background]="p.gradient">
                <img class="cover-img" [src]="p.imageUrl" [alt]="p.name" loading="lazy"
                     (error)="$any($event.target).style.display='none'">
                <div class="featured-overlay"></div>
                <div class="featured-info">
                  <span class="badge badge-primary">{{ p.tag }}</span>
                  <h4>{{ p.name }}</h4>
                  @if (i === 0) { <p>{{ p.tagline }}</p> }
                </div>
              </div>
            </a>
          }
        </div>

        <!-- Region filter -->
        <div class="section-header">
          <h3>Theo vùng miền</h3>
        </div>

        <div class="chip-wrap" style="margin-bottom: 16px">
          @for (r of regions; track r.id) {
            <button
              class="chip"
              [class.active]="activeRegion() === r.id"
              (click)="activeRegion.set(r.id)"
            >{{ r.label }}</button>
          }
        </div>

        <!-- Province grid -->
        <div class="province-grid">
          @for (p of filteredProvinces(); track p.slug) {
            <a [routerLink]="['/suggestions', p.slug]" class="province-card">
              <div class="province-img" [style.background]="p.gradient">
                <img class="cover-img" [src]="p.imageUrl" [alt]="p.name" loading="lazy"
                     (error)="$any($event.target).style.display='none'">
                <span class="province-emoji">{{ p.emoji }}</span>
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
      position: relative;
      background-image: url('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=800&q=80');
      background-size: cover;
      background-position: center 40%;
      flex-shrink: 0;
      overflow: hidden;
    }

    .header-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(
        180deg,
        rgba(0,0,0,0.6) 0%,
        rgba(0,0,0,0.3) 50%,
        rgba(0,0,0,0.75) 100%
      );
    }

    .header-content {
      position: relative;
      z-index: 1;
      padding: 20px var(--spacing) 24px;
      padding-top: calc(20px + env(safe-area-inset-top));
    }

    .header-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
    }

    .greeting {
      font-size: 13px;
      color: rgba(255,255,255,0.85);
      margin-bottom: 4px;
      font-weight: 500;
      text-shadow: 0 1px 4px rgba(0,0,0,0.4);
    }

    h1 {
      color: #fff;
      font-size: 26px;
      line-height: 1.25;
      text-shadow: 0 2px 8px rgba(0,0,0,0.5);
    }

    .highlight {
      color: #fff;
      font-style: italic;
    }

    .avatar {
      width: 44px;
      height: 44px;
      background: rgba(255,255,255,0.2);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 22px;
      border: 2px solid rgba(255,255,255,0.5);
      backdrop-filter: blur(4px);
    }

    // Featured grid — 1 big left + 2 small stacked right
    .featured-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      grid-template-rows: 130px 130px;
      gap: 8px;
    }

    .featured-card {
      text-decoration: none;
      color: inherit;
      border-radius: var(--radius-lg);
      overflow: hidden;
      box-shadow: var(--shadow-md);

      &--big {
        grid-row: 1 / 3; // spans both rows
      }
    }

    .featured-img {
      height: 100%;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }

    // Chip wrap — no scroll, wraps
    .chip-wrap {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .cover-img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center;
    }

    .featured-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(to top, rgba(0,0,0,0.75) 0%, transparent 60%);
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
      background: var(--bg-card);
      box-shadow: var(--shadow-sm);
      border: 1px solid rgba(255,255,255,0.07);
      transition: transform 0.2s;

      &:active { transform: scale(0.97); }
    }

    .province-img {
      height: 90px;
      position: relative;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .province-emoji {
      position: relative;
      z-index: 1;
      font-size: 28px;
      filter: drop-shadow(0 1px 3px rgba(0,0,0,0.5));
      display: none;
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
      color: var(--gray-600);
      font-weight: 500;
    }

    .service-grid {
      display: none;
    }

    .service-item {
      display: none;

      .service-icon {
        width: 48px; height: 48px;
        background: rgba(255,255,255,0.2);
        border-radius: var(--radius-md);
        display: flex; align-items: center; justify-content: center;
        font-size: 22px;
        border: 1px solid rgba(255,255,255,0.3);
      }

      span {
        font-size: 11px;
        font-weight: 600;
        color: rgba(255,255,255,0.9);
        white-space: nowrap;
      }

      &:active .service-icon { opacity: 0.8; }
    }
  `]
})
export class SuggestionsComponent {
  activeRegion  = signal('all');
  searchQuery   = signal('');

  regions = [
    { id: 'all',     label: 'Tất cả' },
    { id: 'north',   label: '🌿 Miền Bắc' },
    { id: 'central', label: '☀️ Miền Trung' },
    { id: 'south',   label: '🌴 Miền Nam' },
  ];

  featuredProvinces = [
    { slug: 'quang-ninh', name: 'Quảng Ninh',  tagline: 'Vịnh Hạ Long – Kỳ quan thế giới', tag: 'Trending',  emoji: '⛵', gradient: 'linear-gradient(135deg,#1a6b8a,#0d4f69)', region: 'north',
      imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=600&q=80' },
    { slug: 'da-nang',    name: 'Đà Nẵng',      tagline: 'Hội An & Cầu Vàng Bà Nà Hills',   tag: 'Phổ biến',  emoji: '🌉', gradient: 'linear-gradient(135deg,#c8622a,#7a3a18)', region: 'central',
      imageUrl: 'https://images.unsplash.com/photo-1557627151-6e69f78a78d4?auto=format&fit=crop&w=600&q=80' },
    { slug: 'lao-cai',    name: 'Lào Cai',       tagline: 'Sa Pa – Fansipan nóc nhà Đông Dương', tag: 'Hot',   emoji: '⛰️', gradient: 'linear-gradient(135deg,#4a6741,#2d4228)', region: 'north',
      imageUrl: 'https://images.unsplash.com/photo-1527631746610-bca00a040d60?auto=format&fit=crop&w=600&q=80' },
  ];

  allProvinces = [
    // Miền Bắc
    { slug: 'ha-noi',      name: 'Hà Nội',       highlight: 'Hồ Hoàn Kiếm, Phố cổ',           emoji: '🏯', rating: '4.8', distance: '~0 km',     gradient: 'linear-gradient(135deg,#2c3e6b,#1a2540)', region: 'north',
      imageUrl: 'https://images.unsplash.com/photo-1555921015-5532091f6026?auto=format&fit=crop&w=400&q=80' },
    { slug: 'quang-ninh',  name: 'Quảng Ninh',   highlight: 'Vịnh Hạ Long UNESCO, Yên Tử',     emoji: '⛵', rating: '4.9', distance: '~160 km',   gradient: 'linear-gradient(135deg,#1a6b8a,#0d4f69)', region: 'north',
      imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=400&q=80' },
    { slug: 'lao-cai',     name: 'Lào Cai',       highlight: 'Sa Pa, Fansipan, Mù Cang Chải',  emoji: '⛰️', rating: '4.8', distance: '~310 km',   gradient: 'linear-gradient(135deg,#4a6741,#2d4228)', region: 'north',
      imageUrl: 'https://images.unsplash.com/photo-1527631746610-bca00a040d60?auto=format&fit=crop&w=400&q=80' },
    { slug: 'ninh-binh',   name: 'Ninh Bình',     highlight: 'Tràng An UNESCO, Hoa Lư',         emoji: '🛶', rating: '4.7', distance: '~95 km',    gradient: 'linear-gradient(135deg,#5a7a3a,#3d5228)', region: 'north',
      imageUrl: 'https://images.unsplash.com/photo-1534008757030-27299c4371b6?auto=format&fit=crop&w=400&q=80' },
    { slug: 'hai-phong',   name: 'Hải Phòng',     highlight: 'Đảo Cát Bà, Vịnh Lan Hạ',        emoji: '🚢', rating: '4.6', distance: '~105 km',   gradient: 'linear-gradient(135deg,#1a3d6b,#0d2540)', region: 'north',
      imageUrl: 'https://images.unsplash.com/photo-1569288063643-5d29ad9eb6f8?auto=format&fit=crop&w=400&q=80' },
    { slug: 'tuyen-quang', name: 'Tuyên Quang',   highlight: 'Đồng Văn, Mã Pí Lèng, Hà Giang', emoji: '🗻', rating: '4.8', distance: '~310 km',   gradient: 'linear-gradient(135deg,#1a4a3d,#0d2d26)', region: 'north',
      imageUrl: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=400&q=80' },
    { slug: 'cao-bang',    name: 'Cao Bằng',      highlight: 'Thác Bản Giốc, Pắc Bó',          emoji: '🌊', rating: '4.7', distance: '~280 km',   gradient: 'linear-gradient(135deg,#2d4a2d,#1a2d1a)', region: 'north',
      imageUrl: 'https://images.unsplash.com/photo-1546587348-d4a3a4e32e18?auto=format&fit=crop&w=400&q=80' },
    { slug: 'lang-son',    name: 'Lạng Sơn',      highlight: 'Mẫu Sơn, ải Chi Lăng, cửa khẩu', emoji: '🏔️', rating: '4.4', distance: '~155 km',   gradient: 'linear-gradient(135deg,#4a3a2d,#2d2018)', region: 'north',
      imageUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=400&q=80' },
    { slug: 'thai-nguyen', name: 'Thái Nguyên',   highlight: 'Hồ Núi Cốc, Hồ Ba Bể, chè',      emoji: '🍵', rating: '4.4', distance: '~80 km',    gradient: 'linear-gradient(135deg,#2d4a2a,#1a2d18)', region: 'north',
      imageUrl: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=400&q=80' },
    { slug: 'phu-tho',     name: 'Phú Thọ',       highlight: 'Đền Hùng, Tam Đảo, Mai Châu',    emoji: '🏛️', rating: '4.5', distance: '~90 km',    gradient: 'linear-gradient(135deg,#4a3a1a,#2d2210)', region: 'north',
      imageUrl: 'https://images.unsplash.com/photo-1555652736-e92021d28a10?auto=format&fit=crop&w=400&q=80' },
    { slug: 'bac-ninh',    name: 'Bắc Ninh',      highlight: 'Quan họ UNESCO, chùa Bút Tháp',  emoji: '🎭', rating: '4.4', distance: '~30 km',    gradient: 'linear-gradient(135deg,#2d2a4a,#1a1830)', region: 'north',
      imageUrl: 'https://images.unsplash.com/photo-1538970272646-f61fabb3bfbe?auto=format&fit=crop&w=400&q=80' },
    { slug: 'hung-yen',    name: 'Hưng Yên',      highlight: 'Nhãn lồng, Phố Hiến, chùa Keo',  emoji: '🌺', rating: '4.3', distance: '~60 km',    gradient: 'linear-gradient(135deg,#4a1a2d,#2d1018)', region: 'north',
      imageUrl: 'https://images.unsplash.com/photo-1504474298956-5c7c08-not-real?auto=format&fit=crop&w=400&q=80' },
    { slug: 'lai-chau',    name: 'Lai Châu',       highlight: 'Putaleng, ruộng bậc thang',       emoji: '⛰️', rating: '4.5', distance: '~450 km',   gradient: 'linear-gradient(135deg,#2d3d4a,#1a2530)', region: 'north',
      imageUrl: 'https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=400&q=80' },
    { slug: 'dien-bien',   name: 'Điện Biên',     highlight: 'Chiến trường Điện Biên Phủ',      emoji: '🏴', rating: '4.4', distance: '~500 km',   gradient: 'linear-gradient(135deg,#4a2a1a,#2d1810)', region: 'north',
      imageUrl: 'https://images.unsplash.com/photo-1589553416260-f586c8f1514f?auto=format&fit=crop&w=400&q=80' },
    { slug: 'son-la',      name: 'Sơn La',         highlight: 'Mộc Châu hoa cải, Tà Xùa',       emoji: '🌿', rating: '4.5', distance: '~320 km',   gradient: 'linear-gradient(135deg,#2d4a1a,#1a2d10)', region: 'north',
      imageUrl: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=400&q=80' },
    // Miền Trung & Tây Nguyên
    { slug: 'hue',         name: 'Huế',            highlight: 'Đại Nội, lăng tẩm, sông Hương',  emoji: '👑', rating: '4.7', distance: '~690 km',   gradient: 'linear-gradient(135deg,#8b4a2a,#5a2d18)', region: 'central',
      imageUrl: 'https://images.unsplash.com/photo-1540700638731-17b1a35e5e73?auto=format&fit=crop&w=400&q=80' },
    { slug: 'da-nang',     name: 'Đà Nẵng',        highlight: 'Cầu Vàng, Mỹ Khê, Hội An',       emoji: '🌉', rating: '4.8', distance: '~800 km',   gradient: 'linear-gradient(135deg,#c8622a,#7a3a18)', region: 'central',
      imageUrl: 'https://images.unsplash.com/photo-1557627151-6e69f78a78d4?auto=format&fit=crop&w=400&q=80' },
    { slug: 'khanh-hoa',   name: 'Khánh Hòa',      highlight: 'Nha Trang, Vĩnh Hy, Vinpearl',   emoji: '🌊', rating: '4.6', distance: '~1300 km',  gradient: 'linear-gradient(135deg,#1a6b6b,#0d4040)', region: 'central',
      imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=400&q=80' },
    { slug: 'lam-dong',    name: 'Lâm Đồng',       highlight: 'Đà Lạt, Mũi Né, hồ Tà Đùng',    emoji: '🌸', rating: '4.8', distance: '~1500 km',  gradient: 'linear-gradient(135deg,#7b4fa0,#4a2d6b)', region: 'central',
      imageUrl: 'https://images.unsplash.com/photo-1565178688786-72067a1e5a7e?auto=format&fit=crop&w=400&q=80' },
    { slug: 'quang-tri',   name: 'Quảng Trị',      highlight: 'Phong Nha, Sơn Đoòng, Vĩnh Mốc', emoji: '🕊️', rating: '4.6', distance: '~550 km',   gradient: 'linear-gradient(135deg,#1a4a4a,#0d2d2d)', region: 'central',
      imageUrl: 'https://images.unsplash.com/photo-1546587348-d4a3a4e32e18?auto=format&fit=crop&w=400&q=80' },
    { slug: 'gia-lai',     name: 'Gia Lai',         highlight: 'Quy Nhơn, Kỳ Co, Tây Nguyên',   emoji: '🌊', rating: '4.5', distance: '~1100 km',  gradient: 'linear-gradient(135deg,#4a3a1a,#2d2210)', region: 'central',
      imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=400&q=80' },
    { slug: 'dak-lak',     name: 'Đắk Lắk',        highlight: 'Cà phê, voi Buôn Đôn, Gành ĐĐ', emoji: '☕', rating: '4.5', distance: '~1200 km',  gradient: 'linear-gradient(135deg,#4a2d1a,#2d1810)', region: 'central',
      imageUrl: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=400&q=80' },
    { slug: 'quang-ngai',  name: 'Quảng Ngãi',     highlight: 'Đảo Lý Sơn, Kon Tum, ngã ba ĐD', emoji: '🏝️', rating: '4.4', distance: '~900 km',   gradient: 'linear-gradient(135deg,#2a3a4a,#18222d)', region: 'central',
      imageUrl: 'https://images.unsplash.com/photo-1559628233-100c798642d8?auto=format&fit=crop&w=400&q=80' },
    { slug: 'thanh-hoa',   name: 'Thanh Hóa',      highlight: 'Sầm Sơn, Thành Nhà Hồ, suối cá', emoji: '🏖️', rating: '4.3', distance: '~150 km',   gradient: 'linear-gradient(135deg,#4a2a1a,#2d1810)', region: 'central',
      imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=400&q=80' },
    { slug: 'nghe-an',     name: 'Nghệ An',         highlight: 'Cửa Lò, quê Bác Hồ, Pù Mát',    emoji: '🌊', rating: '4.3', distance: '~290 km',   gradient: 'linear-gradient(135deg,#2a4a1a,#182d10)', region: 'central',
      imageUrl: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=400&q=80' },
    { slug: 'ha-tinh',     name: 'Hà Tĩnh',         highlight: 'Thiên Cầm, Vũ Quang, Đồng Lộc', emoji: '🌿', rating: '4.2', distance: '~360 km',   gradient: 'linear-gradient(135deg,#4a3d1a,#2d2610)', region: 'central',
      imageUrl: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=400&q=80' },
    // Miền Nam
    { slug: 'ho-chi-minh', name: 'TP. Hồ Chí Minh', highlight: 'Củ Chi, Vũng Tàu, phố đi bộ',  emoji: '🌆', rating: '4.7', distance: '~1760 km', gradient: 'linear-gradient(135deg,#8b2a2a,#5a1818)', region: 'south',
      imageUrl: 'https://images.unsplash.com/photo-1583417319070-4a69db38a482?auto=format&fit=crop&w=400&q=80' },
    { slug: 'an-giang',    name: 'An Giang',         highlight: 'Phú Quốc, Châu Đốc, Hà Tiên',  emoji: '🏝️', rating: '4.8', distance: '~1900 km', gradient: 'linear-gradient(135deg,#1a7a5e,#0d5940)', region: 'south',
      imageUrl: 'https://images.unsplash.com/photo-1559628233-100c798642d8?auto=format&fit=crop&w=400&q=80' },
    { slug: 'can-tho',     name: 'Cần Thơ',          highlight: 'Chợ nổi Cái Răng, chùa Dơi',   emoji: '🚤', rating: '4.5', distance: '~1870 km', gradient: 'linear-gradient(135deg,#2a6b2a,#1a4a1a)', region: 'south',
      imageUrl: 'https://images.unsplash.com/photo-1570524104420-50c7a84c3e06?auto=format&fit=crop&w=400&q=80' },
    { slug: 'dong-thap',   name: 'Đồng Tháp',        highlight: 'Làng hoa Sa Đéc, Hủ tiếu Mỹ Tho',emoji: '🌸', rating: '4.4', distance: '~1800 km', gradient: 'linear-gradient(135deg,#1a4a2a,#0d2d18)', region: 'south',
      imageUrl: 'https://images.unsplash.com/photo-1544785349-c4a5301826fd?auto=format&fit=crop&w=400&q=80' },
    { slug: 'vinh-long',   name: 'Vĩnh Long',        highlight: 'Cù lao An Bình, xứ dừa Bến Tre',emoji: '🌴', rating: '4.4', distance: '~1830 km', gradient: 'linear-gradient(135deg,#2a4a2a,#182d18)', region: 'south',
      imageUrl: 'https://images.unsplash.com/photo-1573790387438-4da905039392?auto=format&fit=crop&w=400&q=80' },
    { slug: 'tay-ninh',    name: 'Tây Ninh',         highlight: 'Núi Bà Đen, Tòa Thánh Cao Đài', emoji: '⛩️', rating: '4.3', distance: '~1800 km', gradient: 'linear-gradient(135deg,#4a1a4a,#2d1030)', region: 'south',
      imageUrl: 'https://images.unsplash.com/photo-1555652736-e92021d28a10?auto=format&fit=crop&w=400&q=80' },
    { slug: 'dong-nai',    name: 'Đồng Nai',         highlight: 'Vườn QG Cát Tiên, hồ Trị An',   emoji: '🌿', rating: '4.3', distance: '~1770 km', gradient: 'linear-gradient(135deg,#2a4a1a,#182d10)', region: 'south',
      imageUrl: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=400&q=80' },
    { slug: 'ca-mau',      name: 'Cà Mau',           highlight: 'Mũi Cà Mau, rừng ngập mặn',     emoji: '🌊', rating: '4.3', distance: '~2000 km', gradient: 'linear-gradient(135deg,#1a4a3a,#0d2d26)', region: 'south',
      imageUrl: 'https://images.unsplash.com/photo-1569288063643-5d29ad9eb6f8?auto=format&fit=crop&w=400&q=80' },
  ];

  // 12 tỉnh tiêu biểu hiển thị mặc định khi không tìm kiếm
  private featuredSlugs = new Set([
    'ha-noi','quang-ninh','lao-cai','ninh-binh',
    'hue','da-nang','khanh-hoa','lam-dong',
    'ho-chi-minh','an-giang','can-tho','dak-lak',
  ]);

  filteredProvinces = computed(() => {
    const q   = this.searchQuery().trim().toLowerCase();
    const reg = this.activeRegion();

    let list = this.allProvinces;

    // Nếu không có từ khoá và không lọc vùng → chỉ hiện 12 tiêu biểu
    if (!q && reg === 'all') {
      list = list.filter(p => this.featuredSlugs.has(p.slug));
    } else {
      if (reg !== 'all') list = list.filter(p => p.region === reg);
      if (q) list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.highlight.toLowerCase().includes(q)
      );
    }
    return list;
  });
}
