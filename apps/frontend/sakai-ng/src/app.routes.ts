import { Routes } from '@angular/router';
import { AppLayout } from './app/layout/component/app.layout';
import { Login } from './app/pages/auth/login';
import { AuthGuard } from './app/guards/auth.guard';
import { LoginGuard } from './app/guards/login.guard';


import { OtpVerifyComponent }   from './app/pages/empty/otp-verify.component';
import { EkycResultComponent }  from './app/pages/empty/ekyc-result.component';
import { PhoneVerificationComponent } from './app/pages/empty/phone-verification.component';
import { AadharVerificationComponent } from './app/pages/empty/aadhar-verification.component';
import { EmbedCreditsComponent } from './app/embed/embed-credits.component';
import { VoClfCreditsComponent } from './app/pages/empty/vo-clf-credits.component';

export const appRoutes: Routes = [
  // public login
  { path: '', component: Login, canActivate: [LoginGuard] },

  { path: 'embed/credits', component: EmbedCreditsComponent,  },
  { path: 'embed/vo-credits', component: VoClfCreditsComponent },

  {
    path: 'aadhar-verification',
    component: AadharVerificationComponent,
    canActivate: [AuthGuard]
  },


  {
    path: 'phone-verification',
    component: PhoneVerificationComponent,
    canActivate: [AuthGuard]
  },

  // step 1: OTP verification
  {
    path: 'otp-verification',
    component: OtpVerifyComponent,
    canActivate: [AuthGuard]
  },

  

  // all other secured pages under AppLayout
  {
    path: '',
    component: AppLayout,
    canActivate: [AuthGuard],
    children: [
      {
        path: 'pages',
        loadChildren: () => import('./app/pages/pages.routes'),
        canActivate: [AuthGuard]
      }
    ]
  },

  // catch-all redirect (optional)
  { path: '**', redirectTo: '', pathMatch: 'full' }
];
