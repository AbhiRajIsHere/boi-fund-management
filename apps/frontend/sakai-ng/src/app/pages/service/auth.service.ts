import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { AppConfigService } from '../../core/services/app-config.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // 2. Construct the specific token endpoint URL from the base environment URL
  
  private tokenApiUrl = `${AppConfigService.config.apiUrl}/Token`;

  constructor(private http: HttpClient, private router: Router) {}

  login(email: string, password: string): Observable<any> {
    const body = { email: email.trim(), password };
    // 3. Use the new configurable URL for the login request
    return this.http.post<any>(this.tokenApiUrl, body);
  }

  logout(): void {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userRole');
    // Clear any other user-related data you might be storing
    localStorage.removeItem('userEmail');
    localStorage.removeItem('clfId');
    this.router.navigate(['/']);
  }

  isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expiry = payload.exp;
      return Math.floor(Date.now() / 1000) > expiry;
    } catch (e) {
      console.error('Token parsing error:', e);
      return true;
    }
  }
}