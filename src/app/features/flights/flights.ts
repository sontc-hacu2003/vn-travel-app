import { Component, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TravelpayoutsService, FlightResult } from '../../core/services/travelpayouts.service';
import { AIRLINE_NAMES, AIRLINE_COLORS } from '../../core/models/flight.model';
import { Airport, VN_AIRPORTS } from '../../data/airports';
import { DatePickerComponent } from '../../shared/components/date-picker';

type SortBy = 'price' | 'time' | 'direct';

const POPULAR_ROUTES = [
  { from: 'HAN', to: 'SGN', label: 'Hà Nội → TP.HCM', emoji: '✈️' },
  { from: 'HAN', to: 'DAD', label: 'Hà Nội → Đà Nẵng', emoji: '🌉' },
  { from: 'SGN', to: 'PQC', label: 'TP.HCM → Phú Quốc', emoji: '🏝️' },
  { from: 'SGN', to: 'DLI', label: 'TP.HCM → Đà Lạt', emoji: '🌸' },
];

function todayPlusDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

@Component({
  selector: 'app-flights',
  standalone: true,
  imports: [FormsModule, DatePickerComponent],
  template: `
    <div class="screen">

      <!-- Header + search form -->
      <div class="flights-header">
        <div class="header-top">
          <div>
            <h2>Vé máy bay</h2>
            <p class="subtitle">Giá tham khảo • Đặt vé trên Traveloka</p>
          </div>
          <span class="header-icon">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.9)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 16v-2l-8-5V3.5A1.5 1.5 0 0012 2a1.5 1.5 0 00-1.5 1.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
            </svg>
          </span>
        </div>

        <div class="search-card">
          <!-- Route row -->
          <div class="route-row">
            <button class="airport-pick" (click)="showPickerFor.set('origin')">
              <span class="pick-label">Điểm đi</span>
              <span class="pick-value">{{ origin().iata }} · {{ origin().city }}</span>
            </button>
            <button class="swap-btn" (click)="swapRoute()" title="Đổi chiều">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M7 16V4m0 0L4 7m3-3l3 3"/><path d="M17 8v12m0 0l3-3m-3 3l-3-3"/>
              </svg>
            </button>
            <button class="airport-pick" (click)="showPickerFor.set('destination')">
              <span class="pick-label">Điểm đến</span>
              <span class="pick-value">{{ destination().iata }} · {{ destination().city }}</span>
            </button>
          </div>

          <!-- Date + pax row -->
          <div class="search-row">
            <div class="date-pick">
              <app-date-picker
                label="Ngày đi"
                [value]="departureDate()"
                [min]="minDate"
                (valueChange)="departureDate.set($event)"
              ></app-date-picker>
            </div>
            <div class="pax-pick">
              <span class="pick-label">Hành khách</span>
              <div class="pax-ctrl">
                <button (click)="decAdults()" [disabled]="adults() <= 1">−</button>
                <span>{{ adults() }}</span>
                <button (click)="incAdults()" [disabled]="adults() >= 9">+</button>
              </div>
            </div>
          </div>

          <button class="search-btn" (click)="search()" [disabled]="loading()">
            @if (loading()) {
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="spin-icon">
                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
              </svg>
              Đang tìm...
            } @else {
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              Tìm chuyến bay
            }
          </button>
        </div>
      </div>

      <!-- Results area -->
      <div class="page-content">

        @if (loading()) {
          @for (s of skeletons; track s) {
            <div class="flight-card skel-card">
              <div class="skel-row">
                <div class="skeleton" style="width:48px;height:24px;border-radius:6px"></div>
                <div class="skeleton" style="width:80px;height:24px;border-radius:6px;margin-left:auto"></div>
              </div>
              <div class="skel-row" style="margin-top:16px;justify-content:space-between">
                <div class="skeleton" style="width:50px;height:32px;border-radius:6px"></div>
                <div class="skeleton" style="width:80px;height:16px;border-radius:6px;align-self:center"></div>
                <div class="skeleton" style="width:50px;height:32px;border-radius:6px"></div>
              </div>
            </div>
          }
        }

        @if (error() && !loading()) {
          <div class="empty-state">
            <span class="empty-icon">
              <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="var(--gray-400)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 16v-2l-8-5V3.5A1.5 1.5 0 0012 2a1.5 1.5 0 00-1.5 1.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
              </svg>
            </span>
            <p>{{ error() }}</p>
            <button class="btn" (click)="search()">Thử lại</button>
            <a class="btn-outline" [href]="travelokaUrl()" target="_blank" rel="noopener">
              Tìm trên Traveloka ↗
            </a>
          </div>
        }

        @if (hasSearched() && !loading() && !error()) {
          <div class="result-header">
            <span class="result-count">{{ sortedResults().length }} lựa chọn</span>
            <div class="sort-chips">
              <button class="chip" [class.active]="sortBy() === 'price'"  (click)="sortBy.set('price')">Giá thấp</button>
              <button class="chip" [class.active]="sortBy() === 'time'"   (click)="sortBy.set('time')">Ngày sớm</button>
              <button class="chip" [class.active]="sortBy() === 'direct'" (click)="sortBy.set('direct')">Bay thẳng</button>
            </div>
          </div>

          @if (isApproxResults()) {
            <div class="approx-banner">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:4px"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg> Không có giá cho ngày {{ formatDate(departureDate()) }} — hiển thị giá rẻ nhất tháng {{ departureDate().substring(5,7) }}/{{ departureDate().substring(0,4) }}
            </div>
          }

          @for (f of sortedResults(); track f.id) {
            <div class="flight-card">
              <div class="card-top">
                @if (f.airline) {
                  <span class="airline-badge" [style.background]="airlineColor(f.airline)">{{ f.airline }}</span>
                  <span class="airline-name">{{ airlineName(f.airline) }}</span>
                } @else {
                  <span class="airline-name" style="font-weight:700">{{ formatDate(f.departDate) }}</span>
                }
                <span class="price-badge">{{ formatVND(f.priceVND) }}</span>
              </div>

              <div class="card-route">
                <div class="time-col">
                  <span class="big-time">{{ f.departureAt || formatDate(f.departDate) }}</span>
                  <span class="iata-code">{{ f.originCode }}</span>
                </div>
                <div class="duration-col">
                  <div class="route-line">
                    <div class="dot"></div>
                    <div class="line"></div>
                    @if (f.stops > 0) { <div class="stop-dot"></div><div class="line"></div> }
                    <div class="dot"></div>
                  </div>
                  <span class="dur-text">{{ formatMins(f.durationMinutes) }}</span>
                  <span class="stops-text">{{ f.stops === 0 ? 'Bay thẳng' : f.stops + ' điểm dừng' }}</span>
                </div>
                <div class="time-col">
                  <span class="big-time">{{ f.arrivalAt || '→' }}</span>
                  <span class="iata-code">{{ f.destCode }}</span>
                </div>
              </div>

              <div class="card-footer">
                <span class="disclaimer"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#FF9C00" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:3px"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg> Giá tham khảo · Giá thật xem trên Traveloka</span>
                <a class="book-btn" [href]="f.bookingLink" target="_blank" rel="noopener">Xem trên Traveloka ↗</a>
              </div>
            </div>
          }
        }

        @if (!hasSearched() && !loading()) {
          <div class="popular-section">
            <h3 class="section-title">Tuyến phổ biến</h3>
            @for (route of popularRoutes; track route.from + route.to) {
              <button class="route-card" (click)="quickSearch(route.from, route.to)">
                <span class="route-emoji">{{ route.emoji }}</span>
                <span class="route-label">{{ route.label }}</span>
                <span class="route-arrow">›</span>
              </button>
            }
          </div>
        }

      </div>
    </div>

    <!-- Airport picker modal -->
    @if (showPickerFor()) {
      <div class="modal-overlay" (click)="showPickerFor.set(null)">
        <div class="modal-sheet" (click)="$event.stopPropagation()">
          <div class="modal-head">
            <span>{{ showPickerFor() === 'origin' ? 'Chọn điểm đi' : 'Chọn điểm đến' }}</span>
            <button class="close-btn" (click)="showPickerFor.set(null)">✕</button>
          </div>
          <div class="modal-search-wrap">
            <input
              class="search-modal"
              placeholder="Tìm sân bay, thành phố..."
              [value]="pickerSearch()"
              (input)="pickerSearch.set($any($event.target).value)"
              autofocus
            />
          </div>
          <div class="airport-list">
            @for (ap of filteredAirports(); track ap.iata) {
              <button class="airport-item" (click)="selectAirport(ap)">
                <span class="ap-emoji">{{ ap.emoji }}</span>
                <div class="ap-info">
                  <span class="ap-city">{{ ap.city }}</span>
                  <span class="ap-name">{{ ap.name }}</span>
                </div>
                <span class="ap-iata">{{ ap.iata }}</span>
              </button>
            }
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .flights-header {
      background: linear-gradient(160deg, #0F1628 0%, #131726 100%);
      padding: 20px var(--spacing) 24px;
      padding-top: calc(20px + env(safe-area-inset-top));
      flex-shrink: 0;
    }

    .header-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      margin-bottom: 20px;
      h2 { color: #fff; font-size: 22px; margin-bottom: 2px; }
    }
    .subtitle { color: rgba(255,255,255,0.75); font-size: 12px; }
    .header-icon { display: flex; align-items: center; justify-content: center; }

    .search-card {
      background: var(--bg-card);
      border-radius: var(--radius-lg);
      padding: 16px;
      box-shadow: var(--shadow-lg);
      border: 1px solid rgba(255,255,255,0.08);
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .route-row {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .airport-pick {
      flex: 1;
      background: var(--gray-100);
      border: 1.5px solid var(--gray-200);
      border-radius: var(--radius-md);
      padding: 10px 12px;
      text-align: left;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 3px;
      min-width: 0;
    }

    .pick-label {
      font-size: 10px;
      color: var(--gray-600);
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .pick-value {
      font-size: 14px;
      font-weight: 700;
      color: var(--gray-900);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .swap-btn {
      flex: 0 0 36px;
      height: 36px;
      background: var(--primary);
      border: none;
      border-radius: var(--radius-md);
      color: #fff;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .search-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }

    .date-pick, .pax-pick {
      background: var(--gray-100);
      border: 1.5px solid var(--gray-200);
      border-radius: var(--radius-md);
      padding: 10px 12px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }


    .pax-ctrl {
      display: flex;
      align-items: center;
      gap: 10px;
      button {
        width: 26px;
        height: 26px;
        background: var(--primary);
        border: none;
        border-radius: 50%;
        color: #fff;
        font-size: 18px;
        line-height: 1;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        &:disabled { opacity: 0.4; }
      }
      span { font-size: 15px; font-weight: 700; color: var(--gray-900); min-width: 16px; text-align: center; }
    }

    .search-btn {
      background: var(--primary);
      color: #fff;
      border: none;
      border-radius: var(--radius-md);
      padding: 14px;
      font-size: 15px;
      font-weight: 700;
      cursor: pointer;
      font-family: 'Plus Jakarta Sans', sans-serif;
      width: 100%;
      &:disabled { opacity: 0.7; }
    }

    // Results
    .result-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
    }
    .result-count { font-size: 15px; font-weight: 700; }
    .sort-chips { display: flex; gap: 6px; }

    .flight-card {
      background: var(--bg-card);
      border-radius: var(--radius-lg);
      padding: 16px;
      margin-bottom: 12px;
      box-shadow: var(--shadow-sm);
      border: 1px solid rgba(255,255,255,0.07);
    }

    .skel-card { min-height: 110px; }
    .skel-row { display: flex; align-items: center; }

    .card-top {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 14px;
    }

    .airline-badge {
      padding: 3px 8px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 800;
      color: #fff;
      letter-spacing: 0.5px;
      background: var(--dark);
    }

    .airline-name {
      font-size: 13px;
      color: var(--gray-700);
      font-weight: 500;
      flex: 1;
    }

    .date-badge {
      font-size: 13px;
      font-weight: 700;
      color: var(--gray-700);
      flex: 1;
    }

    .price-badge {
      font-size: 16px;
      font-weight: 800;
      color: #FF6B00;
    }

    .card-route {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      margin-bottom: 14px;
    }

    .time-col {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
      flex: 0 0 54px;
    }

    .big-time {
      font-size: 20px;
      font-weight: 800;
      color: var(--gray-900);
      line-height: 1;
    }

    .iata-code {
      font-size: 11px;
      color: var(--gray-400);
      font-weight: 600;
    }

    .duration-col {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      padding-top: 6px;
    }

    .route-line {
      display: flex;
      align-items: center;
      width: 100%;
      gap: 0;
    }

    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      border: 2px solid var(--primary);
      flex-shrink: 0;
    }

    .stop-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--gray-400);
      flex-shrink: 0;
    }

    .line {
      flex: 1;
      height: 2px;
      background: var(--gray-200);
    }

    .dur-text {
      font-size: 11px;
      font-weight: 700;
      color: var(--gray-700);
    }

    .stops-text {
      font-size: 10px;
      color: var(--gray-400);
    }

    .disclaimer {
      font-size: 10px;
      color: var(--gray-400);
      line-height: 1.4;
      flex: 1;
      padding-right: 8px;
    }

    .card-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-top: 12px;
      border-top: 1px solid var(--gray-200);
    }

    .seats {
      font-size: 12px;
      color: var(--gray-600);
    }

    .book-btn {
      background: var(--primary);
      color: #fff;
      border: none;
      border-radius: var(--radius-sm);
      padding: 8px 18px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      text-decoration: none;
      font-family: 'Plus Jakarta Sans', sans-serif;
    }

    .approx-banner {
      background: rgba(255,156,0,0.12);
      border: 1px solid rgba(255,156,0,0.3);
      border-radius: var(--radius-md);
      padding: 10px 14px;
      font-size: 12px;
      color: var(--warning);
      margin-bottom: 8px;
      line-height: 1.4;
    }

    .btn-outline {
      display: inline-block;
      border: 2px solid var(--primary);
      color: var(--primary);
      border-radius: var(--radius-md);
      padding: 10px 24px;
      font-size: 14px; font-weight: 700;
      text-decoration: none;
      font-family: 'Plus Jakarta Sans', sans-serif;
      &:hover { background: var(--primary-light); }
    }

    // Empty / popular
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      padding: 40px 20px;
      text-align: center;
      span { font-size: 36px; }
      p { font-size: 14px; color: var(--gray-600); }
    }

    .popular-section { padding-top: 4px; }
    .section-title { font-size: 16px; margin-bottom: 12px; }

    .route-card {
      display: flex;
      align-items: center;
      gap: 12px;
      width: 100%;
      background: var(--bg-card);
      border: 1px solid rgba(255,255,255,0.07);
      border-radius: var(--radius-md);
      padding: 14px 16px;
      margin-bottom: 10px;
      cursor: pointer;
      text-align: left;
      box-shadow: var(--shadow-sm);
      font-family: 'Plus Jakarta Sans', sans-serif;
    }

    .route-emoji { font-size: 22px; }

    @keyframes spin {
      from { transform: rotate(0deg); }
      to   { transform: rotate(360deg); }
    }
    .spin-icon { animation: spin 1s linear infinite; }
    .route-label { flex: 1; font-size: 14px; font-weight: 600; color: var(--gray-900); }
    .route-arrow { font-size: 20px; color: var(--primary); font-weight: 700; }

    // Modal
    .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.5);
      z-index: 200;
      display: flex;
      align-items: flex-end;
      max-width: 430px;
      left: 50%;
      transform: translateX(-50%);
    }

    .modal-sheet {
      width: 100%;
      background: var(--bg-card);
      border-radius: 20px 20px 0 0;
      border-top: 1px solid rgba(255,255,255,0.08);
      max-height: 80vh;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      padding-bottom: env(safe-area-inset-bottom);
    }

    .modal-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px var(--spacing) 12px;
      font-size: 16px;
      font-weight: 700;
      border-bottom: 1px solid var(--gray-200);
    }

    .close-btn {
      background: var(--gray-100);
      border: none;
      border-radius: 50%;
      width: 30px;
      height: 30px;
      cursor: pointer;
      font-size: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .modal-search-wrap { padding: 10px var(--spacing); }

    .search-modal {
      width: 100%;
      background: var(--gray-100);
      border: none;
      border-radius: var(--radius-md);
      padding: 10px 14px;
      font-size: 14px;
      font-family: 'Plus Jakarta Sans', sans-serif;
      outline: none;
    }

    .airport-list {
      flex: 1;
      overflow-y: auto;
      padding: 4px 0;
    }

    .airport-item {
      display: flex;
      align-items: center;
      gap: 12px;
      width: 100%;
      padding: 12px var(--spacing);
      background: none;
      border: none;
      cursor: pointer;
      text-align: left;
      font-family: 'Plus Jakarta Sans', sans-serif;
      border-bottom: 1px solid var(--gray-200);
      &:hover { background: var(--gray-100); }
    }

    .ap-emoji { font-size: 22px; flex-shrink: 0; }
    .ap-info { flex: 1; display: flex; flex-direction: column; gap: 2px; }
    .ap-city { font-size: 14px; font-weight: 600; color: var(--gray-900); }
    .ap-name { font-size: 12px; color: var(--gray-400); }
    .ap-iata { font-size: 15px; font-weight: 800; color: var(--primary); }
  `]
})
export class FlightsComponent {
  airports = VN_AIRPORTS;
  popularRoutes = POPULAR_ROUTES;
  skeletons = [1, 2, 3];
  minDate = todayPlusDays(0);

  origin      = signal<Airport>(VN_AIRPORTS[0]);
  destination = signal<Airport>(VN_AIRPORTS[1]);
  departureDate = signal(todayPlusDays(7));
  adults      = signal(1);
  results     = signal<FlightResult[]>([]);
  loading     = signal(false);
  error       = signal('');
  hasSearched = signal(false);
  sortBy      = signal<SortBy>('price');
  showPickerFor = signal<'origin' | 'destination' | null>(null);
  pickerSearch  = signal('');

  sortedResults = computed(() => {
    const list = [...this.results()];
    switch (this.sortBy()) {
      case 'price':  return list.sort((a, b) => a.priceVND - b.priceVND);
      case 'time':   return list.sort((a, b) => (a.departureAt || a.departDate).localeCompare(b.departureAt || b.departDate));
      case 'direct': return list.sort((a, b) => a.stops - b.stops);
    }
  });

  isApproxResults = computed(() => this.results().length > 0 && this.results()[0].isApprox);

  filteredAirports = computed(() => {
    const q = this.pickerSearch().toLowerCase().trim();
    if (!q) return this.airports;
    return this.airports.filter(a =>
      a.city.toLowerCase().includes(q) ||
      a.name.toLowerCase().includes(q) ||
      a.iata.toLowerCase().includes(q)
    );
  });

  constructor(private tpService: TravelpayoutsService) {}

  swapRoute() {
    const o = this.origin();
    this.origin.set(this.destination());
    this.destination.set(o);
  }

  incAdults() { if (this.adults() < 9) this.adults.update(n => n + 1); }
  decAdults() { if (this.adults() > 1) this.adults.update(n => n - 1); }

  selectAirport(airport: Airport) {
    if (this.showPickerFor() === 'origin') {
      if (airport.iata === this.destination().iata) this.destination.set(this.origin());
      this.origin.set(airport);
    } else {
      if (airport.iata === this.origin().iata) this.origin.set(this.destination());
      this.destination.set(airport);
    }
    this.showPickerFor.set(null);
    this.pickerSearch.set('');
  }

  search() {
    if (this.origin().iata === this.destination().iata) {
      this.error.set('Điểm đi và điểm đến không được trùng nhau.');
      return;
    }
    this.results.set([]);
    this.loading.set(true);
    this.error.set('');
    this.hasSearched.set(true);

    this.tpService.searchFlights(
      this.origin().iata,
      this.destination().iata,
      this.departureDate(),
    ).subscribe({
      next: results => {
        this.results.set(results);
        this.loading.set(false);
        if (results.length === 0) {
          this.error.set('Không tìm thấy chuyến bay. Thử ngày khác hoặc tuyến khác.');
        }
      },
      error: () => {
        this.error.set('Không thể tải dữ liệu. Thử lại sau.');
        this.loading.set(false);
      },
    });
  }

  quickSearch(from: string, to: string) {
    const o = VN_AIRPORTS.find(a => a.iata === from);
    const d = VN_AIRPORTS.find(a => a.iata === to);
    if (o) this.origin.set(o);
    if (d) this.destination.set(d);
    this.search();
  }

  airlineName(code: string): string {
    return AIRLINE_NAMES[code] ?? code;
  }

  airlineColor(code: string): string {
    return AIRLINE_COLORS[code] ?? '#555';
  }

  formatVND(n: number): string {
    return n.toLocaleString('vi-VN') + 'đ';
  }

  formatMins(mins: number): string {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h ? `${h}h ${m}p` : `${m}p`;
  }

  formatDate(d: string): string {
    if (!d) return '';
    const [, m, day] = d.split('-');
    return `${day}/${m}`;
  }

  travelokaUrl(): string {
    return this.tpService.travelokaUrl(
      this.origin().iata,
      this.destination().iata,
      this.departureDate(),
    );
  }

}
