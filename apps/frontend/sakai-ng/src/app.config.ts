// src/app/app.config.ts

// Import the necessary symbols
import { ApplicationConfig, APP_INITIALIZER } from '@angular/core';
import { AppConfigService } from './app/core/services/app-config.service';

// Other imports...
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideRouter, withEnabledBlockingInitialNavigation, withInMemoryScrolling } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import Aura from '@primeng/themes/aura';
import { providePrimeNG } from 'primeng/config';
import { appRoutes } from './app.routes';

// Your existing interceptor (keep it)
import { authInterceptor } from './app/interceptors/auth.interceptor';
import { authTokenInterceptor } from './app/auth-token.interceptor';

// ⬇️ NEW: import the JWT header interceptor (file shown below)


// 1. Create this factory function. Angular will execute it.
export function initializeAppFactory(appConfigService: AppConfigService) {
  return () => appConfigService.loadAppConfig();
}

// 2. Modify your existing appConfig
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(
      appRoutes,
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }),
      withEnabledBlockingInitialNavigation()
    ),

    // Register HttpClient with BOTH interceptors.
    // Order matters: put authTokenInterceptor FIRST so the Authorization header is set
    // before your existing authInterceptor runs.
    provideHttpClient(
      withInterceptors([authTokenInterceptor, authInterceptor]),
      withFetch()
    ),

    // 3. APP_INITIALIZER (unchanged)
    {
      provide: APP_INITIALIZER,
      useFactory: initializeAppFactory,
      deps: [AppConfigService],
      multi: true
    },

    provideAnimationsAsync(),
    providePrimeNG({ theme: { preset: Aura, options: { darkModeSelector: '.app-dark' } } })
  ]
};