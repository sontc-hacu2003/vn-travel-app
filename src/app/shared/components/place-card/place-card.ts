import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Place, CATEGORY_ICONS, CATEGORY_LABELS } from '../../../core/models/place.model';

@Component({
  selector: 'app-place-card',
  standalone: true,
  template: `
    <div class="place-card" (click)="select.emit(place)">
      <div class="place-icon" [style.background]="iconBg">
        <span>{{ categoryIcon }}</span>
      </div>
      <div class="place-body">
        <h4>{{ place.name }}</h4>
        <p class="place-category">{{ categoryLabel }}</p>
        @if (place.address) {
          <p class="place-address">📍 {{ place.address }}</p>
        }
      </div>
      <div class="place-right">
        @if (place.rating) {
          <span class="rating">{{ place.rating }}</span>
        }
        <span class="arrow">›</span>
      </div>
    </div>
  `,
  styles: [`
    .place-card {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 0;
      border-bottom: 1px solid var(--gray-100);
      cursor: pointer;
      transition: opacity 0.15s;
      &:active { opacity: 0.7; }
      &:last-child { border-bottom: none; }
    }

    .place-icon {
      flex: 0 0 44px;
      height: 44px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
    }

    .place-body { flex: 1; min-width: 0; }

    h4 {
      font-size: 14px;
      font-weight: 700;
      margin-bottom: 2px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .place-category {
      font-size: 11px;
      color: var(--primary);
      font-weight: 600;
      margin-bottom: 2px;
    }

    .place-address {
      font-size: 11px;
      color: var(--gray-600);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .place-right {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 4px;
    }

    .arrow {
      font-size: 18px;
      color: var(--gray-400);
      font-weight: 300;
    }
  `]
})
export class PlaceCardComponent {
  @Input() place!: Place;
  @Output() select = new EventEmitter<Place>();

  get categoryIcon() { return CATEGORY_ICONS[this.place.category]; }
  get categoryLabel() { return CATEGORY_LABELS[this.place.category]; }

  get iconBg() {
    const colors: Record<string, string> = {
      restaurant: '#FFF3E0',
      cafe:       '#E8F5E9',
      attraction: '#E3F2FD',
      hotel:      '#F3E5F5',
      shopping:   '#FCE4EC',
      other:      '#F5F5F5',
    };
    return colors[this.place.category] ?? '#F5F5F5';
  }
}
