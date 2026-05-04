import { Routes } from '@angular/router';

import { MakerTransactionComponent } from './empty/makerTransactionComponent';
import { CheckerTransactionComponent } from './empty/checkerTransactionComponent';
import { FinalApprovalComponent } from './empty/finalApprovalComponent';
import { AuthGuard } from '../guards/auth.guard';

import { ProfileManagementComponent } from './empty/profileManagement';
import { AddClfComponent } from './empty/add-clf';
import { AddClfUserComponent } from './empty/add-clf-user';
import { AddVoComponent } from './empty/add-Vo';
import { OtpCaptchaComponent } from './empty/otp-captcha';
import {  MakerAmountCollectionComponent } from './empty/makerAmountCollection';
import { CheckerAmountCollectionComponent } from './empty/checkerAmountCollection';
import { FinalApprovalAmountCollectionComponent } from './empty/finalApprovalAmountCollection';
import { CheckTransactionComponent } from './empty/checkTransaction';
import { ClfVoCreditsComponent } from './empty/clf-vo-credits.component';
import { AadharVerificationComponent } from './empty/aadhar-verification.component';
import { VoClfCreditsComponent } from './empty/vo-clf-credits.component';
import { AccountCategoryMasterComponent } from './empty/accountCategoryMaster';



export default [
    { path: 'add-vo', component: AddVoComponent, canActivate: [AuthGuard] },
    { path: 'maker-transaction', component: MakerTransactionComponent,
        canActivate: [AuthGuard] },
    { path: 'checker-transaction', component: CheckerTransactionComponent,
        canActivate: [AuthGuard] },
    { path: 'final-approval', component: FinalApprovalComponent,
        canActivate: [AuthGuard] },
    
    { path: 'profile-management', component: ProfileManagementComponent, canActivate: [AuthGuard] },
    { path: 'add-clf', component: AddClfComponent, canActivate: [AuthGuard] },
    { path: 'add-clf-user', component: AddClfUserComponent, canActivate: [AuthGuard] },
    { path: 'account-category-master', component: AccountCategoryMasterComponent, canActivate: [AuthGuard] },
    
    { path: 'maker-amountCollection', component: MakerAmountCollectionComponent, canActivate: [AuthGuard] },
    { path: 'checker-amountCollection', component: CheckerAmountCollectionComponent, canActivate: [AuthGuard] },
    { path: 'final-approval-amountCollection', component: FinalApprovalAmountCollectionComponent, canActivate: [AuthGuard] },
    { path: 'check-transaction', component: CheckTransactionComponent, canActivate: [AuthGuard] },
    { path: 'clf-vo-credits', component: ClfVoCreditsComponent, canActivate: [AuthGuard] },
    { path: 'vo-clf-credits', component: VoClfCreditsComponent, canActivate: [AuthGuard] },
    
    

    
] as Routes;
