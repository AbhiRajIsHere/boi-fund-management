import { Component, AfterViewInit, OnDestroy, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClfVoCreditsComponent } from '../pages/empty/clf-vo-credits.component';

@Component({
  selector: 'app-embed-credits',
  standalone: true,
  imports: [CommonModule, ClfVoCreditsComponent],
  template: `
    <div id="embed-root" style="padding:0;margin:0;">
      <app-clf-vo-credits></app-clf-vo-credits>
    </div>
  `
})
export class EmbedCreditsComponent implements AfterViewInit, OnDestroy {
  private ro?: ResizeObserver;
  private intervalId?: number;

  constructor(private zone: NgZone) {}

  ngAfterViewInit() {
    const sendHeight = () => {
      const h =
        document.documentElement.scrollHeight ||
        document.body.scrollHeight ||
        0;
      window.parent?.postMessage({ type: 'EMBED_HEIGHT', height: h }, '*');
    };

    // initial ping
    setTimeout(sendHeight, 300);

    // ✅ Safe feature check, then instantiate (no optional chaining after `new`)
    const RO =
      (window as any).ResizeObserver as
        | (new (cb: ResizeObserverCallback) => ResizeObserver)
        | undefined;

    if (RO) {
      this.ro = new RO(() => sendHeight());
      this.ro.observe(document.documentElement);
    }

    // Fallback periodic check
    this.intervalId = window.setInterval(sendHeight, 1000);
  }

  ngOnDestroy() {
    this.ro?.disconnect();
    if (this.intervalId) window.clearInterval(this.intervalId);
  }
}
