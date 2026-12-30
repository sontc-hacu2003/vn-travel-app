import { Component, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BusRoute, BUS_PROVINCES, searchBuses } from '../../data/buses';

type SortBy = 'price' | 'time' | 'rating';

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
  imports: [FormsModule],
  template: `
    <div class="screen">

      <!-- Header + search -->
      <div class="buses-header">
        <div class="header-top">
          <div>
            <h2>Xe khách</h2>
            <p class="subtitle">Các tuyến phổ biến • Giá tham khảo</p>
          </div>
          <span class="header-icon">🚌</span>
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

            <button class="swap-btn" (click)="swapRoute()">⇄</button>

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
            <span class="pick-label">Ngày đi</span>
            <input
              type="date"
              [value]="departureDate()"
              (change)="departureDate.set($any($event.target).value)"
            />
          </div>

          <button class="search-btn" (click)="search()" [disabled]="loading()">
            @if (loading()) { ⏳ Đang tìm... } @else { 🔍 Tìm xe }
          </button>
        </div>
      </div>

      <div class="page-content">

        <!-- Skeleton -->
        @if (loading()) {
          @for (s of [1,2,3]; track s) {
            <div class="bus-card skel-card">
              <div class="skel-row">
                <div class="skeleton" style="width:120px;height:16px"></div>
                <div class="skeleton" style="width:80px;height:20px"></div>
              </div>
              <div class="skeleton" style="height:48px;margin:12px 0;border-radius:8px"></div>
              <div class="skel-row">
                <div class="skeleton" style="width:60px;height:26px;border-radius:20px"></div>
                <div class="skeleton" style="width:60px;height:26px;border-radius:20px"></div>
                <div class="skeleton" style="width:60px;height:26px;border-radius:20px"></div>
              </div>
            </div>
          }
        }

        <!-- Results -->
        @if (hasSearched() && !loading()) {
          @if (sortedResults().length > 0) {
            <div class="result-header">
              <span class="result-label">{{ resultLabel() }}</span>
              <div class="sort-row">
                <button class="chip" [class.active]="sortBy() === 'price'"  (click)="sortBy.set('price')">Giá thấp</button>
                <button class="chip" [class.active]="sortBy() === 'time'"   (click)="sortBy.set('time')">Giờ sớm</button>
                <button class="chip" [class.active]="sortBy() === 'rating'" (click)="sortBy.set('rating')">Đánh giá</button>
              </div>
            </div>

            @for (bus of sortedResults(); track bus.id) {
              <div class="bus-card">
                <div class="card-top">
                  <div class="operator-info">
                    <span class="op-logo">{{ bus.operatorLogo }}</span>
                    <div>
                      <span class="op-name">{{ bus.operator }}</span>
                      <span class="op-rating">{{ ratingStars(bus.rating) }} {{ bus.rating }}</span>
                    </div>
                  </div>
                  <span class="price-tag">{{ formatPrice(bus.price) }}</span>
                </div>

                <div class="card-route">
                  <div class="route-time">
                    <span class="time-big">{{ bus.departureTime }}</span>
                    <span class="city-small">{{ bus.from }}</span>
                  </div>
                  <div class="route-line">
                    <span class="duration-label">{{ bus.duration }}</span>
                    <div class="line-track">
                      <div class="line-dot"></div>
                      <div class="line-bar"></div>
                      <span class="bus-icon-inline">🚌</span>
                      <div class="line-bar"></div>
                      <div class="line-dot"></div>
                    </div>
                    <span class="bus-type-label">{{ bus.busType }}</span>
                  </div>
                  <div class="route-time" style="text-align:right">
                    <span class="time-big">{{ bus.arrivalTime }}</span>
                    <span class="city-small">{{ bus.to }}</span>
                  </div>
                </div>

                <div class="card-tags">
                  @for (a of bus.amenities; track a) {
                    <span class="amenity-chip">{{ amenityIcon(a) }} {{ amenityLabel(a) }}</span>
                  }
                </div>

                <div class="card-footer">
                  <span class="seats-label" [class.seats-low]="bus.seats <= 5" [class.seats-ok]="bus.seats > 5">
                    {{ bus.seats <= 5 ? '🔴' : '🟢' }} Còn {{ bus.seats }} chỗ
                  </span>
                  <a class="book-btn" [href]="bus.bookingUrl" target="_blank" rel="noopener">Đặt vé</a>
                </div>
              </div>
            }
          } @else {
            <div class="empty-state">
              <span>🚌</span>
              <h3>Không tìm thấy chuyến xe</h3>
              <p>Thử chọn tuyến đường khác hoặc ngày khác</p>
              <button class="btn" (click)="hasSearched.set(false)">Quay lại</button>
            </div>
          }
        }

        <!-- Default: popular + tips -->
        @if (!hasSearched() && !loading()) {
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
        }

      </div>
    </div>
  `,
  styles: [`
    .buses-header {
      background: linear-gradient(160deg, #FF385C 0%, #E0314F 100%);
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
      background: #fff;
      border-radius: var(--radius-lg);
      padding: 16px;
      box-shadow: var(--shadow-lg);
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
      background: #fff; border: 1px solid var(--gray-200);
      border-radius: var(--radius-md); z-index: 50;
      max-height: 200px; overflow-y: auto; box-shadow: var(--shadow-lg);
    }
    .drop-item {
      width: 100%; background: none; border: none;
      padding: 10px 14px; text-align: left;
      color: var(--gray-700); font-size: 13px; cursor: pointer;
      font-family: 'Be Vietnam Pro', sans-serif;
      border-bottom: 1px solid var(--gray-200);
      &:last-child { border-bottom: none; }
      &:hover { background: var(--gray-100); color: var(--gray-900); }
      &.active { background: var(--gray-100); color: var(--primary); font-weight: 700; }
    }

    .swap-btn {
      flex: 0 0 36px; height: 36px; margin-top: 2px;
      background: var(--primary); border: none; border-radius: var(--radius-md);
      color: #fff; font-size: 18px; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      font-family: monospace;
    }

    .date-row {
      background: var(--gray-100); border: 1.5px solid var(--gray-200); border-radius: var(--radius-md); padding: 10px 12px;
      display: flex; flex-direction: column; gap: 4px;
      input {
        background: transparent; border: none; color: var(--gray-900);
        font-size: 14px; font-weight: 700;
        font-family: 'Be Vietnam Pro', sans-serif;
        width: 100%; outline: none; cursor: pointer;
      }
    }

    .search-btn {
      background: var(--primary); color: #fff; border: none;
      border-radius: var(--radius-md); padding: 13px;
      font-size: 15px; font-weight: 700;
      font-family: 'Be Vietnam Pro', sans-serif; cursor: pointer;
      &:disabled { opacity: 0.6; cursor: not-allowed; }
    }

    .result-header { margin-bottom: 12px; }
    .result-label { display: block; font-size: 14px; font-weight: 700; color: var(--gray-700); margin-bottom: 10px; }
    .sort-row { display: flex; gap: 8px; }

    .bus-card {
      background: #fff; border-radius: var(--radius-lg);
      padding: 16px; margin-bottom: 12px;
      box-shadow: var(--shadow-sm); border: 1px solid var(--gray-200);
    }
    .skel-card { display: flex; flex-direction: column; gap: 12px; }
    .skel-row  { display: flex; justify-content: space-between; align-items: center; }

    .card-top {
      display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px;
    }
    .operator-info { display: flex; align-items: center; gap: 8px; }
    .op-logo { font-size: 22px; }
    .op-name  { display: block; font-size: 14px; font-weight: 700; color: var(--gray-900); }
    .op-rating { display: block; font-size: 11px; color: var(--gray-600); margin-top: 2px; }
    .price-tag { font-size: 18px; font-weight: 800; color: var(--primary); }

    .card-route { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
    .route-time { flex: 0 0 auto; text-align: center; min-width: 52px; }
    .time-big { display: block; font-size: 18px; font-weight: 800; color: var(--gray-900); }
    .city-small {
      display: block; font-size: 10px; color: var(--gray-400); margin-top: 2px;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 60px;
    }
    .route-line { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 2px; }
    .duration-label { font-size: 11px; color: var(--gray-600); font-weight: 600; }
    .line-track { display: flex; align-items: center; width: 100%; gap: 2px; }
    .line-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--gray-400); flex-shrink: 0; }
    .line-bar { flex: 1; height: 1px; background: var(--gray-200); }
    .bus-icon-inline { font-size: 16px; }
    .bus-type-label { font-size: 10px; color: var(--primary); font-weight: 600; }

    .card-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
    .amenity-chip {
      background: var(--gray-100); color: var(--gray-700);
      padding: 4px 10px; border-radius: var(--radius-full);
      font-size: 11px; font-weight: 600;
    }

    .card-footer {
      display: flex; justify-content: space-between; align-items: center;
      padding-top: 10px; border-top: 1px solid var(--gray-200);
    }
    .seats-label { font-size: 12px; font-weight: 600; }
    .seats-low { color: var(--error); }
    .seats-ok  { color: var(--success); }
    .book-btn {
      background: var(--primary); color: #fff; border: none;
      border-radius: var(--radius-md); padding: 8px 20px;
      font-size: 13px; font-weight: 700; cursor: pointer;
      text-decoration: none; font-family: 'Be Vietnam Pro', sans-serif;
    }

    .empty-state {
      display: flex; flex-direction: column; align-items: center;
      gap: 10px; padding: 48px 20px; text-align: center;
      span { font-size: 48px; }
      h3 { color: var(--gray-900); font-size: 18px; }
      p  { color: var(--gray-600); font-size: 14px; }
    }

    .section-title { font-size: 16px; font-weight: 700; color: var(--gray-900); margin-bottom: 12px; }
    .popular-section { margin-bottom: 24px; }
    .popular-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .popular-card {
      background: var(--primary-light); border: none;
      border-radius: var(--radius-md); padding: 14px 12px;
      display: flex; align-items: center; gap: 8px;
      cursor: pointer; text-align: left;
      font-family: 'Be Vietnam Pro', sans-serif;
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
  results        = signal<BusRoute[]>([]);
  loading        = signal(false);
  hasSearched    = signal(false);
  sortBy         = signal<SortBy>('price');
  showFromPicker = signal(false);
  showToPicker   = signal(false);

  sortedResults = computed(() => {
    const list = [...this.results()];
    if (this.sortBy() === 'price')  return list.sort((a, b) => a.price - b.price);
    if (this.sortBy() === 'time')   return list.sort((a, b) => a.departureTime.localeCompare(b.departureTime));
    if (this.sortBy() === 'rating') return list.sort((a, b) => b.rating - a.rating);
    return list;
  });

  resultLabel = computed(() =>
    `${this.results().length} chuyến xe · ${this.formatDate(this.departureDate())}`
  );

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
    this.results.set([]);
    this.loading.set(true);
    this.hasSearched.set(true);
    this.showFromPicker.set(false);
    this.showToPicker.set(false);

    setTimeout(() => {
      this.results.set(searchBuses(this.fromCity(), this.toCity(), this.departureDate()));
      this.loading.set(false);
    }, 400);
  }

  quickSearch(from: string, to: string) {
    this.fromCity.set(from);
    this.toCity.set(to);
    this.search();
  }

  formatPrice(n: number): string {
    return n.toLocaleString('vi-VN') + 'đ';
  }

  formatDate(d: string): string {
    const date = new Date(d + 'T00:00:00');
    const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    return `${days[date.getDay()]}, ${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
  }

  ratingStars(r: number): string {
    return '⭐'.repeat(Math.round(r));
  }

  seatsClass(n: number): string {
    return n <= 5 ? 'seats-low' : 'seats-ok';
  }

  amenityIcon(a: string): string {
    return ({ wifi: '📶', ac: '❄️', usb: '🔌', meal: '🍱' } as Record<string,string>)[a] ?? '•';
  }

  amenityLabel(a: string): string {
    return ({ wifi: 'WiFi', ac: 'AC', usb: 'USB', meal: 'Suất ăn' } as Record<string,string>)[a] ?? a;
  }
}
