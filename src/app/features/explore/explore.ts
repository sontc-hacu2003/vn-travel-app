import {
  Component, OnInit, OnDestroy, ElementRef, ViewChild,
  signal, computed, PLATFORM_ID, Inject, NgZone
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PlaceCardComponent } from '../../shared/components/place-card/place-card';
import { PlaceDetailComponent } from './place-detail/place-detail';
import { OverpassService } from '../../core/services/overpass.service';
import { NominatimService } from '../../core/services/nominatim.service';
import { Place, PlaceCategory, CATEGORY_ICONS } from '../../core/models/place.model';

const DEFAULT_LAT = 21.0285;
const DEFAULT_LNG = 105.8542;

const CATEGORIES: Array<{ id: PlaceCategory | 'all'; label: string }> = [
  { id: 'all',        label: '🗺️ Tất cả' },
  { id: 'restaurant', label: '🍜 Nhà hàng' },
  { id: 'cafe',       label: '☕ Café' },
  { id: 'attraction', label: '🏛️ Địa điểm' },
  { id: 'hotel',      label: '🏨 Lưu trú' },
  { id: 'shopping',   label: '🛍️ Mua sắm' },
];

@Component({
  selector: 'app-explore',
  standalone: true,
  imports: [FormsModule, PlaceCardComponent, PlaceDetailComponent],
  template: `
    <div class="explore-wrap">

      <!-- Header -->
      <div class="explore-header">
        <div class="header-top">
          <div>
            <h2>Khám phá</h2>
            <p class="loc-label">{{ locationLabel() }}</p>
          </div>
          <button class="locate-btn" (click)="locateMe()" [disabled]="locating()">
            @if (locating()) {
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="spin-icon">
                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
              </svg>
            } @else {
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/><circle cx="12" cy="12" r="9" stroke-dasharray="4 2"/>
              </svg>
            }
          </button>
        </div>

        <div class="search-bar" style="margin-top:14px">
          <span class="search-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
          </span>
          <input
            type="text"
            placeholder="Tìm địa điểm, tỉnh thành..."
            [value]="searchQuery()"
            (input)="searchQuery.set($any($event.target).value)"
            (keyup.enter)="searchLocation()"
          />
          @if (searchQuery()) {
            <button class="clear-btn" (click)="searchQuery.set(''); clearSearch()">✕</button>
          }
          <button class="go-btn" (click)="searchLocation()">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </button>
        </div>

        <div class="scroll-row cat-row">
          @for (cat of categories; track cat.id) {
            <button
              class="chip"
              [class.active]="activeCategory() === cat.id"
              (click)="setCategory(cat.id)"
            >{{ cat.label }}</button>
          }
        </div>
      </div>

      <!-- Map -->
      <div class="map-wrap">
        <div #mapEl class="map-el"></div>

        @if (loading()) {
          <div class="map-overlay">
            <div class="spinner"></div>
            <span>Đang tải địa điểm...</span>
          </div>
        }
        @if (error()) {
          <div class="map-overlay error-overlay">⚠️ {{ error() }}</div>
        }
      </div>

      <!-- Bottom sheet -->
      <div class="sheet">
        @if (selectedPlace()) {
          <div class="sheet-pull"></div>
          <app-place-detail
            [place]="selectedPlace()"
            (close)="selectedPlace.set(null)"
          />
        } @else {
          <div class="sheet-head">
            <div class="sheet-pull"></div>
            <span class="sheet-count">{{ filteredPlaces().length }} địa điểm gần đây</span>
          </div>

          <div class="place-list">
            @if (loading()) {
              @for (s of skeletons; track s) {
                <div class="skel-row">
                  <div class="skeleton" style="width:44px;height:44px;border-radius:12px;flex-shrink:0"></div>
                  <div style="flex:1;display:flex;flex-direction:column;gap:6px">
                    <div class="skeleton" style="height:14px;width:65%"></div>
                    <div class="skeleton" style="height:11px;width:45%"></div>
                  </div>
                </div>
              }
            } @else if (filteredPlaces().length === 0) {
              <div class="empty">
                <span>🔍</span>
                <p>Không tìm thấy địa điểm trong khu vực này</p>
                <button class="btn" style="font-size:13px;padding:10px 24px;margin-top:4px" (click)="loadPlaces()">
                  Thử lại
                </button>
              </div>
            } @else {
              @for (place of filteredPlaces(); track place.id) {
                <app-place-card [place]="place" (select)="onSelectPlace($event)" />
              }
            }
          </div>
        }
      </div>

    </div>
  `,
  styles: [`
    :host { display: block; }

    /* Full-screen fixed layout: top of screen → just above bottom nav */
    .explore-wrap {
      position: fixed;
      top: env(safe-area-inset-top, 0px);
      left: 50%;
      transform: translateX(-50%);
      width: 100%;
      max-width: 430px;
      bottom: calc(var(--bottom-nav-h) + env(safe-area-inset-bottom, 0px));
      display: flex;
      flex-direction: column;
      background: var(--bg);
      z-index: 10;
    }

    /* ── Header ─────────────────────────── */
    .explore-header {
      flex-shrink: 0;
      background: #0F1628;
      padding: 16px var(--spacing) 12px;
      border-bottom: 1px solid rgba(255,255,255,0.07);
    }

    .header-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      margin-bottom: 4px;
      h2 { color: #fff; font-size: 20px; margin-bottom: 2px; }
    }
    .loc-label { color: var(--gray-400); font-size: 12px; }

    .locate-btn {
      background: var(--primary);
      border: none;
      border-radius: var(--radius-md);
      width: 38px; height: 38px;
      font-size: 18px;
      cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
      &:disabled { opacity: 0.6; }
    }

    .search-bar {
      background: rgba(255,255,255,0.08);
      border: 1px solid rgba(255,255,255,0.12);
      input { color: #fff; &::placeholder { color: var(--gray-600); } }
      .search-icon { color: var(--primary); }
    }

    .clear-btn {
      background: none; border: none;
      color: var(--gray-400); font-size: 14px; cursor: pointer; padding: 0 2px;
    }
    .go-btn {
      background: var(--primary); border: none; border-radius: 50%;
      width: 28px; height: 28px; flex-shrink: 0;
      display: flex; align-items: center; justify-content: center;
      cursor: pointer; color: #fff;
    }

    .cat-row { margin-top: 10px; padding-bottom: 2px; }

    /* ── Map ─────────────────────────────── */
    .map-wrap {
      flex: 0 0 220px;
      position: relative;
      background: var(--bg-card);
    }

    .map-el {
      width: 100%;
      height: 100%;
      filter: invert(100%) hue-rotate(180deg) brightness(95%) contrast(85%);
    }

    .map-overlay {
      position: absolute; inset: 0;
      display: flex; flex-direction: column;
      align-items: center; justify-content: center; gap: 8px;
      background: rgba(13,15,24,0.82);
      font-size: 13px; color: var(--gray-700);
      pointer-events: none;
    }
    .error-overlay { color: var(--error); }

    .spinner {
      width: 26px; height: 26px;
      border: 3px solid var(--gray-200);
      border-top-color: var(--primary);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .spin-icon { animation: spin 1s linear infinite; }

    /* ── Bottom sheet ────────────────────── */
    .sheet {
      flex: 1;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none;
      &::-webkit-scrollbar { display: none; }
      background: var(--bg);
      border-radius: 20px 20px 0 0;
      margin-top: -16px;
      box-shadow: 0 -4px 16px rgba(0,0,0,0.08);
    }

    .sheet-head {
      padding: 10px var(--spacing) 8px;
      position: sticky; top: 0;
      background: var(--bg); z-index: 2;
    }

    .sheet-pull {
      width: 32px; height: 4px;
      background: var(--gray-200);
      border-radius: var(--radius-full);
      margin: 0 auto 10px;
    }

    .sheet-count {
      font-size: 13px; font-weight: 700; color: var(--gray-700);
    }

    .place-list { padding: 0 var(--spacing) 16px; }

    .skel-row {
      display: flex; align-items: center; gap: 12px;
      padding: 12px 0;
      border-bottom: 1px solid var(--gray-100);
    }

    .empty {
      display: flex; flex-direction: column;
      align-items: center; gap: 8px;
      padding: 32px 20px; text-align: center;
      span { font-size: 32px; }
      p { font-size: 13px; color: var(--gray-600); }
    }
  `]
})
export class ExploreComponent implements OnInit, OnDestroy {
  @ViewChild('mapEl', { static: true }) mapEl!: ElementRef<HTMLDivElement>;

  categories = CATEGORIES;
  searchQuery = signal('');
  skeletons = [1, 2, 3, 4, 5];

  loading       = signal(false);
  locating      = signal(false);
  error         = signal('');
  places        = signal<Place[]>([]);
  selectedPlace = signal<Place | null>(null);
  activeCategory = signal<PlaceCategory | 'all'>('all');
  locationLabel  = signal('Hà Nội, Việt Nam');

  currentLat = DEFAULT_LAT;
  currentLng = DEFAULT_LNG;

  private map: any;
  private markers: any[] = [];
  private L: any;

  filteredPlaces = computed(() => {
    const cat = this.activeCategory();
    const q = this.searchQuery().trim().toLowerCase();
    let list = cat === 'all' ? this.places() : this.places().filter(p => p.category === cat);
    if (q) list = list.filter(p => p.name.toLowerCase().includes(q) || (p.address ?? '').toLowerCase().includes(q));
    return list;
  });

  constructor(
    @Inject(PLATFORM_ID) private platformId: object,
    private overpassService: OverpassService,
    private nominatimService: NominatimService,
    private route: ActivatedRoute,
    private ngZone: NgZone,
  ) {}

  async ngOnInit() {
    if (!isPlatformBrowser(this.platformId)) return;

    const qp = this.route.snapshot.queryParamMap;
    const lat  = parseFloat(qp.get('lat') ?? '');
    const lng  = parseFloat(qp.get('lng') ?? '');
    const name = qp.get('name');
    if (!isNaN(lat) && !isNaN(lng)) {
      this.currentLat = lat;
      this.currentLng = lng;
      if (name) this.locationLabel.set(name);
    }

    this.L = (await import('leaflet')).default ?? await import('leaflet');
    this.fixLeafletIcons();
    this.ngZone.runOutsideAngular(() => this.initMap());
    this.loadPlaces();
  }

  ngOnDestroy() {
    this.map?.remove();
  }

  private fixLeafletIcons() {
    const L = this.L;
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    });
  }

  private initMap() {
    const L = this.L;
    const el = this.mapEl.nativeElement;

    this.map = L.map(el, {
      zoomControl: false,
      attributionControl: false,
    }).setView([this.currentLat, this.currentLng], 15);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
      maxZoom: 19,
    }).addTo(this.map);

    L.control.zoom({ position: 'bottomright' }).addTo(this.map);
    L.control.attribution({ position: 'bottomleft', prefix: false })
      .addAttribution('© <a href="https://www.openstreetmap.org">OSM</a>')
      .addTo(this.map);

    // Tiles render đúng sau khi CSS layout settle
    requestAnimationFrame(() => {
      this.map.invalidateSize();
    });

    this.map.on('moveend', () => {
      const c = this.map.getCenter();
      this.currentLat = c.lat;
      this.currentLng = c.lng;
    });
  }

  loadPlaces() {
    this.loading.set(true);
    this.error.set('');

    this.overpassService
      .searchPlaces(this.currentLat, this.currentLng, 1000, 'all')
      .subscribe({
        next: (places) => {
          this.places.set(places);
          this.loading.set(false);
          this.ngZone.runOutsideAngular(() => this.updateMarkers(places));
        },
        error: () => {
          this.error.set('Không thể tải dữ liệu. Thử lại sau.');
          this.loading.set(false);
        },
      });
  }

  locateMe() {
    if (!navigator.geolocation) {
      this.error.set('Trình duyệt không hỗ trợ định vị.');
      return;
    }
    this.locating.set(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        this.currentLat = pos.coords.latitude;
        this.currentLng = pos.coords.longitude;
        this.map?.setView([this.currentLat, this.currentLng], 15);
        this.locationLabel.set('Vị trí của bạn');
        this.locating.set(false);
        this.loadPlaces();
      },
      () => {
        this.error.set('Không lấy được vị trí.');
        this.locating.set(false);
      },
      { timeout: 10000 }
    );
  }

  clearSearch() {
    // keep places, just reset filter — don't reload
  }

  searchLocation() {
    const q = this.searchQuery().trim();
    if (!q) return;
    this.error.set('');
    this.nominatimService.search(q).subscribe(results => {
      if (results.length > 0) {
        const { lat, lng, displayName } = results[0];
        this.currentLat = lat;
        this.currentLng = lng;
        this.map?.setView([lat, lng], 15);
        this.locationLabel.set(displayName.split(',')[0]);
        this.loadPlaces();
      } else {
        this.error.set('Không tìm thấy địa điểm này.');
      }
    });
  }

  setCategory(cat: PlaceCategory | 'all') {
    this.activeCategory.set(cat);
    this.ngZone.runOutsideAngular(() => this.updateMarkers(this.filteredPlaces()));
  }

  onSelectPlace(place: Place) {
    this.selectedPlace.set(place);
    this.map?.setView([place.lat, place.lng], 17);
  }

  private updateMarkers(places: Place[]) {
    if (!this.map || !this.L) return;
    this.markers.forEach(m => m.remove());
    this.markers = [];

    const L = this.L;
    places.forEach(place => {
      const icon = CATEGORY_ICONS[place.category];
      const marker = L.marker([place.lat, place.lng], {
        icon: L.divIcon({
          html: `<div class="custom-marker">${icon}</div>`,
          className: '',
          iconSize: [36, 36],
          iconAnchor: [18, 18],
        }),
      })
        .addTo(this.map)
        .on('click', () => this.ngZone.run(() => this.selectedPlace.set(place)));
      this.markers.push(marker);
    });
  }
}
