import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { CommonModule } from '@angular/common';
import { RecaptchaModule, RecaptchaFormsModule } from 'ng-recaptcha';


@Component({
  selector: 'app-otp-captcha',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,          // ✅ Enables ngModel
    InputTextModule,
    ButtonModule,
    ReactiveFormsModule,
    RecaptchaModule,
    RecaptchaFormsModule
  ],
  template: `
    <div class="card w-[30rem] mx-auto mt-12 p-6">
      <h2 class="text-xl font-semibold mb-4">Verify OTP & Captcha</h2>

      <div class="mb-4">
        <label>Mobile Number</label>
        <input pInputText [(ngModel)]="mobile" placeholder="Enter mobile number" class="w-full" />
      </div>

      <div class="mb-4">
        <label>Enter OTP</label>
        <input pInputText [(ngModel)]="otp" placeholder="Enter OTP (Hint: 123456)" class="w-full" />
      </div>

      <div class="mb-4">
        <form [formGroup]="aFormGroup!">
  <re-captcha 
    formControlName="recaptcha" 
    [siteKey]="siteKey">
  </re-captcha>
</form>

      </div>

      <p-button label="Verify" (click)="verify()" class="w-full p-button-success" />
    </div>
  `
})
export class OtpCaptchaComponent implements OnInit {
  mobile: string = '';
  otp: string = '';
  enteredCaptcha: string = '';
  captchaCode: string = '';
  protected aFormGroup?: FormGroup;
  constructor(private router: Router,private formBuilder: FormBuilder) {
    
  }

  ngOnInit() {
    this.aFormGroup = this.formBuilder.group({
      recaptcha: ['', Validators.required]
    });
  }

  siteKey: string= '6LeDKhgrAAAAAMm5vA-QNe6zwCheL2AvN09IrH4i';

  verify() {
    if (this.otp !== '123456') {
      alert('Invalid OTP!');
      return;
    }

    if (this.enteredCaptcha !== this.captchaCode) {
      alert('Invalid CAPTCHA!');
      return;
    }

    this.router.navigate(['/pages/profile-management']);
  }
}
