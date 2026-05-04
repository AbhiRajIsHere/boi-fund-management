// src/app/aadhaar/aadhaar.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AppConfigService } from '../../core/services/app-config.service';

interface ApiResponse { ret?: string; err?: string; [key: string]: any; }

@Injectable({ providedIn: 'root' })
export class AadhaarService {
  private base = AppConfigService.config.apiBaseUrl;
  constructor(private http: HttpClient) {}

  requestOtp(aadhaar: string): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.base}/otp`, { aadhaar });
  }

  verifyOtp(aadhaar: string, otp: string): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.base}/auth`, { aadhaar, otp });
  }

  fetchEKyc(aadhaar: string): Observable<any> {
    return this.http.post<any>(`${this.base}/ekyc`, { aadhaar });
  }
}
