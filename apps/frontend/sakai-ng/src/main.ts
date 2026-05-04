// src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withFetch } from '@angular/common/http';

import { AppComponent } from './app.component';
import { appConfig } from './app.config';

// 👉 import the routes with the correct name *and* correct path
import { appRoutes } from './app.routes'; // NOTE: path is './app.routes', not './app/app.routes'

/**
 * --- EARLY TOKEN BOOTSTRAP (works for normal app and iframe) ---
 * 1) Read ?token=... from the URL and stash it before Angular starts,
 *    so your JWT interceptor can attach Authorization on the very first request.
 */
const url = new URL(window.location.href);
const tokenFromUrl = url.searchParams.get('token');
if (tokenFromUrl) {
  localStorage.setItem('access_token', tokenFromUrl);
  console.log('[BOOT] token set from URL:', tokenFromUrl.slice(0, 16) + '…');

  url.searchParams.delete('token');
  window.history.replaceState({}, '', url.toString());
}

window.addEventListener('message', (e: MessageEvent) => {
  if (e?.data?.type === 'SET_TOKEN' && typeof e.data.token === 'string') {
    localStorage.setItem('access_token', e.data.token);
    console.log('[BOOT] token set via postMessage:', e.data.token.slice(0, 16) + '…');
    // location.reload(); // uncomment if you use postMessage and first call fired too early
  }
}, { once: true });

console.log('[BOOT] token visible now:', localStorage.getItem('access_token')?.slice(0, 16) + '…' );

bootstrapApplication(AppComponent, {
  ...appConfig,
  providers: [
    ...(appConfig?.providers ?? []),
    provideRouter(appRoutes),
  ]
}).catch((err) => console.error(err));
