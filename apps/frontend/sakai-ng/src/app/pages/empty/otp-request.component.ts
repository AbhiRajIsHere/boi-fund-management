// src/app/aadhaar/otp-request.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';

import { RouterModule, Router } from '@angular/router';
import { AadhaarService } from '../service/aadhaar.service';

@Component({
  selector: 'app-otp-request',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    InputTextModule,
    ButtonModule,
    RouterModule
  ],
  template: `
    <div class="p-fluid p-formgrid p-grid">
      <div class="p-field p-col-12">
        <label for="aadhaar">Aadhaar Number</label>
        <input id="aadhaar" pInputText [(ngModel)]="aadhaar" maxlength="12" />
      </div>
      <div class="p-col-12">
        <button pButton label="Send OTP"
                (click)="sendOtp()"
                [disabled]="!aadhaar"></button>
      </div>
      <p-message *ngIf="error" severity="error" text="{{error}}"></p-message>
    </div>
  `
})
export class OtpRequestComponent {
  aadhaar = '';
  error = '';
  constructor(
    private svc: AadhaarService,
    private router: Router
  ) {}
  sendOtp() {
    this.error = '';
    this.svc.requestOtp(this.aadhaar).subscribe({
      next: res => {
        if (res.ret === 'y') {
          this.router.navigate(['aadhaar/otp-verify'], { queryParams: { aadhaar: this.aadhaar } });
        } else {
          this.error = `OTP failed: ${res.err}`;
        }
      },
      error: () => this.error = 'Network error, please try again.'
    });
  }
}
