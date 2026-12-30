import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Place, CATEGORY_ICONS, CATEGORY_LABELS } from '../../../core/models/place.model';

@Component({
  selector: 'app-place-detail',
  standalone: true,
  template: `
    @if (place) {
      <div class="detail-sheet" (click)="$event.stopPropagation()">
        <div class="sheet-handle"></div>

        <div class="detail-header">
          <div class="detail-icon" [style.background]="iconBg">
            <span>{{ categoryIcon }}</span>
          </div>
          <div class="detail-title">
            <span class="detail-category">{{ categoryLabel }}</span>
            <h3>{{ place.name }}</h3>
          </div>
          <button class="close-btn" (click)="close.emit()">✕</button>
        </div>

        <div class="detail-body">
          @if (place.rating) {
            <div class="detail-rating">
              <span class="stars">★★★★★</span>
              <span class="rating-num">{{ place.rating }}</span>
              <span class="rating-label">/ 10</span>
            </div>
          }

          @if (place.address) {
            <div class="detail-row">
              <span class="row-icon">📍</span>
              <span>{{ place.address }}</span>
            </div>
          }

          @if (place.phone) {
            <div class="detail-row">
              <span class="row-icon">📞</span>
              <a [href]="'tel:' + place.phone">{{ place.phone }}</a>
            </div>
          }

          @if (place.openingHours) {
            <div class="detail-row">
              <span class="row-icon">🕐</span>
              <span>{{ place.openingHours }}</span>
            </div>
          }

          @if (place.description) {
            <p class="detail-desc">{{ place.description }}</p>
          }

          <div class="detail-actions">
            <a
              class="btn btn-primary"
              [href]="googleMapsUrl"
              target="_blank"
              rel="noopener"
            >🗺️ Chỉ đường</a>

            @if (place.website) {
              <a
                class="btn btn-dark"
                [href]="place.website"
                target="_blank"
                rel="noopener"
              >🌐 Website</a>
            }
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .detail-sheet {
      background: var(--bg);
      border-radius: 20px 20px 0 0;
      padding: 12px var(--spacing) 24px;
    }

    .sheet-handle {
      width: 36px;
      height: 4px;
      background: var(--gray-200);
      border-radius: var(--radius-full);
      margin: 0 auto 16px;
    }

    .detail-header {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      margin-bottom: 16px;
    }

    .detail-icon {
      flex: 0 0 52px;
      height: 52px;
      border-radius: var(--radius-lg);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 26px;
    }

    .detail-title {
      flex: 1;
      .detail-category {
        font-size: 11px;
        font-weight: 700;
        color: var(--primary);
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }
      h3 { font-size: 17px; margin-top: 2px; line-height: 1.3; }
    }

    .close-btn {
      background: var(--gray-100);
      border: none;
      border-radius: 50%;
      width: 32px;
      height: 32px;
      font-size: 13px;
      color: var(--gray-600);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .detail-rating {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 14px;
      .stars { color: #FF9500; font-size: 13px; }
      .rating-num { font-size: 16px; font-weight: 800; color: var(--gray-900); }
      .rating-label { font-size: 12px; color: var(--gray-400); }
    }

    .detail-row {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 10px 0;
      border-bottom: 1px solid var(--gray-100);
      font-size: 14px;
      color: var(--gray-700);
      .row-icon { flex: 0 0 20px; font-size: 16px; }
      a { color: var(--primary); text-decoration: none; font-weight: 600; }
    }

    .detail-desc {
      margin-top: 14px;
      font-size: 13px;
      color: var(--gray-600);
      line-height: 1.6;
    }

    .detail-actions {
      display: flex;
      gap: 10px;
      margin-top: 20px;
      .btn { flex: 1; font-size: 14px; padding: 12px; }
    }
  `]
})
export class PlaceDetailComponent {
  @Input() place: Place | null = null;
  @Output() close = new EventEmitter<void>();

  get categoryIcon() { return this.place ? CATEGORY_ICONS[this.place.category] : ''; }
  get categoryLabel() { return this.place ? CATEGORY_LABELS[this.place.category] : ''; }

  get googleMapsUrl() {
    if (!this.place) return '#';
    return `https://maps.google.com/?q=${this.place.lat},${this.place.lng}`;
  }

  get iconBg() {
    const colors: Record<string, string> = {
      restaurant: '#FFF3E0', cafe: '#E8F5E9', attraction: '#E3F2FD',
      hotel: '#F3E5F5', shopping: '#FCE4EC', other: '#F5F5F5',
    };
    return this.place ? (colors[this.place.category] ?? '#F5F5F5') : '#F5F5F5';
  }
}
