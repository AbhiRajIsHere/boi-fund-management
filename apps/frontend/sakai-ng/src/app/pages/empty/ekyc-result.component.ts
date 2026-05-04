// src/app/aadhaar/ekyc-result.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RouterModule, ActivatedRoute } from '@angular/router';
import { AadhaarService } from '../service/aadhaar.service';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { InputIconModule } from 'primeng/inputicon';
import { IconFieldModule } from 'primeng/iconfield';
import { CalendarModule } from 'primeng/calendar';
import { MessageModule } from 'primeng/message';

@Component({
  selector: 'app-ekyc-result',
  standalone: true,
  imports: [
    CommonModule, TableModule, ButtonModule, FormsModule, CalendarModule, InputTextModule, IconFieldModule, InputIconModule, MessageModule ],
  template: `
    <ng-container *ngIf="data; else loading">
      <div class="p-card p-mb-3">
        <div class="p-card-header">e-KYC Result</div>
        <div class="p-card-body">
          <p><strong>Name:</strong> {{ data.name }}</p>
          <p><strong>Address:</strong> {{ data.address }}</p>
          <img *ngIf="data.photo" [src]="'data:image/jpeg;base64,' + data.photo"
               alt="Photo" class="p-mt-2" />
        </div>
      </div>
    </ng-container>
    <ng-template #loading>
      <p *ngIf="!error">Loading e-KYC data…</p>
      <p-message *ngIf="error" severity="error" text="{{error}}"></p-message>
    </ng-template>
  `
})
export class EkycResultComponent implements OnInit {
  aadhaar = '';
  data: any = null;
  error = '';
  constructor(
    private route: ActivatedRoute,
    private svc: AadhaarService
  ) {}
  ngOnInit() {
    this.route.queryParams.subscribe(p => {
      this.aadhaar = p['aadhaar'] || '';
      if (this.aadhaar) {
        this.svc.fetchEKyc(this.aadhaar).subscribe({
          next: d => this.data = d,
          error: () => this.error = 'Failed to load e-KYC data.'
        });
      }
    });
  }
}
