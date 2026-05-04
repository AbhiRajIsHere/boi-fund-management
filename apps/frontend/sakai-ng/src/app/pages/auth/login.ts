import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';

import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { RippleModule } from 'primeng/ripple';

import { AppFloatingConfigurator } from '../../layout/component/app.floatingconfigurator';
import { AuthService } from '../service/auth.service';
import { UserService } from '../service/user.service';
import { environment } from '../../../environments/environment';
import { AppConfigService } from '../../core/services/app-config.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ButtonModule,
    CheckboxModule,
    InputTextModule,
    PasswordModule,
    FormsModule,
    RouterModule,
    RippleModule,
    AppFloatingConfigurator
  ],
  template: `
    <app-floating-configurator />
    <div class="bg-surface-50 dark:bg-surface-950 flex items-center justify-center min-h-screen min-w-[100vw] overflow-hidden">
      <div class="flex flex-col items-center justify-center">
        <div style="border-radius: 56px; padding: 0.3rem; background: linear-gradient(180deg, var(--primary-color) 10%, rgba(33, 150, 243, 0) 30%)">
          <div class="w-full bg-surface-0 dark:bg-surface-900 py-20 px-8 sm:px-20" style="border-radius: 53px">
            <div class="text-center mb-8">
              <div class="text-surface-900 dark:text-surface-0 text-3xl font-medium mb-4">BOI</div>
              <span class="text-muted-color font-medium">Sign in to continue</span>
            </div>

            <div>
              <label for="email1" class="block text-surface-900 dark:text-surface-0 text-xl font-medium mb-2">Email</label>
              <input pInputText id="email1" type="text" placeholder="Email address" class="w-full md:w-[30rem] mb-8" [(ngModel)]="email" />

              <label for="password1" class="block text-surface-900 dark:text-surface-0 font-medium text-xl mb-2">Password</label>
              <p-password id="password1" [(ngModel)]="password" placeholder="Password" [toggleMask]="true" styleClass="mb-4" [fluid]="true" [feedback]="false"></p-password>

              <p-button label="Sign In" styleClass="w-full" (click)="onLogin()"></p-button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class Login {
  email = '';
  password = '';
  checked = false;

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private router: Router,
    private http: HttpClient
  ) {}

  /** Safely coerce any value to a finite number; returns null on failure */
  private asNumber(v: unknown): number | null {
    if (typeof v === 'number' && Number.isFinite(v)) return v;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }

  /** Normalize any API shape to an array */
  private toArray(v: any): any[] {
    if (Array.isArray(v)) return v;
    if (Array.isArray(v?.$values)) return v.$values;   // .NET ref-preserving
    if (Array.isArray(v?.data)) return v.data;         // common { data: [...] }
    if (v && typeof v === 'object') {
      const firstArray = Object.values(v).find(Array.isArray);
      if (Array.isArray(firstArray)) return firstArray;
    }
    return v != null ? [v] : [];
  }

  /** Extract a roleId from multiple possible shapes */
  private resolveRoleId(candidate: any): number | string | undefined {
    return (
      candidate?.role_id ??
      candidate?.roleId ??
      candidate?.role?.id ??
      candidate?.role?.role_id ??
      candidate?.role?.roleId
    );
  }

  onLogin(): void {
    this.authService.login(this.email, this.password).subscribe({
      next: (res) => {
        const token = res?.token;
        console.log('🔐 Token received:', token);

        if (!token) {
          alert('Login failed: No token received.');
          return;
        }
        localStorage.setItem('authToken', token);

        // Step 1: Get user by email
        this.userService.getUserByEmail(this.email).subscribe({
          next: (user) => {
            console.log('👤 User fetched by email:', user);
            const rawUserId = user?.user_id ?? user?.id;
            const userId = this.asNumber(rawUserId);
            const displayName =
  user?.full_name ||
  user?.fullName ||
  user?.name ||
  this.email.split('@')[0];

localStorage.setItem('userName', displayName);     // 👈 add this
localStorage.setItem('userEmail', user.email);     // you already set this

            if (user?.email) {
              localStorage.setItem('userEmail', user.email);
            }

            if (userId == null) {
              console.error('❌ User ID is not a valid number:', rawUserId);
              return;
            }

            // ✅ Step 2: Get CLF ID via ClfUserMappings
            this.http.get<any>(`${AppConfigService.config.apiUrl}/ClfUserMappings`).subscribe({
              next: (clfRes) => {
                const mappings = this.toArray(clfRes);
                console.log('🔎 Raw ClfUserMappings response:', clfRes);
                console.log('📦 Normalized mappings array:', mappings);

                if (!mappings.length) {
                  console.warn('⚠️ ClfUserMappings returned no records (or unexpected shape).');
                }

                const mapping = mappings.find((m: any) =>
                  (this.asNumber(m?.user_id) ?? this.asNumber(m?.userId)) === userId
                );

                const rawClfId = mapping?.clf_id ?? mapping?.clfId;
                const clfId = this.asNumber(rawClfId);
                if (clfId != null) {
                  localStorage.setItem('clfId', String(clfId));
                  console.log('🏷️ Stored clfId:', clfId);
                   this.persistClfIdentifiers(clfId);
                   
                } else {
                  console.warn('⚠️ No valid CLF mapping found for this user');
                }

                // Step 3: Get all user roles for user
                this.userService.getUserRoles(userId).subscribe({
                  next: (userRolesRaw) => {
                    console.log('📌 Raw UserRoles response:', userRolesRaw);
                    const userRoles = this.toArray(userRolesRaw);
                    console.log('📦 Normalized userRoles:', userRoles);

                    if (!userRoles.length) {
                      console.error('❌ No UserRole records returned for user ID:', userId);
                      return;
                    }

                    // If API already filters by user, take first; else match by user_id
                    const candidate =
                      userRoles.find((ur: any) =>
                        (this.asNumber(ur?.user_id) ?? this.asNumber(ur?.userId)) === userId
                      ) ?? userRoles[0];

                    const rawRoleId = this.resolveRoleId(candidate);
                    const roleId = this.asNumber(rawRoleId);
                    console.log('🧭 Resolved roleId:', roleId, 'from candidate:', candidate);

                    if (roleId == null) {
                      console.error('❌ Could not resolve a numeric roleId from userRoles payload. Got:', rawRoleId);
                      return;
                    }

                    // Step 4: Fetch the role object
                    this.userService.getRole(roleId).subscribe({
                      next: (role) => {
                        console.log('🎭 Role fetched:', role);

                        const isMaker = role?.isMaker ?? role?.maker ?? false;
                        const isChecker = role?.isChecker ?? role?.checker ?? false;
                        const isApprover = role?.isApprover ?? role?.approver ?? false;
                        const isAdmin = role?.isAdmin ?? role?.admin ?? false;

                        if (isMaker) {
                          localStorage.setItem('userRole', 'maker');
                          this.router.navigate(['/aadhar-verification']);
                        } else if (isChecker) {
                          localStorage.setItem('userRole', 'checker');
                          this.router.navigate(['/aadhar-verification']);
                        } else if (isApprover) {
                          localStorage.setItem('userRole', 'approver');
                          this.router.navigate(['/aadhar-verification']);
                        } else if (isAdmin) {
                          localStorage.setItem('userRole', 'admin');
                          this.router.navigate(['/pages/profile-management']);
                        } else {
                          console.error('❌ No role access flags set for this role');
                        }
                      },
                      error: (err) => {
                        console.error('🚨 Error fetching role:', err);
                      }
                    });
                  },
                  error: (err) => {
                    console.error('🚨 Error fetching user roles:', err);
                  }
                });
              },
              error: (err) => {
                console.error('❌ Error fetching ClfUserMappings:', err);
              }
            });
          },
          error: (err) => {
            console.error('🚨 Error fetching user by email:', err);
          }
        });
      },
      error: (err) => {
        console.error('Login error:', err);
        alert('Invalid email or password.');
      }
    });
  }





  private persistClfIdentifiers(clfId: number): void {
  // Try direct-by-id first
  this.http.get<any>(`${AppConfigService.config.apiUrl}/ClfDetails/${clfId}`).subscribe({
    next: (clf) => {
      const code = this.asNumber(clf?.clf_code);
      if (code != null) localStorage.setItem('clfCode', String(code));
      if (clf?.clf_name) localStorage.setItem('clfName', clf.clf_name);
      console.log('🏷️ Stored clfCode:', code, 'clfName:', clf?.clf_name);
    },
    error: (_) => {
      // Fallback: fetch all and find by id
      this.http.get<any>(`${AppConfigService.config.apiUrl}/ClfDetails`).subscribe({
        next: (all) => {
          const arr = this.toArray(all);
          const me = arr.find((c: any) => this.asNumber(c?.clf_id) === clfId);
          const code = this.asNumber(me?.clf_code);
          if (code != null) localStorage.setItem('clfCode', String(code));
          if (me?.clf_name) localStorage.setItem('clfName', me.clf_name);
          console.log('🏷️ Stored (fallback) clfCode:', code, 'clfName:', me?.clf_name);
        },
        error: (err2) => console.error('❌ Unable to resolve CLF details for clfId=', clfId, err2)
      });
    }
  });
}

  
}
