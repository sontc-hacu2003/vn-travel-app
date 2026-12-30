import { Component, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AmadeusService } from '../../core/services/amadeus.service';
import { FlightOffer, FlightSearchParams, AIRLINE_NAMES, AIRLINE_COLORS } from '../../core/models/flight.model';
import { Airport, VN_AIRPORTS } from '../../data/airports';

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
  imports: [FormsModule],
  template: `
    <div class="screen">

      <!-- Header + search form -->
      <div class="flights-header">
        <div class="header-top">
          <div>
            <h2>Vé máy bay</h2>
            <p class="subtitle">Giá tham khảo • Amadeus API</p>
          </div>
          <span class="header-icon">✈️</span>
        </div>

        <div class="search-card">
          <!-- Route row -->
          <div class="route-row">
            <button class="airport-pick" (click)="showPickerFor.set('origin')">
              <span class="pick-label">Điểm đi</span>
              <span class="pick-value">{{ origin().iata }} · {{ origin().city }}</span>
            </button>
            <button class="swap-btn" (click)="swapRoute()" title="Đổi chiều">⇄</button>
            <button class="airport-pick" (click)="showPickerFor.set('destination')">
              <span class="pick-label">Điểm đến</span>
              <span class="pick-value">{{ destination().iata }} · {{ destination().city }}</span>
            </button>
          </div>

          <!-- Date + pax row -->
          <div class="search-row">
            <div class="date-pick">
              <span class="pick-label">Ngày đi</span>
              <input
                type="date"
                [value]="departureDate()"
                (change)="departureDate.set($any($event.target).value)"
                [min]="minDate"
              />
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
            @if (loading()) { ⏳ Đang tìm... } @else { 🔍 Tìm chuyến bay }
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
            <span>⚠️</span>
            <p>{{ error() }}</p>
            <button class="btn" (click)="search()">Thử lại</button>
          </div>
        }

        @if (hasSearched() && !loading() && !error()) {
          <div class="result-header">
            <span class="result-count">{{ sortedResults().length }} chuyến bay</span>
            <div class="sort-chips">
              <button class="chip" [class.active]="sortBy() === 'price'"  (click)="sortBy.set('price')">Giá thấp</button>
              <button class="chip" [class.active]="sortBy() === 'time'"   (click)="sortBy.set('time')">Giờ sớm</button>
              <button class="chip" [class.active]="sortBy() === 'direct'" (click)="sortBy.set('direct')">Bay thẳng</button>
            </div>
          </div>

          @for (offer of sortedResults(); track offer.id) {
            <div class="flight-card">
              @let itin = offer.itineraries[0];
              @let seg  = itin.segments[0];
              @let code = offer.validatingAirlineCodes[0];

              <div class="card-top">
                <span class="airline-badge" [style.background]="airlineColor(code)">{{ code }}</span>
                <span class="airline-name">{{ airlineName(code) }}</span>
                <span class="price-badge">{{ formatPrice(offer.price.total, offer.price.currency) }}</span>
              </div>

              <div class="card-route">
                <div class="time-col">
                  <span class="big-time">{{ formatTime(seg.departure.at) }}</span>
                  <span class="iata-code">{{ seg.departure.iataCode }}</span>
                </div>
                <div class="duration-col">
                  <div class="route-line">
                    <div class="dot"></div>
                    <div class="line"></div>
                    @if (itin.segments.length > 1) { <div class="stop-dot"></div><div class="line"></div> }
                    <div class="dot"></div>
                  </div>
                  <span class="dur-text">{{ formatDuration(itin.duration) }}</span>
                  <span class="stops-text">{{ stopsLabel(itin.segments) }}</span>
                </div>
                <div class="time-col">
                  @let lastSeg = itin.segments[itin.segments.length - 1];
                  <span class="big-time">{{ formatTime(lastSeg.arrival.at) }}</span>
                  <span class="iata-code">{{ lastSeg.arrival.iataCode }}</span>
                </div>
              </div>

              <div class="card-footer">
                <span class="seats">🪑 Còn {{ offer.numberOfBookableSeats }} chỗ</span>
                <a class="book-btn" [href]="bookingUrl(offer)" target="_blank" rel="noopener">Đặt vé</a>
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
      background: linear-gradient(160deg, #FF385C 0%, #E0314F 100%);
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
    .header-icon { font-size: 32px; }

    .search-card {
      background: #fff;
      border-radius: var(--radius-lg);
      padding: 16px;
      box-shadow: var(--shadow-lg);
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
      font-size: 18px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: monospace;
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

    .date-pick input {
      background: transparent;
      border: none;
      color: var(--gray-900);
      font-size: 14px;
      font-weight: 700;
      font-family: 'Be Vietnam Pro', sans-serif;
      width: 100%;
      outline: none;
      cursor: pointer;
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
      font-family: 'Be Vietnam Pro', sans-serif;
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
      background: #fff;
      border-radius: var(--radius-lg);
      padding: 16px;
      margin-bottom: 12px;
      box-shadow: var(--shadow-sm);
      border: 1px solid var(--gray-200);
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

    .price-badge {
      font-size: 16px;
      font-weight: 800;
      color: var(--primary);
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
      font-family: 'Be Vietnam Pro', sans-serif;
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
      background: #fff;
      border: 1px solid var(--gray-100);
      border-radius: var(--radius-md);
      padding: 14px 16px;
      margin-bottom: 10px;
      cursor: pointer;
      text-align: left;
      box-shadow: var(--shadow-sm);
      font-family: 'Be Vietnam Pro', sans-serif;
    }

    .route-emoji { font-size: 22px; }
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
      background: #fff;
      border-radius: 20px 20px 0 0;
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
      font-family: 'Be Vietnam Pro', sans-serif;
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
      font-family: 'Be Vietnam Pro', sans-serif;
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
  results     = signal<FlightOffer[]>([]);
  loading     = signal(false);
  error       = signal('');
  hasSearched = signal(false);
  sortBy      = signal<SortBy>('price');
  showPickerFor = signal<'origin' | 'destination' | null>(null);
  pickerSearch  = signal('');

  sortedResults = computed(() => {
    const list = [...this.results()];
    switch (this.sortBy()) {
      case 'price':
        return list.sort((a, b) => Number(a.price.total) - Number(b.price.total));
      case 'time':
        return list.sort((a, b) => {
          const ta = a.itineraries[0].segments[0].departure.at;
          const tb = b.itineraries[0].segments[0].departure.at;
          return ta.localeCompare(tb);
        });
      case 'direct':
        return list.sort((a, b) => a.itineraries[0].segments.length - b.itineraries[0].segments.length);
    }
  });

  filteredAirports = computed(() => {
    const q = this.pickerSearch().toLowerCase().trim();
    if (!q) return this.airports;
    return this.airports.filter(a =>
      a.city.toLowerCase().includes(q) ||
      a.name.toLowerCase().includes(q) ||
      a.iata.toLowerCase().includes(q)
    );
  });

  constructor(private amadeusService: AmadeusService) {}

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

    // Xóa kết quả cũ ngay lập tức để user thấy loading state
    this.results.set([]);
    this.loading.set(true);
    this.error.set('');
    this.hasSearched.set(true);

    const params: FlightSearchParams = {
      origin: this.origin().iata,
      destination: this.destination().iata,
      departureDate: this.departureDate(),
      adults: this.adults(),
    };

    this.amadeusService.searchFlights(params).subscribe({
      next: offers => {
        this.results.set(offers);
        this.loading.set(false);
        if (offers.length === 0) this.error.set('Không tìm thấy chuyến bay phù hợp.');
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

  formatPrice(total: string, currency: string): string {
    const num = parseFloat(total);
    if (currency === 'VND' || num > 100000) {
      return num.toLocaleString('vi-VN') + 'đ';
    }
    // USD → VND
    return (num * 25000).toLocaleString('vi-VN') + 'đ';
  }

  formatDuration(iso: string): string {
    const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
    if (!match) return iso;
    const h = match[1] ? `${match[1]}h ` : '';
    const m = match[2] ? `${match[2]}p` : '';
    return (h + m).trim();
  }

  formatTime(isoDatetime: string): string {
    if (!isoDatetime) return '--:--';
    const t = isoDatetime.split('T')[1] ?? '';
    return t.substring(0, 5);
  }

  stopsLabel(segments: any[]): string {
    if (segments.length === 1) return 'Bay thẳng';
    return `${segments.length - 1} điểm dừng`;
  }

  bookingUrl(offer: FlightOffer): string {
    const itin = offer.itineraries[0];
    const seg  = itin.segments[0];
    const last = itin.segments[itin.segments.length - 1];
    const date = seg.departure.at.split('T')[0];
    return `https://www.google.com/flights?hl=vi#flt=${seg.departure.iataCode}.${last.arrival.iataCode}.${date};c:VND;e:1;sd:1;t:f`;
  }
}
