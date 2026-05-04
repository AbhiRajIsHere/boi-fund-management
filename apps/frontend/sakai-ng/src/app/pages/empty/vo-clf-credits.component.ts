import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';

import { environment } from '../../../environments/environment';
import { EmbedBridgeService } from '../../shared/embed-bridge.service';
import { AppConfigService } from '../../core/services/app-config.service';

type CreditRow = {
  vo_name: string | null;
  clf_name: string | null;
  credit_amount: number | null;
};

type PagedResult<T> = {
  items?: T[] | { $values?: T[] };
  data?: T[] | { $values?: T[] };
  $values?: T[];
  totalCount?: number;
  total?: number;
  pageNumber?: number;
  pageSize?: number;
};

@Component({
  selector: 'app-vo-clf-credits',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    DialogModule,
    ToastModule,
    IconFieldModule,
    InputIconModule
  ],
  providers: [MessageService],
  template: `
    <div class="col-span-12">
      <div class="card p-4">
        <div class="font-semibold text-xl mb-4">VO ↔ CLF Credits</div>

        <div class="flex justify-between items-center mb-3">
          <button pButton label="Clear" class="p-button-outlined ml-2"
                  icon="pi pi-filter-slash" (click)="clearFilters(table, filterInput)">
          </button>

          <p-iconfield iconPosition="left" class="ml-auto">
            <p-inputicon><i class="pi pi-search"></i></p-inputicon>
            <input #filterInput pInputText type="text"
                   (input)="onGlobalFilter(table, $event)"
                   placeholder="Search VO, CLF..." />
          </p-iconfield>
        </div>

        <p-table #table
                 [value]="rows"
                 [paginator]="true"
                 [rows]="pageSize"
                 [totalRecords]="totalRecords"
                 [lazy]="true"
                 [loading]="loading"
                 (onLazyLoad)="onLazyLoad($event)"
                 [showGridlines]="true"
                 [globalFilterFields]="['vo_name','clf_name']"
                 responsiveLayout="scroll">
          <ng-template pTemplate="header">
            <tr>
              <th pSortableColumn="vo_name">
                <div class="flex justify-between items-center">
                  VO Name
                  <p-sortIcon field="vo_name"></p-sortIcon>
                </div>
              </th>
              <th pSortableColumn="clf_name">
                <div class="flex justify-between items-center">
                  CLF Name
                  <p-sortIcon field="clf_name"></p-sortIcon>
                </div>
              </th>
              <th pSortableColumn="credit_amount" style="width: 180px;">
                <div class="flex justify-between items-center">
                  Credit Amount
                  <p-sortIcon field="credit_amount"></p-sortIcon>
                </div>
              </th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-r>
            <tr>
              <td>{{ r.vo_name || '—' }}</td>
              <td>{{ r.clf_name || '—' }}</td>
              <td class="text-right">
                {{ (r.credit_amount ?? 0) | number:'1.0-2' }}
              </td>
            </tr>
          </ng-template>

          <ng-template pTemplate="emptymessage">
            <tr>
              <td colspan="3">No records found.</td>
            </tr>
          </ng-template>
        </p-table>
      </div>
    </div>

    <p-toast></p-toast>
  `
})
export class VoClfCreditsComponent implements OnInit {
  private apiUrl = AppConfigService.config.apiUrl;

  rows: CreditRow[] = [];
  totalRecords = 0;
  pageSize = 50;
  loading = false;

  private lastGlobalQuery = '';

  constructor(
    private http: HttpClient,
    private msg: MessageService,
    private bridge: EmbedBridgeService
  ) {}

  async ngOnInit(): Promise<void> {
    // Wait for token from parent (iframe) before first API call
    await this.bridge.ensureTokenReady();
    this.loadPage(1, this.pageSize);
  }

  private unwrapArray<T>(v: any): T[] {
    if (!v) return [];
    if (Array.isArray(v)) return v as T[];
    if (Array.isArray(v.$values)) return v.$values as T[];
    return [];
  }

  private pickItems<T>(payload: PagedResult<T> | any): T[] {
    if (!payload || typeof payload !== 'object') return [];
    const candidates = [payload.items, payload.data, payload.$values, payload];
    for (const c of candidates) {
      const arr = this.unwrapArray<T>(c);
      if (arr.length) return arr;
    }
    return [];
  }

  private getTotal(payload: PagedResult<any>): number {
    return payload?.totalCount ?? payload?.total ?? this.pickItems(payload).length ?? 0;
  }

  private currentRole(): string {
    return (localStorage.getItem('userRole') || 'admin').toLowerCase();
  }

  private currentClfId(): string | null {
    return localStorage.getItem('clfId');
  }

  loadPage(pageNumber: number, pageSize: number, sortField?: string, sortOrder?: 1 | -1): void {
    this.loading = true;

    let params = new HttpParams()
      .set('pageNumber', pageNumber)
      .set('pageSize', pageSize);

    // Role-based scoping: admin sees all; others filtered by clfId
    const role = this.currentRole();
    if (role !== 'admin') {
      const clfId = this.currentClfId();
      if (clfId) params = params.set('clfId', clfId);
    }

    if (sortField && sortOrder) {
      params = params.set('sortField', sortField)
                     .set('sortOrder', sortOrder === 1 ? 'asc' : 'desc');
    }

    if (this.lastGlobalQuery) {
      params = params.set('search', this.lastGlobalQuery);
    }

    this.http.get<PagedResult<any>>(`${this.apiUrl}/ClfVoCredits`, { params }).subscribe({
      next: (res) => {
        const items = this.pickItems<any>(res);

        // map with VO first, then CLF
        this.rows = items.map((x: any): CreditRow => ({
          vo_name:  x.voName  ?? x.vo_name  ?? null,
          clf_name: x.clfName ?? x.clf_name ?? null,
          credit_amount: Number(x.creditAmount ?? x.credit_amount ?? 0)
        }));

        this.totalRecords = this.getTotal(res);
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        console.error('❌ Failed to fetch VO-CLF credits:', err);
        this.msg.add({ severity: 'error', summary: 'Error', detail: 'Failed to load credits.' });
        this.rows = [];
        this.totalRecords = 0;
      }
    });
  }

  onLazyLoad(ev: any): void {
    const pageIndex = Math.floor(ev.first / ev.rows) + 1;
    const sortField = ev.sortField as string | undefined;
    const sortOrder = (ev.sortOrder as number | undefined) === 1 ? 1 : (ev.sortOrder === -1 ? -1 : undefined);
    this.pageSize = ev.rows;
    this.loadPage(pageIndex, this.pageSize, sortField, sortOrder as any);
  }

  onGlobalFilter(table: any, event: Event) {
    const input = event.target as HTMLInputElement;
    this.lastGlobalQuery = input.value?.trim() ?? '';
    this.loadPage(1, this.pageSize);
  }

  clearFilters(table: any, input: HTMLInputElement) {
    this.lastGlobalQuery = '';
    input.value = '';
    table.clear();
    this.loadPage(1, this.pageSize);
  }
}
