import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-date-picker',
  standalone: true,
  template: `
    <!-- Trigger button -->
    <button class="dp-trigger" (click)="open()">
      <span class="dp-label">{{ label }}</span>
      <span class="dp-value">{{ displayValue }}</span>
    </button>

    <!-- Backdrop + bottom sheet -->
    @if (isOpen) {
      <div class="dp-backdrop" (click)="close()"></div>
      <div class="dp-sheet">
        <div class="dp-header">
          <button class="dp-nav" (click)="prevMonth()">‹</button>
          <span class="dp-month-year">{{ monthLabel }}</span>
          <button class="dp-nav" (click)="nextMonth()">›</button>
        </div>

        <div class="dp-weekdays">
          <span>T2</span><span>T3</span><span>T4</span>
          <span>T5</span><span>T6</span><span>T7</span><span>CN</span>
        </div>

        <div class="dp-days">
          @for (cell of cells; track $index) {
            @if (cell.day === 0) {
              <span class="dp-empty"></span>
            } @else {
              <button
                class="dp-day"
                [class.selected]="cell.selected"
                [class.today]="cell.today"
                [class.disabled]="cell.disabled"
                [disabled]="cell.disabled"
                (click)="selectDay(cell.iso)"
              >{{ cell.day }}</button>
            }
          }
        </div>

        <button class="dp-close-btn" (click)="close()">Đóng</button>
      </div>
    }
  `,
  styles: [`
    :host { display: block; position: relative; }

    .dp-trigger {
      width: 100%; background: transparent; border: none;
      text-align: left; cursor: pointer; padding: 0;
      display: flex; flex-direction: column; gap: 3px;
    }
    .dp-label {
      font-size: 10px; color: var(--gray-600);
      font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;
    }
    .dp-value {
      font-size: 14px; font-weight: 700; color: var(--gray-900);
    }

    .dp-backdrop {
      position: fixed; inset: 0; z-index: 100;
      background: rgba(0,0,0,0.4);
    }

    .dp-sheet {
      position: fixed; bottom: 0; left: 0; right: 0;
      z-index: 101;
      background: var(--bg-card);
      border-top: 1px solid rgba(255,255,255,0.08);
      border-radius: 20px 20px 0 0;
      padding: 20px 16px 32px;
      box-shadow: 0 -8px 40px rgba(0,0,0,0.5);
      animation: slideUp 0.25s ease;
    }

    @keyframes slideUp {
      from { transform: translateY(100%); }
      to   { transform: translateY(0); }
    }

    .dp-header {
      display: flex; align-items: center; justify-content: space-between;
      margin-bottom: 18px;
    }
    .dp-nav {
      width: 36px; height: 36px; border: none; background: var(--gray-100);
      border-radius: 50%; font-size: 20px; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      color: var(--gray-700);
      &:active { background: var(--gray-200); }
    }
    .dp-month-year {
      font-size: 17px; font-weight: 700; color: var(--gray-900);
      text-transform: capitalize;
    }

    .dp-weekdays {
      display: grid; grid-template-columns: repeat(7, 1fr);
      margin-bottom: 8px;
      span {
        text-align: center; font-size: 11px; font-weight: 600;
        color: var(--gray-600); padding: 4px 0;
      }
    }

    .dp-days {
      display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px;
    }

    .dp-empty { }

    .dp-day {
      aspect-ratio: 1; border: none; border-radius: 50%;
      font-size: 14px; font-weight: 500; cursor: pointer;
      background: transparent; color: var(--gray-700);
      display: flex; align-items: center; justify-content: center;
      width: 100%; font-family: 'Plus Jakarta Sans', sans-serif;
      transition: background 0.15s;

      &:hover:not(:disabled) { background: var(--gray-100); }

      &.today { color: var(--primary); font-weight: 700; }

      &.selected {
        background: var(--primary) !important;
        color: #fff !important; font-weight: 700;
      }

      &.disabled { color: var(--gray-400); cursor: default; }
    }

    .dp-close-btn {
      margin-top: 16px; width: 100%; padding: 13px;
      background: var(--gray-100); border: none; border-radius: 12px;
      font-size: 15px; font-weight: 600; color: var(--gray-700);
      cursor: pointer; font-family: 'Plus Jakarta Sans', sans-serif;
      &:active { background: var(--gray-200); }
    }
  `]
})
export class DatePickerComponent implements OnChanges {
  @Input() label   = 'Ngày';
  @Input() value   = '';  // YYYY-MM-DD
  @Input() min     = '';  // YYYY-MM-DD
  @Output() valueChange = new EventEmitter<string>();

  isOpen = false;
  viewYear  = 0;
  viewMonth = 0; // 0-based

  get displayValue(): string {
    if (!this.value) return 'Chọn ngày';
    const [y, m, d] = this.value.split('-').map(Number);
    const days = ['CN','T2','T3','T4','T5','T6','T7'];
    const wd = new Date(y, m - 1, d).getDay();
    return `${days[wd]}, ${d}/${m}/${y}`;
  }

  get monthLabel(): string {
    return new Date(this.viewYear, this.viewMonth, 1)
      .toLocaleDateString('vi-VN', { month: 'long', year: 'numeric' });
  }

  get cells(): { day: number; iso: string; selected: boolean; today: boolean; disabled: boolean }[] {
    const firstDow = new Date(this.viewYear, this.viewMonth, 1).getDay(); // 0=Sun
    // Convert to Mon-first (Mon=0 ... Sun=6)
    const offset = (firstDow + 6) % 7;
    const daysInMonth = new Date(this.viewYear, this.viewMonth + 1, 0).getDate();
    const todayStr = this.isoToday();
    const minStr   = this.min || todayStr;

    const result = [];
    for (let i = 0; i < offset; i++) result.push({ day: 0, iso: '', selected: false, today: false, disabled: false });
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${this.viewYear}-${String(this.viewMonth + 1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      result.push({
        day: d,
        iso,
        selected: iso === this.value,
        today:    iso === todayStr,
        disabled: iso < minStr,
      });
    }
    return result;
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['value'] && this.value) {
      const [y, m] = this.value.split('-').map(Number);
      this.viewYear  = y;
      this.viewMonth = m - 1;
    }
    if (!this.value) {
      const now = new Date();
      this.viewYear  = now.getFullYear();
      this.viewMonth = now.getMonth();
    }
  }

  open() {
    // Ensure view is at value's month on open
    if (this.value) {
      const [y, m] = this.value.split('-').map(Number);
      this.viewYear  = y;
      this.viewMonth = m - 1;
    }
    this.isOpen = true;
  }

  close() { this.isOpen = false; }

  prevMonth() {
    if (this.viewMonth === 0) { this.viewMonth = 11; this.viewYear--; }
    else this.viewMonth--;
  }

  nextMonth() {
    if (this.viewMonth === 11) { this.viewMonth = 0; this.viewYear++; }
    else this.viewMonth++;
  }

  selectDay(iso: string) {
    this.valueChange.emit(iso);
    this.isOpen = false;
  }

  private isoToday(): string {
    const t = new Date();
    return `${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`;
  }
}
