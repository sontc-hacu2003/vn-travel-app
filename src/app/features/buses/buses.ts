import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BUS_PROVINCES } from '../../data/buses';
import { DatePickerComponent } from '../../shared/components/date-picker';

const POPULAR_ROUTES = [
  { from: 'Hà Nội',          to: 'TP. Hồ Chí Minh', label: 'HN → TP.HCM',    emoji: '🚌' },
  { from: 'TP. Hồ Chí Minh', to: 'Đà Lạt',          label: 'HCM → Đà Lạt',   emoji: '🌸' },
  { from: 'Hà Nội',          to: 'Đà Nẵng',          label: 'HN → Đà Nẵng',   emoji: '🌉' },
  { from: 'TP. Hồ Chí Minh', to: 'Nha Trang',        label: 'HCM → Nha Trang', emoji: '🏖️' },
];

const TIPS = [
  { icon: '🕐', text: 'Đặt vé trước 1-2 tuần để có giá tốt, đặc biệt dịp lễ Tết.' },
  { icon: '💺', text: 'Chọn giường tầng dưới nếu hay say xe hoặc đi ban đêm.' },
  { icon: '🎒', text: 'Hành lý ký gửi thường miễn phí dưới 20kg, kiểm tra trước với nhà xe.' },
  { icon: '📱', text: 'Lưu số hotline nhà xe — xe có thể đón thêm điểm nếu bạn gọi trước.' },
];

function todayPlusDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

@Component({
  selector: 'app-buses',
  standalone: true,
  imports: [FormsModule, DatePickerComponent],
  template: `
    <div class="screen">

      <!-- Header + search -->
      <div class="buses-header">
        <div class="header-top">
          <div>
            <h2>Xe khách</h2>
            <p class="subtitle">Giá & giờ thực tế • Vexere</p>
          </div>
          <span class="header-icon">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.9)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <rect x="1" y="3" width="15" height="13" rx="2"/>
              <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/>
              <circle cx="5.5" cy="18.5" r="2.5"/>
              <circle cx="18.5" cy="18.5" r="2.5"/>
            </svg>
          </span>
        </div>

        <div class="search-card">
          <!-- Route row -->
          <div class="route-row">
            <div class="picker-wrap">
              <button class="location-pick" (click)="togglePicker('from')">
                <span class="pick-label">Điểm đi</span>
                <span class="pick-value">{{ fromCity() }} ▾</span>
              </button>
              @if (showFromPicker()) {
                <div class="province-dropdown">
                  @for (city of provinces; track city) {
                    <button class="drop-item" [class.active]="city === fromCity()" (click)="selectFrom(city)">
                      {{ city }}
                    </button>
                  }
                </div>
              }
            </div>

            <button class="swap-btn" (click)="swapRoute()">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M7 16V4m0 0L4 7m3-3l3 3"/><path d="M17 8v12m0 0l3-3m-3 3l-3-3"/>
              </svg>
            </button>

            <div class="picker-wrap">
              <button class="location-pick" (click)="togglePicker('to')">
                <span class="pick-label">Điểm đến</span>
                <span class="pick-value">{{ toCity() }} ▾</span>
              </button>
              @if (showToPicker()) {
                <div class="province-dropdown">
                  @for (city of provinces; track city) {
                    <button class="drop-item" [class.active]="city === toCity()" (click)="selectTo(city)">
                      {{ city }}
                    </button>
                  }
                </div>
              }
            </div>
          </div>

          <!-- Date row -->
          <div class="date-row">
            <app-date-picker
              label="Ngày đi"
              [value]="departureDate()"
              [min]="minDate"
              (valueChange)="departureDate.set($event)"
            ></app-date-picker>
          </div>

          <button class="search-btn" (click)="search()">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            Tìm xe trên Vexere ↗
          </button>
        </div>
      </div>

      <div class="page-content">

        <!-- Popular + tips -->
        <div class="popular-section">
            <h3 class="section-title">Tuyến phổ biến</h3>
            <div class="popular-grid">
              @for (r of popularRoutes; track r.label) {
                <button class="popular-card" (click)="quickSearch(r.from, r.to)">
                  <span class="pop-emoji">{{ r.emoji }}</span>
                  <span class="pop-label">{{ r.label }}</span>
                </button>
              }
            </div>
          </div>

          <div class="tips-section">
            <h3 class="section-title">Mẹo đặt vé xe</h3>
            @for (tip of tips; track tip.icon) {
              <div class="tip-card">
                <span class="tip-icon">{{ tip.icon }}</span>
                <p>{{ tip.text }}</p>
              </div>
            }
          </div>

      </div>
    </div>
  `,
  styles: [`
    .buses-header {
      background: linear-gradient(160deg, #0F1628 0%, #131726 100%);
      padding: 20px var(--spacing) 24px;
      padding-top: calc(20px + env(safe-area-inset-top));
      flex-shrink: 0;
    }
    .header-top {
      display: flex; align-items: flex-start;
      justify-content: space-between; margin-bottom: 20px;
      h2 { color: #fff; font-size: 22px; margin-bottom: 2px; }
    }
    .subtitle { color: rgba(255,255,255,0.75); font-size: 12px; }
    .header-icon { font-size: 32px; }

    .search-card {
      background: var(--bg-card);
      border-radius: var(--radius-lg);
      padding: 16px;
      box-shadow: var(--shadow-lg);
      border: 1px solid rgba(255,255,255,0.08);
      display: flex; flex-direction: column; gap: 10px;
    }

    .route-row { display: flex; align-items: flex-start; gap: 8px; }

    .picker-wrap { flex: 1; position: relative; min-width: 0; }

    .location-pick {
      width: 100%;
      background: var(--gray-100);
      border: 1.5px solid var(--gray-200); border-radius: var(--radius-md);
      padding: 10px 12px; text-align: left; cursor: pointer;
      display: flex; flex-direction: column; gap: 3px;
    }
    .pick-label {
      font-size: 10px; color: var(--gray-600);
      font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;
    }
    .pick-value {
      font-size: 13px; font-weight: 700; color: var(--gray-900);
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }

    .province-dropdown {
      position: absolute; top: calc(100% + 4px); left: 0; right: 0;
      background: var(--bg-card-2); border: 1px solid rgba(255,255,255,0.08);
      border-radius: var(--radius-md); z-index: 50;
      max-height: 200px; overflow-y: auto; box-shadow: var(--shadow-lg);
    }
    .drop-item {
      width: 100%; background: none; border: none;
      padding: 10px 14px; text-align: left;
      color: var(--gray-700); font-size: 13px; cursor: pointer;
      font-family: 'Plus Jakarta Sans', sans-serif;
      border-bottom: 1px solid rgba(255,255,255,0.06);
      &:last-child { border-bottom: none; }
      &:hover { background: var(--bg-card); color: var(--gray-900); }
      &.active { background: var(--bg-card); color: var(--primary); font-weight: 700; }
    }

    .swap-btn {
      flex: 0 0 36px; height: 36px; margin-top: 2px;
      background: var(--primary); border: none; border-radius: var(--radius-md);
      color: #fff; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
    }

    .date-row {
      background: var(--gray-100); border: 1.5px solid var(--gray-200);
      border-radius: var(--radius-md); padding: 10px 12px;
    }

    .search-btn {
      background: var(--primary); color: #fff; border: none;
      border-radius: var(--radius-md); padding: 13px;
      font-size: 15px; font-weight: 700;
      font-family: 'Plus Jakarta Sans', sans-serif; cursor: pointer;
      display: flex; align-items: center; justify-content: center; gap: 8px;
      &:disabled { opacity: 0.6; cursor: not-allowed; }
    }

    .section-title { font-size: 16px; font-weight: 700; color: var(--gray-900); margin-bottom: 12px; }
    .popular-section { margin-bottom: 24px; }
    .popular-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .popular-card {
      background: var(--primary-light); border: none;
      border-radius: var(--radius-md); padding: 14px 12px;
      display: flex; align-items: center; gap: 8px;
      cursor: pointer; text-align: left;
      font-family: 'Plus Jakarta Sans', sans-serif;
      &:active { opacity: 0.85; }
    }
    .pop-emoji { font-size: 20px; }
    .pop-label { font-size: 13px; font-weight: 700; color: var(--primary); }

    .tips-section { margin-bottom: 16px; }
    .tip-card {
      display: flex; align-items: flex-start; gap: 12px;
      padding: 12px 0; border-bottom: 1px solid var(--gray-100);
      &:last-child { border-bottom: none; }
    }
    .tip-icon { font-size: 20px; flex-shrink: 0; }
    .tip-card p { font-size: 13px; color: var(--gray-700); line-height: 1.6; }
  `]
})
export class BusesComponent {
  provinces    = BUS_PROVINCES;
  popularRoutes = POPULAR_ROUTES;
  tips         = TIPS;

  fromCity       = signal('Hà Nội');
  toCity         = signal('TP. Hồ Chí Minh');
  departureDate  = signal(todayPlusDays(1));
  minDate        = todayPlusDays(0);
  showFromPicker = signal(false);
  showToPicker   = signal(false);

  swapRoute() {
    const tmp = this.fromCity();
    this.fromCity.set(this.toCity());
    this.toCity.set(tmp);
  }

  togglePicker(which: 'from' | 'to') {
    if (which === 'from') {
      this.showFromPicker.set(!this.showFromPicker());
      this.showToPicker.set(false);
    } else {
      this.showToPicker.set(!this.showToPicker());
      this.showFromPicker.set(false);
    }
  }

  selectFrom(city: string) {
    this.fromCity.set(city);
    this.showFromPicker.set(false);
  }

  selectTo(city: string) {
    this.toCity.set(city);
    this.showToPicker.set(false);
  }

  search() {
    this.showFromPicker.set(false);
    this.showToPicker.set(false);
    window.open(this.vexereSearchUrl(), '_blank', 'noopener');
  }

  quickSearch(from: string, to: string) {
    this.fromCity.set(from);
    this.toCity.set(to);
    window.open(this.vexereSearchUrl(), '_blank', 'noopener');
  }

  vexereSearchUrl(): string {
    // Format: tu-{fromSlug}-di-{toSlug}-{fromId}t{toId}.html?date=DD-MM-YYYY&lt=1
    const slugMap: Record<string, { slug: string; id: number }> = {
      'Hà Nội':          { slug: 'ha-noi',             id: 124   },
      'TP. Hồ Chí Minh': { slug: 'sai-gon',            id: 129   },
      'Đà Nẵng':         { slug: 'da-nang',             id: 115   },
      'Đà Lạt':          { slug: 'da-lat-lam-dong',     id: 23991 },
      'Nha Trang':       { slug: 'nha-trang-khanh-hoa', id: 23591 },
      'Cần Thơ':         { slug: 'can-tho',             id: 113   },
      'Sapa':            { slug: 'sa-pa-lao-cai',        id: 24241 },
      'Hạ Long':         { slug: 'ha-long-quang-ninh',  id: 2554  },
      'Mũi Né':          { slug: 'mui-ne-binh-thuan',   id: 27071 },
      'Huế':             { slug: 'hue-thua-thien-hue',  id: 2647  },
      'Hội An':          { slug: 'hoi-an-quang-nam',    id: 2522  },
      'Phú Quốc':        { slug: 'phu-quoc-kien-giang', id: 2715  },
    };
    const from = slugMap[this.fromCity()] ?? slugMap['Hà Nội'];
    const to   = slugMap[this.toCity()]   ?? slugMap['TP. Hồ Chí Minh'];
    // Convert YYYY-MM-DD → DD-MM-YYYY
    const [y, m, d] = this.departureDate().split('-');
    const date = `${d}-${m}-${y}`;
    return `https://vexere.com/vi-VN/ve-xe-khach-tu-${from.slug}-di-${to.slug}-${from.id}t${to.id}.html?date=${date}&lt=1`;
  }
}
