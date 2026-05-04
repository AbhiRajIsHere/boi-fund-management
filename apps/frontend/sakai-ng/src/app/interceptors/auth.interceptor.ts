// auth.interceptor.ts (AFTER - The Fix)
import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (
  req: HttpRequest<any>,
  next: HttpHandlerFn
): Observable<HttpEvent<any>> => {

  // --- The New Logic ---
  
  // 1. Check if the request ALREADY has an Authorization header.
  // This is the case for your embedded component, which sets it from the URL token.
  if (req.headers.has('Authorization')) {
    // If it does, do not touch the request. Let it pass through as-is.
    console.log('AuthInterceptor: Request already has an Authorization header. Skipping.');
    return next(req);
  }

  // --- Your Original Logic (Now as the fallback) ---

  // 2. If no header exists, proceed with the original logic for the main app.
  // This handles the normal, non-embedded parts of your application.
  const tokenFromStorage = localStorage.getItem('authToken');
  console.log('AuthInterceptor: Token from localStorage:', tokenFromStorage);

  if (tokenFromStorage) {
    // Clone the request and add the token from localStorage.
    const clonedRequest = req.clone({
      setHeaders: { Authorization: `Bearer ${tokenFromStorage}` }
    });
    return next(clonedRequest);
  }

  // 3. If no existing header and no token in localStorage, pass the original request.
  console.log('AuthInterceptor: No token found. Passing original request.');
  return next(req);
};