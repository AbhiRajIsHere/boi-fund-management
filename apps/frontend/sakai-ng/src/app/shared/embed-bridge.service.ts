// src/app/shared/embed-bridge.service.ts
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class EmbedBridgeService {
  private resolveReady?: () => void;
  private ready = new Promise<void>(res => (this.resolveReady = res));

  constructor() {
    // Fast-path: if a token is already present (normal app login), don't block
    if (localStorage.getItem('authToken')) {
      console.log('[EmbedBridge] token already present at startup');
      this.resolveReady?.();
    }

    // Listen for token from parent (iframe embedding)
    window.addEventListener('message', (e: MessageEvent) => {
      const d: any = e.data || {};
      if (d.type === 'TSW_TOKEN_SET') {
        if (d.token) localStorage.setItem('authToken', d.token);
        if (d.role)  localStorage.setItem('userRole', String(d.role).toLowerCase());
        if (d.clfId) localStorage.setItem('clfId', String(d.clfId));
        console.log('[EmbedBridge] token received from parent');
        this.resolveReady?.();
      }
    });

    // Ask parent for token (dev: '*' is fine; prod: set exact origin)
    try { window.parent?.postMessage({ type: 'TSW_TOKEN_REQUEST' }, '*'); } catch {}
  }

  ensureTokenReady(): Promise<void> {
    if (localStorage.getItem('authToken')) return Promise.resolve();
    return this.ready;
  }
}
