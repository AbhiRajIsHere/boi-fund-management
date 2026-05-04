import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';

type LoginRequest = { email: string; password: string; };
type LoginResponse = { Token: string }; // matches your controller casing

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private storageKey = 'access_token';

  login(email: string, password: string) {
    return this.http.post<LoginResponse>('/api/Token', { email, password } as LoginRequest)
      .pipe(
        tap(res => {
          if (res?.Token) {
            localStorage.setItem(this.storageKey, res.Token);
          }
        })
      );
  }

  logout() {
    localStorage.removeItem(this.storageKey);
  }

  get token(): string | null {
    return localStorage.getItem(this.storageKey);
  }

  isAuthenticated(): boolean {
    return !!this.token;
  }
}
