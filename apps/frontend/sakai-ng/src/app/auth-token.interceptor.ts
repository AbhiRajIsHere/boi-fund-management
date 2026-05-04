// src/app/interceptors/auth-token.interceptor.ts
import { HttpInterceptorFn } from '@angular/common/http';
import { isDevMode } from '@angular/core';
import { AppConfigService } from './core/services/app-config.service';

// ⬇️ PICK THE ONE that matches your project structure and delete the other two:
//// import { AppConfigService } from '../app/core/services/app-config.service';
//// import { AppConfigService } from '../core/services/app-config.service';


export const authTokenInterceptor: HttpInterceptorFn = (req, next) => {
  // Safely call optional helpers if they exist
  const tryResolveStaticToken = (): string | null => {
    try {
      const anySvc = AppConfigService as any;
      if (anySvc && typeof anySvc.resolveAuthToken === 'function') {
        return anySvc.resolveAuthToken() ?? null;
      }
    } catch { /* ignore */ }
    return null;
  };

  const tryIsStaticMode = (): boolean => {
    try {
      const anySvc = AppConfigService as any;
      if (anySvc && typeof anySvc.isStaticTokenMode === 'function') {
        return !!anySvc.isStaticTokenMode();
      }
    } catch { /* ignore */ }
    return false;
  };

  // Fallback order:
  // 1) access_token
  // 2) authToken
  // 3) AppConfigService.resolveAuthToken()  (if present)
  // 4) ''
  const token =
    localStorage.getItem('access_token') ??
    localStorage.getItem('authToken') ??
    tryResolveStaticToken() ??
    '';

  if (isDevMode()) {
    // Dev-only diagnostics (won't crash if helpers missing)
    console.log(
      '[authTokenInterceptor] staticMode=', tryIsStaticMode(),
      'authHeader=', token ? 'present' : 'missing'
    );
  }

  if (token) {
    req = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
  } else if (req.headers.has('Authorization')) {
    // Avoid sending a stale/empty header
    req = req.clone({ headers: req.headers.delete('Authorization') });
  }

  return next(req);
};
