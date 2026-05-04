import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputMaskModule } from 'primeng/inputmask';
import { PasswordModule } from 'primeng/password';
import { DropdownModule } from 'primeng/dropdown';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { FluidModule } from 'primeng/fluid';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { AppConfigService } from '../../core/services/app-config.service';

@Component({
    selector: 'app-profile-management',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ButtonModule,
        InputTextModule,
        InputMaskModule,
        PasswordModule,
        DropdownModule,
        DialogModule,
        ToastModule,
        FluidModule
    ],
    providers: [MessageService],
    template: `
        <div class="flex justify-start mb-4">
  <p-button label="Change Password" icon="pi pi-lock" class="p-button-primary" (click)="changePasswordDialogVisible = true"></p-button>
  
</div>

<!-- User Info Card -->
<div class="card p-4 shadow-md bg-gray-50 border border-gray-200 w-full md:w-1/2">
  <div class="text-xl font-semibold mb-2">Logged In User Info</div>
  <p><strong>Role:</strong> {{ loggedInUser?.full_name }}</p>
  <p><strong>Username:</strong> {{ loggedInUser?.email }}</p>
</div>

<!-- 🔒 Change Password Form Dialog -->
<p-dialog 
  header="Change Password"
  [(visible)]="changePasswordDialogVisible"
  [modal]="true"
  [style]="{ width: '35vw' }"
  [breakpoints]="{ '960px': '90vw' }"
>
  <div class="flex flex-col gap-4 p-2">
    <div class="flex flex-col gap-2">
      <label for="currentPassword">Current Password</label>
      <p-password id="currentPassword" [(ngModel)]="passwordData.currentPassword" class="w-full" toggleMask required />
    </div>
    <div class="flex flex-col gap-2">
      <label for="newPassword">New Password</label>
      <p-password id="newPassword" [(ngModel)]="passwordData.newPassword" class="w-full" toggleMask required />
    </div>
    <div class="flex flex-col gap-2">
      <label for="confirmPassword">Confirm New Password</label>
      <p-password id="confirmPassword" [(ngModel)]="passwordData.confirmPassword" class="w-full" toggleMask required />
    </div>
  </div>

  <ng-template #footer>
    <p-button label="Cancel" icon="pi pi-times" class="p-button-text" (click)="changePasswordDialogVisible = false"></p-button>
    <p-button label="Submit" icon="pi pi-check" class="p-button-primary" (click)="confirmPasswordChange()"></p-button>
  </ng-template>
</p-dialog>

<!-- 🔄 Confirm Dialog -->
<p-dialog 
  header="Confirm Password Change" 
  [(visible)]="passwordDialog" 
  [breakpoints]="{ '960px': '75vw' }" 
  [style]="{ width: '30vw' }" 
  [modal]="true"
>
  <p>Are you sure you want to change your password? This action cannot be undone.</p>
  <ng-template #footer>
    <p-button label="Cancel" icon="pi pi-times" class="p-button-text" (click)="passwordDialog = false"></p-button>
    <p-button label="Confirm" icon="pi pi-check" class="p-button-primary" (click)="changePassword()"></p-button>
  </ng-template>
</p-dialog>

<!-- ✅ Toast -->
<p-toast></p-toast>
    `
})
export class ProfileManagementComponent implements OnInit {
    
    // 2. DEFINE the base API URL from environment
    private apiUrl = AppConfigService.config.apiUrl;

    passwordData = {
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      };
    
      changePasswordDialogVisible = false;
      passwordDialog = false;
    
      constructor(private messageService: MessageService, private http: HttpClient) {}
    
      loggedInUser: any = null;

ngOnInit(): void {
  const email = localStorage.getItem('userEmail');
  if (email) {
    this.http.get<any>(`${this.apiUrl}/Users/byemail/${email}`).subscribe({
      next: (user) => {
        this.loggedInUser = user;
      },
      error: (err) => {
        console.error('❌ Failed to fetch user details:', err);
      }
    });
  }
}

    
      confirmPasswordChange(): void {
  const { currentPassword, newPassword, confirmPassword } = this.passwordData;

  if (!currentPassword || !newPassword || !confirmPassword) {
    this.messageService.add({ severity: 'error', summary: 'Error', detail: 'All fields are required.' });
    return;
  }

  if (!this.isValidPassword(newPassword)) {
    this.messageService.add({
      severity: 'error',
      summary: 'Weak Password',
      detail: 'Password must be at least 8 characters, contain letters, numbers, and special characters.'
    });
    return;
  }

  if (newPassword === currentPassword) {
    this.messageService.add({ severity: 'error', summary: 'Error', detail: 'New password cannot be the same as current password.' });
    return;
  }

  if (newPassword !== confirmPassword) {
    this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Passwords do not match.' });
    return;
  }

  const userEmail = localStorage.getItem('userEmail') || '';
  if (newPassword.toLowerCase().includes(userEmail.toLowerCase())) {
    this.messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: 'Password should not contain or be the same as your username/email.'
    });
    return;
  }

  // All validations passed
  this.passwordDialog = true;
}

    
      changePassword(): void {
        if (this.passwordData.newPassword !== this.passwordData.confirmPassword) {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Passwords do not match!' });
          return;
        }
      
        const email = localStorage.getItem('userEmail');
        if (!email) {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Email not found in session.' });
          return;
        }
      
        const payload = {
          email: email,
          currentPassword: this.passwordData.currentPassword,
          newPassword: this.passwordData.newPassword
        };
      
        this.http.post<any>(`${this.apiUrl}/Users/change-password`, payload).subscribe({
  next: (res) => {
    const msg = typeof res === 'string' ? res : res?.message || 'Password changed successfully';
    this.messageService.add({ severity: 'success', summary: 'Success', detail: msg });
    this.passwordDialog = false;
    this.changePasswordDialogVisible = false;
    this.passwordData = { currentPassword: '', newPassword: '', confirmPassword: '' };
  },
  error: (err) => {
    console.error('❌ Change password failed:', err);
    let msg = 'Password change failed';
    if (typeof err.error === 'string') msg = err.error;
    else if (err.error?.message) msg = err.error.message;
    this.messageService.add({ severity: 'error', summary: 'Error', detail: msg });
  }
});

      }
      
      
    
      isValidPassword(password: string): boolean {
  if (!password || password.trim() === '') return false; // no blank or space-only
  if (/\s/.test(password)) return false; // ❌ disallow spaces anywhere

  const minLength = password.length >= 8;
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasDigit = /\d/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  return minLength && hasLetter && hasDigit && hasSpecial;
}


    
}
