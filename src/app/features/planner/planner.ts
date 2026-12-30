import { Component, signal, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TripService } from '../../core/services/trip.service';
import { Trip, TripItem } from '../../core/models/trip.model';

type ItemType = TripItem['type'];

const COVER_GRADIENTS: Record<string, string> = {
  '🏖️': 'linear-gradient(135deg,#1a7a5e,#0d5940)',
  '🏔️': 'linear-gradient(135deg,#4a6741,#2d4228)',
  '🌆': 'linear-gradient(135deg,#E8611A,#C4501A)',
  '🏝️': 'linear-gradient(135deg,#1a6b8a,#0d4f69)',
  '🌸': 'linear-gradient(135deg,#7b4fa0,#4a2d6b)',
  '🌊': 'linear-gradient(135deg,#1565c0,#0d3b7a)',
  '🏯': 'linear-gradient(135deg,#c8622a,#8b3a1a)',
  '⛵': 'linear-gradient(135deg,#0077b6,#023e8a)',
  '🌿': 'linear-gradient(135deg,#2d6a4f,#1b4332)',
  '🎭': 'linear-gradient(135deg,#9b2226,#6a1316)',
};

const TYPE_ICONS: Record<ItemType, string> = {
  place: '🏛️', food: '🍜', transport: '🚗', hotel: '🏨', other: '📌',
};

const TYPE_COLORS: Record<ItemType, string> = {
  place: 'var(--primary)',
  food: '#FF6B6B',
  transport: '#4ECDC4',
  hotel: '#9B59B6',
  other: '#8E8E93',
};

function todayPlus(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

@Component({
  selector: 'app-planner',
  standalone: true,
  imports: [FormsModule],
  template: `
    <!-- ═══════ DETAIL VIEW ═══════ -->
    @if (selectedTrip(); as trip) {
      <div class="screen">
        <div class="detail-header">
          <button class="back-btn" (click)="selectedTrip.set(null)">‹</button>
          <div class="header-info">
            <span class="cover-emoji-sm">{{ trip.coverEmoji }}</span>
            <div>
              <h2>{{ trip.name }}</h2>
              <p class="dest-label">{{ trip.destination }}</p>
            </div>
          </div>
          <div class="header-actions">
            <button class="share-btn" (click)="shareTrip(trip)">↑ Chia sẻ</button>
            <button class="add-btn-sm" (click)="showAddItemModal.set(true)">+</button>
          </div>
        </div>

        <div class="day-tabs-wrap">
          <div class="day-tabs">
            @for (day of trip.days; track day.date; let i = $index) {
              <button
                class="day-tab"
                [class.active]="activeDayIndex() === i"
                (click)="activeDayIndex.set(i)"
              >
                <span class="day-num">Ngày {{ i + 1 }}</span>
                <span class="day-date">{{ formatShortDate(day.date) }}</span>
              </button>
            }
          </div>
        </div>

        <div class="page-content">
          @if (!activeDay() || activeDay()!.items.length === 0) {
            <div class="empty-day">
              <span>📋</span>
              <p>Chưa có hoạt động nào</p>
              <button class="btn" (click)="showAddItemModal.set(true)">Thêm hoạt động</button>
            </div>
          } @else {
            <div class="timeline">
              @for (item of activeDay()!.items; track item.id) {
                <div class="timeline-item">
                  <div class="time-col">{{ item.time || '—' }}</div>
                  <div class="dot" [style.background]="typeColor(item.type)"></div>
                  <div class="item-card">
                    <div class="item-header">
                      <span class="item-icon">{{ typeIcon(item.type) }}</span>
                      <span class="item-title">{{ item.title }}</span>
                      <button class="remove-item-btn" (click)="removeItem(item.id)">✕</button>
                    </div>
                    @if (item.note) {
                      <p class="item-note">{{ item.note }}</p>
                    }
                  </div>
                </div>
              }
            </div>
          }
        </div>
      </div>

      @if (showAddItemModal()) {
        <div class="modal-overlay" (click)="showAddItemModal.set(false)"></div>
        <div class="modal-sheet">
          <div class="modal-head">
            <h3>Thêm hoạt động</h3>
            <button class="modal-close" (click)="showAddItemModal.set(false)">✕</button>
          </div>
          <div class="modal-body">
            <label class="form-label">Tiêu đề *</label>
            <input class="form-input" [(ngModel)]="newItem.title" placeholder="VD: Tham quan Hội An" />

            <label class="form-label">Giờ</label>
            <input class="form-input" type="time" [(ngModel)]="newItem.time" />

            <label class="form-label">Loại</label>
            <select class="form-input" [(ngModel)]="newItem.type">
              <option value="place">🏛️ Địa điểm</option>
              <option value="food">🍜 Ăn uống</option>
              <option value="transport">🚗 Di chuyển</option>
              <option value="hotel">🏨 Lưu trú</option>
              <option value="other">📌 Khác</option>
            </select>

            <label class="form-label">Ghi chú</label>
            <textarea class="form-input" [(ngModel)]="newItem.note" placeholder="Ghi chú thêm..." rows="2"></textarea>

            <button class="btn btn-full" (click)="addItem()">Thêm hoạt động</button>
          </div>
        </div>
      }
    }

    <!-- ═══════ LIST VIEW ═══════ -->
    @if (!selectedTrip()) {
      <div class="screen">
        <div class="planner-header">
          <div>
            <h2>Lịch trình</h2>
            <p class="trip-count">{{ trips().length }} chuyến đi</p>
          </div>
          <button class="add-trip-btn" (click)="showCreateModal.set(true)">+</button>
        </div>

        <div class="page-content">
          @if (trips().length === 0) {
            <div class="empty-state">
              <span class="empty-svg-icon">
                <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="var(--gray-400)" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
                  <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/>
                  <line x1="8" y1="2" x2="8" y2="18"/>
                  <line x1="16" y1="6" x2="16" y2="22"/>
                </svg>
              </span>
              <h3>Chưa có chuyến đi nào</h3>
              <p>Bắt đầu lên kế hoạch cho chuyến du lịch đầu tiên của bạn</p>
              <button class="btn" (click)="showCreateModal.set(true)">Tạo chuyến đi</button>
            </div>
          } @else {
            <div class="trip-list">
              @for (trip of trips(); track trip.id) {
                <div class="trip-card" (click)="openTrip(trip)">
                  <div class="trip-cover" [style.background]="coverGradient(trip.coverEmoji)">
                    <span class="cover-emoji">{{ trip.coverEmoji }}</span>
                  </div>
                  <div class="trip-info">
                    <h4>{{ trip.name }}</h4>
                    <p class="trip-dest">{{ trip.destination }}</p>
                    <div class="trip-meta">
                      <span>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-1px;margin-right:3px">
                          <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
                        </svg>{{ formatDateRange(trip) }}</span>
                      <span class="trip-dur">{{ tripDuration(trip) }}</span>
                    </div>
                  </div>
                  <button class="delete-btn" (click)="deleteTrip(trip.id, $event)">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
                    </svg>
                  </button>
                </div>
              }
            </div>
          }
        </div>
      </div>

      @if (showCreateModal()) {
        <div class="modal-overlay" (click)="showCreateModal.set(false)"></div>
        <div class="modal-sheet">
          <div class="modal-head">
            <h3>Chuyến đi mới</h3>
            <button class="modal-close" (click)="showCreateModal.set(false)">✕</button>
          </div>
          <div class="modal-body">
            <label class="form-label">Tên chuyến đi *</label>
            <input class="form-input" [(ngModel)]="newTrip.name" placeholder="Hà Nội - Đà Nẵng 2026" />

            <label class="form-label">Điểm đến *</label>
            <input class="form-input" [(ngModel)]="newTrip.destination" placeholder="Đà Nẵng" />

            <label class="form-label">Biểu tượng</label>
            <div class="emoji-picker">
              @for (e of coverEmojis; track e) {
                <button
                  class="emoji-opt"
                  [class.selected]="newTrip.coverEmoji === e"
                  (click)="newTrip.coverEmoji = e"
                >{{ e }}</button>
              }
            </div>

            <div class="date-row">
              <div class="date-col">
                <label class="form-label">Ngày đi</label>
                <input class="form-input" type="date" [(ngModel)]="newTrip.startDate" />
              </div>
              <div class="date-col">
                <label class="form-label">Ngày về</label>
                <input class="form-input" type="date" [(ngModel)]="newTrip.endDate" />
              </div>
            </div>

            <button class="btn btn-full" (click)="createTrip()">Tạo chuyến đi</button>
          </div>
        </div>
      }
    }
  `,
  styles: [`
    .planner-header {
      background: linear-gradient(160deg, #0F1628 0%, #131726 100%);
      padding: 20px var(--spacing) 16px;
      padding-top: calc(20px + env(safe-area-inset-top));
      display: flex; align-items: flex-start; justify-content: space-between;
      flex-shrink: 0;
      border-bottom: 1px solid rgba(255,255,255,0.07);
    }
    .planner-header h2 { color: #fff; font-size: 22px; margin-bottom: 2px; }
    .trip-count { color: rgba(255,255,255,0.75); font-size: 12px; }

    .add-trip-btn {
      width: 40px; height: 40px;
      background: var(--primary); border: none; border-radius: 50%;
      color: #fff; font-size: 24px; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
    }

    .trip-list { display: flex; flex-direction: column; gap: 12px; }

    .trip-card {
      display: flex; align-items: center; gap: 12px;
      background: var(--bg-card); border-radius: var(--radius-lg);
      box-shadow: var(--shadow-sm); overflow: hidden;
      cursor: pointer; border: 1px solid var(--gray-200);
    }
    .trip-cover {
      flex: 0 0 72px; height: 80px;
      display: flex; align-items: center; justify-content: center;
    }
    .cover-emoji { font-size: 36px; }
    .trip-info { flex: 1; min-width: 0; padding: 10px 0; }
    .trip-info h4 {
      font-size: 14px; font-weight: 700; margin-bottom: 2px;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .trip-dest { font-size: 12px; color: var(--gray-400); margin-bottom: 6px; }
    .trip-meta { display: flex; align-items: center; gap: 8px; font-size: 11px; color: var(--gray-600); }
    .trip-dur {
      background: var(--primary-light); color: var(--primary);
      padding: 2px 8px; border-radius: var(--radius-full); font-weight: 600; font-size: 11px;
    }
    .delete-btn {
      flex: 0 0 44px; height: 80px;
      background: none; border: none; font-size: 18px; cursor: pointer;
      color: var(--gray-400); display: flex; align-items: center; justify-content: center;
    }

    .empty-state {
      display: flex; flex-direction: column; align-items: center;
      gap: 10px; padding: 60px 20px; text-align: center;
    }
    .empty-svg-icon { display: flex; align-items: center; justify-content: center; }
    .empty-state h3 { font-size: 18px; }
    .empty-state p { font-size: 13px; color: var(--gray-600); max-width: 220px; line-height: 1.5; }

    .detail-header {
      background: linear-gradient(160deg, #0F1628 0%, #131726 100%);
      padding: 16px var(--spacing) 14px;
      padding-top: calc(16px + env(safe-area-inset-top));
      display: flex; align-items: center; gap: 10px;
      flex-shrink: 0;
      border-bottom: 1px solid rgba(255,255,255,0.07);
    }
    .back-btn {
      background: rgba(255,255,255,0.2); border: none; color: #fff;
      font-size: 22px; width: 36px; height: 36px; border-radius: 50%;
      cursor: pointer; display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }
    .header-info { flex: 1; display: flex; align-items: center; gap: 8px; min-width: 0; }
    .header-info h2 {
      color: #fff; font-size: 17px;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .cover-emoji-sm { font-size: 24px; flex-shrink: 0; }
    .dest-label { color: rgba(255,255,255,0.75); font-size: 11px; }
    .header-actions { display: flex; align-items: center; gap: 8px; }
    .share-btn {
      background: rgba(255,255,255,0.2); color: #fff;
      border: none; border-radius: var(--radius-md);
      padding: 8px 14px; font-size: 13px; font-weight: 700;
      cursor: pointer; font-family: 'Plus Jakarta Sans', sans-serif;
    }
    .add-btn-sm {
      flex-shrink: 0; width: 34px; height: 34px;
      background: var(--primary); border: none; border-radius: 50%;
      color: #fff; font-size: 22px; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
    }

    .day-tabs-wrap {
      background: #0F1628; border-bottom: 1px solid rgba(255,255,255,0.08);
      flex-shrink: 0;
    }
    .day-tabs {
      display: flex; overflow-x: auto; gap: 4px; padding: 8px 12px;
      scrollbar-width: none;
    }
    .day-tabs::-webkit-scrollbar { display: none; }
    .day-tab {
      flex-shrink: 0; display: flex; flex-direction: column; align-items: center;
      gap: 2px; padding: 6px 14px; border-radius: var(--radius-md);
      border: none; background: rgba(255,255,255,0.15); color: rgba(255,255,255,0.8);
      cursor: pointer;
    }
    .day-tab.active { background: #fff; color: var(--primary); }
    .day-num { font-size: 11px; font-weight: 700; }
    .day-date { font-size: 10px; opacity: 0.8; }

    .timeline { display: flex; flex-direction: column; }
    .timeline-item {
      display: flex; align-items: flex-start; gap: 10px;
      position: relative; padding: 10px 0;
    }
    .timeline-item:not(:last-child)::after {
      content: ''; position: absolute;
      left: calc(42px + 5px); top: 32px;
      width: 2px; bottom: 0;
      background: var(--gray-200);
    }
    .time-col {
      flex: 0 0 42px; font-size: 12px; font-weight: 700;
      color: var(--gray-600); text-align: right; padding-top: 2px;
    }
    .dot {
      flex: 0 0 10px; height: 10px; border-radius: 50%; margin-top: 4px;
      box-shadow: 0 0 0 3px var(--bg), 0 0 0 4px var(--gray-200);
    }
    .item-card {
      flex: 1; background: var(--bg-card); border-radius: var(--radius-md);
      border: 1px solid var(--gray-200); padding: 10px 12px;
      box-shadow: var(--shadow-sm);
    }
    .item-header { display: flex; align-items: center; gap: 6px; }
    .item-icon { font-size: 16px; flex-shrink: 0; }
    .item-title { flex: 1; font-size: 14px; font-weight: 600; }
    .remove-item-btn {
      background: none; border: none; color: var(--gray-400);
      font-size: 13px; cursor: pointer; padding: 0 2px;
    }
    .item-note { font-size: 12px; color: var(--gray-600); margin-top: 4px; line-height: 1.4; }

    .empty-day {
      display: flex; flex-direction: column; align-items: center;
      gap: 10px; padding: 48px 20px; text-align: center;
    }
    .empty-day span { font-size: 36px; }
    .empty-day p { font-size: 13px; color: var(--gray-600); }

    .modal-overlay {
      position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 200;
    }
    .modal-sheet {
      position: fixed; bottom: 0; left: 50%; transform: translateX(-50%);
      width: 100%; max-width: 430px; background: var(--bg-card);
      border-radius: 20px 20px 0 0; z-index: 201;
      max-height: 85dvh; overflow-y: auto;
      padding-bottom: calc(var(--bottom-nav-h) + env(safe-area-inset-bottom));
      border-top: 1px solid rgba(255,255,255,0.08);
    }
    .modal-head {
      display: flex; align-items: center; justify-content: space-between;
      padding: 16px var(--spacing) 12px; border-bottom: 1px solid var(--gray-200);
    }
    .modal-head h3 { font-size: 16px; }
    .modal-close {
      background: var(--gray-100); border: none; border-radius: 50%;
      width: 28px; height: 28px; cursor: pointer; font-size: 13px;
      display: flex; align-items: center; justify-content: center;
    }
    .modal-body { padding: var(--spacing); display: flex; flex-direction: column; gap: 12px; }

    .form-label { font-size: 12px; font-weight: 700; color: var(--gray-700); }
    .form-input {
      width: 100%; padding: 10px 12px;
      border: 1.5px solid var(--gray-200); border-radius: var(--radius-md);
      font-size: 14px; font-family: 'Plus Jakarta Sans', sans-serif;
      outline: none; background: var(--gray-100);
      box-sizing: border-box;
    }
    .form-input:focus { border-color: var(--primary); background: var(--bg-card-2); }
    textarea.form-input { resize: vertical; min-height: 60px; }

    .emoji-picker { display: flex; flex-wrap: wrap; gap: 8px; }
    .emoji-opt {
      width: 40px; height: 40px; border-radius: var(--radius-md);
      border: 2px solid var(--gray-200); background: var(--gray-100);
      font-size: 20px; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
    }
    .emoji-opt.selected { border-color: var(--primary); background: var(--primary-light); }

    .date-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .date-col { display: flex; flex-direction: column; gap: 4px; }

    .btn {
      padding: 13px 24px; background: var(--primary); color: #fff;
      border: none; border-radius: var(--radius-lg); font-size: 15px;
      font-weight: 700; cursor: pointer; font-family: 'Plus Jakarta Sans', sans-serif;
    }
    .btn-full { width: 100%; }
  `],
})
export class PlannerComponent {
  private tripService = inject(TripService);
  readonly trips = this.tripService.getAll();
  selectedTrip = signal<Trip | null>(null);
  activeDayIndex = signal(0);
  showCreateModal = signal(false);
  showAddItemModal = signal(false);

  coverEmojis = ['🏖️', '🏔️', '🌆', '🏝️', '🌸', '🌊', '🏯', '⛵', '🌿', '🎭'];

  newTrip = {
    name: '',
    destination: '',
    coverEmoji: '🏖️',
    startDate: todayPlus(7),
    endDate: todayPlus(10),
  };

  newItem: { title: string; time: string; type: ItemType; note: string } = {
    title: '', time: '', type: 'place', note: '',
  };

  activeDay = computed(() => {
    const trip = this.selectedTrip();
    if (!trip) return null;
    return trip.days[this.activeDayIndex()] ?? null;
  });

  openTrip(trip: Trip): void {
    this.selectedTrip.set(trip);
    this.activeDayIndex.set(0);
  }

  createTrip(): void {
    if (!this.newTrip.name.trim() || !this.newTrip.destination.trim()) return;
    if (!this.newTrip.startDate || !this.newTrip.endDate) return;
    if (this.newTrip.startDate > this.newTrip.endDate) return;

    this.tripService.create({ ...this.newTrip });
    this.showCreateModal.set(false);
    this.newTrip = {
      name: '', destination: '', coverEmoji: '🏖️',
      startDate: todayPlus(7), endDate: todayPlus(10),
    };
  }

  deleteTrip(id: string, event: Event): void {
    event.stopPropagation();
    if (confirm('Xóa chuyến đi này?')) {
      this.tripService.delete(id);
    }
  }

  addItem(): void {
    if (!this.newItem.title.trim()) return;
    const trip = this.selectedTrip();
    const day = this.activeDay();
    if (!trip || !day) return;

    this.tripService.addItem(trip.id, day.date, {
      title: this.newItem.title,
      time: this.newItem.time || undefined,
      type: this.newItem.type,
      note: this.newItem.note || undefined,
    });

    this.selectedTrip.set(this.tripService.getById(trip.id) ?? null);
    this.showAddItemModal.set(false);
    this.newItem = { title: '', time: '', type: 'place', note: '' };
  }

  removeItem(itemId: string): void {
    const trip = this.selectedTrip();
    const day = this.activeDay();
    if (!trip || !day) return;
    this.tripService.removeItem(trip.id, day.date, itemId);
    this.selectedTrip.set(this.tripService.getById(trip.id) ?? null);
  }

  typeIcon(type: ItemType): string { return TYPE_ICONS[type] ?? '📌'; }
  typeColor(type: ItemType): string { return TYPE_COLORS[type] ?? '#8E8E93'; }

  coverGradient(emoji: string): string {
    return COVER_GRADIENTS[emoji] ?? 'linear-gradient(135deg,#E8611A,#C4501A)';
  }

  formatDateRange(trip: Trip): string {
    return `${this.formatShortDate(trip.startDate)} – ${this.formatShortDate(trip.endDate)}`;
  }

  tripDuration(trip: Trip): string { return `${trip.days.length} ngày`; }

  formatShortDate(dateStr: string): string {
    const [, m, d] = dateStr.split('-');
    return `${parseInt(d)}/${parseInt(m)}`;
  }

  async shareTrip(trip: Trip): Promise<void> {
    const text = trip.days.map(d => {
      const items = d.items.map(i => `  • ${i.time ? i.time + ' ' : ''}${i.title}`).join('\n');
      return `📅 ${d.date}${items ? '\n' + items : ''}`;
    }).join('\n\n');

    const shareData = {
      title: `🗺️ ${trip.name}`,
      text: `Lịch trình: ${trip.destination}\n\n${text}`,
    };

    if (navigator.share) {
      try { await navigator.share(shareData); } catch {}
    } else {
      await navigator.clipboard.writeText(shareData.text).catch(() => {});
      alert('Đã sao chép lịch trình vào clipboard!');
    }
  }
}
