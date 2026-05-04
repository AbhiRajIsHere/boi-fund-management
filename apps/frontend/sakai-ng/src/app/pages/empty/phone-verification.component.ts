import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { finalize, map } from 'rxjs/operators';

// PrimeNG
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { RippleModule } from 'primeng/ripple';

import { environment } from '../../../environments/environment';
import { AppConfigService } from '../../core/services/app-config.service';

@Component({
  selector: 'app-phone-verification',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    ButtonModule,
    InputTextModule,
    RippleModule
  ],
  template: `
    <div class="bg-surface-50 dark:bg-surface-950 flex items-center justify-center min-h-screen min-w-[100vw] overflow-hidden">
      <div class="flex flex-col items-center justify-center">
        <div style="border-radius: 56px; padding: 0.3rem; background: linear-gradient(180deg, var(--primary-color) 10%, rgba(33, 150, 243, 0) 30%)">
          <div class="w-full bg-surface-0 dark:bg-surface-900 py-20 px-8 sm:px-20" style="border-radius: 53px">
            <div class="text-center mb-8">
              <div class="text-surface-900 dark:text-surface-0 text-3xl font-medium mb-4">Phone Verification</div>
              <span class="text-muted-color font-medium">Enter your registered mobile number to proceed.</span>
            </div>

            <div>
              <label for="phone" class="block text-surface-900 dark:text-surface-0 text-xl font-medium mb-2">Mobile Number</label>
              <input
                pInputText
                id="phone"
                type="text"
                placeholder="Enter 10-digit mobile number"
                class="w-full md:w-[30rem] mb-4"
                [(ngModel)]="phoneNumber"
                (keyup.enter)="onProceed()"
              />

              <div *ngIf="errorMessage" class="p-2 text-red-500 text-center mb-4">
                {{ errorMessage }}
              </div>

              <p-button
                label="Proceed"
                styleClass="w-full"
                (click)="onProceed()"
                [loading]="isLoading">
              </p-button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class PhoneVerificationComponent {
  phoneNumber = '';
  isLoading = false;
  errorMessage: string | null = null;

  private usersApiUrl = `${AppConfigService.config.apiUrl}/Users`;

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  // ---- Helpers ----
  /** Normalize any API shape to an array */
  private toArray(v: any): any[] {
    if (Array.isArray(v)) return v;
    if (Array.isArray(v?.$values)) return v.$values;   // .NET ref-preserving
    if (Array.isArray(v?.data)) return v.data;         // common envelope
    if (v && typeof v === 'object') return [v];        // single object
    return [];
  }

  /** Keep only digits; compare last 10 digits */
  private norm10(s: any): string {
    const digits = String(s ?? '').replace(/\D/g, '');
    return digits.slice(-10);
  }

  onProceed(): void {
    const input = this.norm10(this.phoneNumber);
    if (!input || input.length !== 10) {
      this.errorMessage = 'Please enter a valid 10-digit mobile number.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = null;

    // In production, prefer a filtered API endpoint (e.g., /Users?mobile=XXXXXXXXXX)
    this.http.get<any>(this.usersApiUrl).pipe(
      map(res => {
        const users = this.toArray(res);
        return users.find((u: any) => this.norm10(u?.mobile) === input);
      }),
      finalize(() => (this.isLoading = false))
    ).subscribe({
      next: (foundUser) => {
        if (foundUser) {
          console.log(`Phone number verified for user: ${foundUser.full_name ?? foundUser.username ?? 'User'}`);
          localStorage.setItem('verifiedMobile', this.norm10(foundUser.mobile));
          this.router.navigate(['/otp-verification']);
        } else {
          this.errorMessage = 'This mobile number is not registered in our system.';
          console.warn(`Verification failed: Phone number ${input} not found.`);
        }
      },
      error: (err) => {
        this.errorMessage = 'An error occurred while verifying your number. Please try again.';
        console.error('API error during phone verification:', err);
      }
    });
  }
}
