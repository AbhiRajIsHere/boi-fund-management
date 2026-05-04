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
  selector: 'app-aadhar-verification',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, ButtonModule, InputTextModule, RippleModule],
  template: `
    <div class="bg-surface-50 dark:bg-surface-950 flex items-center justify-center min-h-screen min-w-[100vw] overflow-hidden">
      <div class="flex flex-col items-center justify-center">
        <div style="border-radius: 56px; padding: 0.3rem; background: linear-gradient(180deg, var(--primary-color) 10%, rgba(33, 150, 243, 0) 30%)">
          <div class="w-full bg-surface-0 dark:bg-surface-900 py-20 px-8 sm:px-20" style="border-radius: 53px">
            <div class="text-center mb-8">
              <div class="text-surface-900 dark:text-surface-0 text-3xl font-medium mb-4">Aadhaar Verification</div>
              <span class="text-muted-color font-medium">Enter your 12-digit Aadhaar number to proceed.</span>
            </div>

            <div>
              <label for="aadhaar" class="block text-surface-900 dark:text-surface-0 text-xl font-medium mb-2">Aadhaar Number</label>
              <input
                pInputText
                id="aadhaar"
                type="text"
                placeholder="Enter 12-digit Aadhaar number"
                class="w-full md:w-[30rem] mb-4"
                [(ngModel)]="aadhaar"
                (keyup.enter)="onProceed()"
                maxlength="14"
              />

              <div *ngIf="errorMessage" class="p-2 text-red-500 text-center mb-4">
                {{ errorMessage }}
              </div>

              <p-button label="Proceed" styleClass="w-full" (click)="onProceed()" [loading]="isLoading"></p-button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AadharVerificationComponent {
  private readonly TEST_AADHAAR = '123412341234'; // ← hardcoded pass-through

  aadhaar = '';
  isLoading = false;
  errorMessage: string | null = null;

    private usersApiUrl = `${AppConfigService.config.apiUrl}/Users`;

  constructor(private http: HttpClient, private router: Router) {}

  // ---------- helpers ----------
  private toArray(v: any): any[] {
    if (Array.isArray(v)) return v;
    if (Array.isArray(v?.$values)) return v.$values;
    if (Array.isArray(v?.data)) return v.data;
    if (v && typeof v === 'object') return [v];
    return [];
  }
  private norm12(s: any): string {
    return String(s ?? '').replace(/\D/g, '');
  }

  // Verhoeff tables + check
  private isValidVerhoeff(num: string): boolean {
    const d = [
      [0,1,2,3,4,5,6,7,8,9],
      [1,2,3,4,0,6,7,8,9,5],
      [2,3,4,0,1,7,8,9,5,6],
      [3,4,0,1,2,8,9,5,6,7],
      [4,0,1,2,3,9,5,6,7,8],
      [5,9,8,7,6,0,4,3,2,1],
      [6,5,9,8,7,1,0,4,3,2],
      [7,6,5,9,8,2,1,0,4,3],
      [8,7,6,5,9,3,2,1,0,4],
      [9,8,7,6,5,4,3,2,1,0]
    ];
    const p = [
      [0,1,2,3,4,5,6,7,8,9],
      [1,5,7,6,2,8,3,0,9,4],
      [5,8,0,3,7,9,6,1,4,2],
      [8,9,1,6,0,4,3,5,2,7],
      [9,4,5,3,1,2,6,8,7,0],
      [4,2,8,6,5,7,3,9,0,1],
      [2,7,9,3,8,0,6,4,1,5],
      [7,0,4,6,9,1,3,2,5,8]
    ];
    let c = 0;
    const arr = num.split('').reverse().map(n => parseInt(n, 10));
    for (let i = 0; i < arr.length; i++) c = d[c][p[i % 8][arr[i]]];
    return c === 0;
  }

  onProceed(): void {
    const input = this.norm12(this.aadhaar);

    // --- Hardcoded bypass for now ---
    if (input === this.TEST_AADHAAR) {
      localStorage.setItem('verifiedAadhaar', input);
      this.router.navigate(['/phone-verification']); // ← go to phone page
      return;
    }

    // Normal validation path
    if (input.length !== 12) {
      this.errorMessage = 'Please enter a valid 12-digit Aadhaar number.';
      return;
    }
    if (!this.isValidVerhoeff(input)) {
      this.errorMessage = 'Invalid Aadhaar number (checksum failed).';
      return;
    }

    this.isLoading = true;
    this.errorMessage = null;

    // Fallback: client-side filter (replace later with a server filter endpoint)
    this.http.get<any>(this.usersApiUrl).pipe(
      map(res => {
        const users = this.toArray(res);
        return users.find((u: any) => this.norm12(u?.aadhaar ?? u?.aadhar ?? u?.aadhaar_number) === input);
      }),
      finalize(() => (this.isLoading = false))
    ).subscribe({
      next: (foundUser) => {
        if (foundUser) {
          localStorage.setItem('verifiedAadhaar', input);
          this.router.navigate(['/phone-verification']); // ← next step
        } else {
          this.errorMessage = 'This Aadhaar number is not registered in our system.';
        }
      },
      error: () => {
        this.errorMessage = 'An error occurred while verifying your Aadhaar. Please try again.';
      }
    });
  }
}
