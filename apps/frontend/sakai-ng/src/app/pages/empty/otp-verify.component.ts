// src/app/aadhaar/otp-verify.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';

import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { AadhaarService } from '../service/aadhaar.service'; // Service can remain for now
import { MessageModule } from 'primeng/message';

@Component({
  selector: 'app-otp-verify',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    InputTextModule,
    ButtonModule,
    RouterModule,
    MessageModule
  ],
  template: `
    <div class="p-fluid p-formgrid p-grid">
      <div class="p-col-12">
        <p>OTP sent to your registered mobile/email.</p>
      </div>
      <div class="p-field p-col-12">
        <label for="otp">Enter OTP</label>
        <input id="otp" pInputText [(ngModel)]="otp" maxlength="6" placeholder="Enter any value to continue" />
      </div>
      <div class="p-col-12">
        <button pButton label="Verify OTP"
                (click)="verify()"
                [disabled]="!otp"></button>
      </div>
      <p-message *ngIf="error" severity="error" text="{{error}}"></p-message>
    </div>
  `
})
export class OtpVerifyComponent implements OnInit {
  aadhaar = '';
  otp = '';
  error = '';

  constructor(
    private route: ActivatedRoute,
    private svc: AadhaarService, // Kept for consistency, but not used in verify()
    private router: Router
  ) {}

  ngOnInit() {
    this.route.queryParams.subscribe(p => this.aadhaar = p['aadhaar'] || '');
  }

  //
  // --- THIS IS THE CORRECTED FUNCTION ---
  //
  verify() {
    this.error = ''; // Clear any previous errors

    // We are NOT calling the service.
    // We are bypassing the API call and navigating directly.
    console.log('OTP verification bypassed in OtpVerifyComponent. Navigating...');
    
    // Navigate to the next page as if the OTP was successful.
    this.router.navigate(['aadhaar/ekyc-result'], { queryParams: { aadhaar: this.aadhaar } });
  }
}