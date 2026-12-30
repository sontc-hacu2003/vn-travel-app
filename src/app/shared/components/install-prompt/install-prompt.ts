import { Component, signal, OnInit, OnDestroy, PLATFORM_ID, Inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-install-prompt',
  standalone: true,
  template: `
    @if (show()) {
      <div class="install-banner">
        <span class="install-icon">📱</span>
        <div class="install-text">
          <strong>Thêm vào màn hình chính</strong>
          <span>Dùng như app thật, không cần mạng</span>
        </div>
        <div class="install-actions">
          <button class="install-btn" (click)="install()">Thêm</button>
          <button class="dismiss-btn" (click)="dismiss()">✕</button>
        </div>
      </div>
    }
  `,
  styles: [`
    .install-banner {
      position: fixed;
      bottom: calc(var(--bottom-nav-h) + 12px + env(safe-area-inset-bottom, 0px));
      left: 50%;
      transform: translateX(-50%);
      width: calc(100% - 32px);
      max-width: 400px;
      background: #1C1C1E;
      color: #fff;
      border-radius: 16px;
      padding: 14px 16px;
      display: flex;
      align-items: center;
      gap: 12px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.3);
      z-index: 999;
      animation: slideUp 0.3s ease;
    }
    @keyframes slideUp {
      from { transform: translateX(-50%) translateY(20px); opacity: 0; }
      to   { transform: translateX(-50%) translateY(0);    opacity: 1; }
    }
    .install-icon { font-size: 32px; flex-shrink: 0; }
    .install-text { flex: 1; display: flex; flex-direction: column; gap: 2px; }
    .install-text strong { font-size: 14px; font-weight: 700; }
    .install-text span { font-size: 12px; color: rgba(255,255,255,0.65); }
    .install-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
    .install-btn {
      background: #E8611A; color: #fff;
      border: none; border-radius: 10px;
      padding: 8px 16px; font-size: 13px; font-weight: 700;
      cursor: pointer;
    }
    .dismiss-btn {
      background: rgba(255,255,255,0.1); color: #fff;
      border: none; border-radius: 8px;
      width: 32px; height: 32px;
      font-size: 14px; cursor: pointer;
    }
  `]
})
export class InstallPromptComponent implements OnInit, OnDestroy {
  show = signal(false);
  private deferredPrompt: any = null;
  private timer: any = null;

  constructor(@Inject(PLATFORM_ID) private platformId: object) {}

  ngOnInit() {
    if (!isPlatformBrowser(this.platformId)) return;
    if (localStorage.getItem('pwa_dismissed')) return;
    if (window.matchMedia('(display-mode: standalone)').matches) return;

    window.addEventListener('beforeinstallprompt', (e: Event) => {
      e.preventDefault();
      this.deferredPrompt = e;
      this.timer = setTimeout(() => this.show.set(true), 30000);
    });
  }

  install() {
    if (this.deferredPrompt) {
      this.deferredPrompt.prompt();
      this.deferredPrompt.userChoice.then(() => {
        this.deferredPrompt = null;
        this.show.set(false);
      });
    } else {
      alert('Trên Safari: nhấn nút Share ↑ → "Thêm vào màn hình chính"');
      this.dismiss();
    }
  }

  dismiss() {
    this.show.set(false);
    localStorage.setItem('pwa_dismissed', '1');
  }

  ngOnDestroy() {
    if (this.timer) clearTimeout(this.timer);
  }
}
