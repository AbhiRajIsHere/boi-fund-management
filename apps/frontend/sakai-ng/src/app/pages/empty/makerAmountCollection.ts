import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { DropdownModule } from 'primeng/dropdown';
import { InputNumberModule } from 'primeng/inputnumber';
import { CalendarModule } from 'primeng/calendar';
import { TextareaModule } from 'primeng/textarea';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { TagModule } from 'primeng/tag';
import { TabPanel, TabPanels, TabsModule } from 'primeng/tabs';
import { Panel } from 'primeng/panel';
import { TimelineModule } from 'primeng/timeline';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { environment } from '../../../environments/environment';
import { AppConfigService } from '../../core/services/app-config.service';

@Component({
  selector: 'app-maker-amountCollection',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    TableModule,
    DropdownModule,
    InputNumberModule,
    CalendarModule,
    TextareaModule,
    DialogModule,
    ToastModule,
    TagModule,
    InputTextModule,
    TabPanels,
    TabPanel,
    Panel,
    TabsModule,
    TimelineModule,
    IconFieldModule,
    InputIconModule
  ],
  providers: [MessageService],
  template: `
    <p-toast></p-toast>

    <div class="grid grid-cols-12">
      <!-- 💵 Collection Form Dialog -->
      <p-dialog header="New Amount Collection Entry"
                [(visible)]="boiDialogVisible"
                [modal]="true"
                [style]="{ width: '40vw' }"
                [breakpoints]="{ '960px': '90vw' }">
        <div class="flex flex-col gap-3">
          <!-- VO Dropdown (searchable) -->
          <label for="vo">VO Name</label>
          <p-dropdown
            [options]="voList"
            [(ngModel)]="receipt.vo_id"
            optionLabel="label"
            optionValue="value"
            placeholder="Select VO"
            class="w-full"
            [filter]="true"
            filterBy="label,code"
            [filterFields]="['label','code']"
            [showClear]="true"
            [appendTo]="'body'"
            [virtualScroll]="true"
            [virtualScrollItemSize]="36">
            <ng-template pTemplate="selectedItem" let-opt>
              <div *ngIf="opt?.label" class="flex items-center gap-2">
                <span>{{ opt.label }}</span>
                <small class="text-gray-500 ml-2" *ngIf="opt.code">({{ opt.code }})</small>
              </div>
            </ng-template>
            <ng-template pTemplate="item" let-opt>
              <div class="flex items-center justify-between w-full">
                <span>{{ opt.label }}</span>
                <small class="text-gray-500" *ngIf="opt.code">{{ opt.code }}</small>
              </div>
            </ng-template>
          </p-dropdown>

          <!-- Amount -->
          <label for="amount">Amount</label>
          <p-inputNumber id="amount" [(ngModel)]="receipt.amount" class="w-full" placeholder="Enter Amount" [min]="1"></p-inputNumber>

          <!-- Payment Mode -->
          <label for="paymentMode">Payment Mode</label>
          <p-dropdown id="paymentMode"
                      [options]="paymentModes"
                      [(ngModel)]="receipt.payment_mode"
                      placeholder="Select Mode"
                      class="w-full"></p-dropdown>

          <!-- Transaction Ref -->
          <label for="transactionRef">Transaction Reference</label>
          <input pInputText id="transactionRef" [(ngModel)]="receipt.transaction_reference" class="w-full" placeholder="Enter Reference" />

          <!-- Deposited Date -->
          <label for="depositedDate">Deposited Date</label>
          <p-calendar id="depositedDate" [(ngModel)]="receipt.deposited_date" showIcon class="w-full"></p-calendar>

          <!-- Remarks -->
          <label for="remarks">Remarks</label>
          <textarea pInputTextarea id="remarks" [(ngModel)]="receipt.remarks" rows="3" class="w-full" placeholder="Optional remarks..."></textarea>
        </div>
        <ng-template #footer>
          <p-button label="Cancel" icon="pi pi-times" class="p-button-text" (click)="boiDialogVisible = false"></p-button>
          <p-button label="Submit" icon="pi pi-check" class="p-button-primary ml-2" (click)="submitReceipt()"></p-button>
        </ng-template>
      </p-dialog>

      <!-- 📋 Receipts Table -->
      <div class="col-span-12">
        <div class="card p-4">
          <div class="flex flex-wrap justify-between items-center gap-4 mb-4">
            <div class="font-semibold text-xl mb-4">Amount Collected</div>
            <p-button label="New Collection Entry" icon="pi pi-plus" class="p-button-success mb-2" (click)="openBOIDialog()"></p-button>
          </div>

          <div class="flex flex-wrap justify-between items-center gap-4 mb-4">
            <p-button label="Clear" icon="pi pi-filter-slash" class="p-button-outlined mb-2" (click)="clear(dt)"></p-button>

            <p-calendar
              [(ngModel)]="dateRange"
              selectionMode="range"
              [showIcon]="true"
              class="mx-4"
              dateFormat="dd-mm-yy"
              [placeholder]="'Last 7 days'"
              (onSelect)="filterByDate()">
            </p-calendar>

            <p-iconfield iconPosition="left" class="ml-auto">
              <input #filterInput pInputText type="text" (input)="onGlobalFilter(dt, $event)" placeholder="Search keyword" />
              <p-inputicon><i class="pi pi-search"></i></p-inputicon>
            </p-iconfield>
          </div>

          <p-table
            #dt
            [value]="receipts"
            [paginator]="true"
            [rows]="5"
            [showGridlines]="true"
            [globalFilterFields]="['receipt_id']"
            responsiveLayout="scroll">
            <ng-template pTemplate="header">
              <tr>
                <th>
                  Receipt ID
                  <p-columnFilter field="receipt_id" display="menu" type="numeric" placeholder="Filter ID"></p-columnFilter>
                </th>
                <th>
                  VO
                  <p-columnFilter field="voName" display="menu" placeholder="Filter VO"></p-columnFilter>
                </th>
                <th>
                  Amount
                  <p-columnFilter field="amount" display="menu" type="numeric" placeholder="Filter Amount"></p-columnFilter>
                </th>
                <th>
                  Mode
                  <p-columnFilter field="payment_mode" display="menu" placeholder="Filter Mode"></p-columnFilter>
                </th>
                <th>
                  Status
                  <p-columnFilter field="status" display="menu" placeholder="Filter Status"></p-columnFilter>
                </th>
                <th>
                  Reference
                  <p-columnFilter field="transaction_reference" display="menu" placeholder="Filter Ref"></p-columnFilter>
                </th>
                <th>
                  Date
                  <p-columnFilter field="deposited_date" display="menu" type="date" placeholder="Filter Date"></p-columnFilter>
                </th>
                <th>Actions</th>
              </tr>
            </ng-template>

            <ng-template pTemplate="body" let-r>
              <tr>
                <td>{{ r.receipt_id }}</td>
                <td>{{ getVoName(r.vo_id) }}</td>
                <td>Rs {{ r.amount }}</td>
                <td>{{ r.payment_mode }}</td>
                <td>
                  <p-tag [value]="r.status" [severity]="r.status === 'Draft' ? 'info' : 'warn'"></p-tag>
                </td>
                <td>{{ r.transaction_reference }}</td>
                <td>{{ r.deposited_date | date }}</td>
                <td>
                  <p-button *ngIf="r.status === 'Draft'" icon="pi pi-check" class="p-button-sm p-button-primary" (click)="editBOIReceipt(r)"></p-button>
                  <p-button *ngIf="r.status === 'Draft'" icon="pi pi-trash" class="p-button-sm" (click)="deleteBOIReceipt(r)"></p-button>
                  <p-button *ngIf="r.status !== 'Draft'" icon="pi pi-eye" class="p-button-sm p-button-secondary" (click)="viewReceipt(r)"></p-button>
                </td>
              </tr>
            </ng-template>
          </p-table>
        </div>
      </div>
    </div>

    <!-- View Logs Dialog -->
    <p-dialog header="Receipt Details" [(visible)]="detailsDialogVisible" [modal]="true" [style]="{ width: '60vw' }">
      <div class="card">
        <p-tabs [(value)]="activeTab">
          <p-tablist>
            <p-tab value="0">Maker</p-tab>
            <p-tab value="1">Checker</p-tab>
            <p-tab value="2">Approver</p-tab>
            <p-tab value="3">Timeline</p-tab>
          </p-tablist>
          <p-tabpanels>
            <p-tabpanel value="0">
              <ng-container *ngFor="let entry of makerLogs">
                <p-panel [header]="'Maker: ' + entry.approver_email" [toggleable]="true" class="mb-3">
                  <p><strong>Receipt ID:</strong> {{ entry.receipt_id }}</p>
                  <p><strong>Remarks:</strong> {{ entry.remarks }}</p>
                  <p><strong>Status:</strong> {{ entry.status }}</p>
                </p-panel>
              </ng-container>
            </p-tabpanel>
            <p-tabpanel value="1">
              <ng-container *ngFor="let entry of checkerLogs">
                <p-panel [header]="'Checker: ' + entry.approver_email" [toggleable]="true" class="mb-3">
                  <p><strong>Receipt ID:</strong> {{ entry.receipt_id }}</p>
                  <p><strong>Remarks:</strong> {{ entry.remarks }}</p>
                  <p><strong>Status:</strong> {{ entry.status }}</p>
                </p-panel>
              </ng-container>
            </p-tabpanel>
            <p-tabpanel value="2">
              <ng-container *ngFor="let entry of approverLogs">
                <p-panel [header]="'Approver: ' + entry.approver_email" [toggleable]="true" class="mb-3">
                  <p><strong>Receipt ID:</strong> {{ entry.receipt_id }}</p>
                  <p><strong>Remarks:</strong> {{ entry.remarks }}</p>
                  <p><strong>Status:</strong> {{ entry.status }}</p>
                </p-panel>
              </ng-container>
            </p-tabpanel>
            <p-tabpanel value="3">
              <div class="card">
                <p-timeline [value]="timelineEvents">
                  <ng-template #opposite let-event>
                    <strong>{{ event.status }}</strong>
                  </ng-template>
                  <ng-template #content let-event>
                    <small class="p-text-secondary">{{ event.date | date: 'short' }}</small>
                  </ng-template>
                </p-timeline>
              </div>
            </p-tabpanel>
          </p-tabpanels>
        </p-tabs>
      </div>
    </p-dialog>
  `
})
export class MakerAmountCollectionComponent implements OnInit {
  // --------- UI state ---------
  boiDialogVisible = false;
  receiptDialog = false;
  confirmDialog = false;
  detailsDialogVisible = false;
  activeTab = 0;

  // --------- Data models ---------
  receipt: any = {
    vo_id: null,
    amount: null,
    payment_mode: '',
    transaction_reference: '',
    deposited_date: new Date(),
    remarks: ''
  };

  paymentModes = [
    { label: 'Cash', value: 'Cash' },
    { label: 'Cheque', value: 'Cheque' },
    { label: 'NEFT', value: 'NEFT' },
    { label: 'IMPS', value: 'IMPS' },
    { label: 'RTGS', value: 'RTGS' }
  ];

  voList: Array<{ label: string; value: number; code?: string }> = [];
  receipts: any[] = [];
  originalReceipts: any[] = [];

  makerLogs: any[] = [];
  checkerLogs: any[] = [];
  approverLogs: any[] = [];
  timelineEvents: any[] = [];

  dateRange: Date[] = [];

  private apiUrl = AppConfigService.config.apiUrl;

  // ========= LIFECYCLE =========
  constructor(private http: HttpClient, private messageService: MessageService) {}

  ngOnInit(): void {
    this.setDefaultDateRange();
    this.loadVoDetails();
    this.loadReceipts();
  }

  // ========= NORMALIZERS / UTILS =========
  private toArray(v: any): any[] {
    if (Array.isArray(v)) return v;
    if (Array.isArray(v?.$values)) return v.$values;
    if (Array.isArray(v?.data)) return v.data;
    if (Array.isArray(v?.items?.$values)) return v.items.$values;
    if (Array.isArray(v?.items)) return v.items;
    if (v && typeof v === 'object') return [v];
    return [];
  }
  private extractItems(v: any): any[] {
    if (!v) return [];
    if (Array.isArray(v)) return v;
    if (Array.isArray(v.items)) return v.items;
    if (Array.isArray(v.items?.$values)) return v.items.$values;
    if (Array.isArray(v.data)) return v.data;
    if (Array.isArray(v.data?.$values)) return v.data.$values;
    if (Array.isArray(v.$values)) return v.$values;
    const firstArray = Object.values(v).find(Array.isArray);
    return Array.isArray(firstArray) ? (firstArray as any[]) : [];
  }
  private asNum(v: any): number | null {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  private isFalseyDeleted(flag: any): boolean {
    return flag === false || flag === 0 || flag === '0' || flag == null;
  }

  private async getClfCode(): Promise<number | null> {
    const cached = Number(localStorage.getItem('clfCode'));
    if (Number.isFinite(cached)) return cached;

    const clfId = this.asNum(localStorage.getItem('clfId'));
    if (!clfId) return null;

    try {
      const clfs = this.toArray(await this.http.get<any>(`${this.apiUrl}/ClfDetails`).toPromise());
      const me = clfs.find((c: any) => this.asNum(c?.clf_id) === clfId);
      const code = this.asNum(me?.clf_code);
      if (code != null) localStorage.setItem('clfCode', String(code));
      return code ?? null;
    } catch {
      return null;
    }
  }

  // ========= FILTERS =========
  setDefaultDateRange(): void {
    const today = new Date();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(today.getDate() - 6);
    this.dateRange = [sevenDaysAgo, today];
  }

  filterByDate(): void {
    if (!this.originalReceipts || this.dateRange.length !== 2) return;
    const [start, end] = this.dateRange;
    this.receipts = this.originalReceipts.filter((r: any) => {
      const rDate = new Date(r.deposited_date);
      return rDate >= start && rDate <= end;
    });
  }

  clear(dt: any): void {
    dt.clear();
    this.setDefaultDateRange();
    this.filterByDate();
  }

  onGlobalFilter(table: any, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  // ========= LOADERS (mirror MakerTransaction logic) =========
  async loadVoDetails(): Promise<void> {
    const clfCode = await this.getClfCode();
    if (!Number.isFinite(clfCode as number)) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'CLF code not found in session' });
      return;
    }

    // a) mappings (code→code)
    const mapResp = await this.http
      .get<any>(`${this.apiUrl}/ClfVoMappings`, { params: { pageNumber: 1, pageSize: 200 } })
      .toPromise()
      .catch(err => { console.error('❌ ClfVoMappings', err); return null; });
    const mappings = this.extractItems(mapResp);

    const allowedVoCodes = new Set<number>(
      mappings
        .filter(m => this.asNum(m?.clf_code) === (clfCode as number) && this.isFalseyDeleted(m?.is_deleted))
        .map(m => this.asNum(m?.vo_code))
        .filter((x): x is number => x != null)
    );

    // b) VOs (has vo_code + vo_id)
    const voResp = await this.http
      .get<any>(`${this.apiUrl}/VoDetails`, { params: { pageNumber: 1, pageSize: 2000 } })
      .toPromise()
      .catch(err => { console.error('❌ VoDetails', err); return null; });
    const voData = this.extractItems(voResp);

    this.voList = voData
      .filter(v => allowedVoCodes.has(this.asNum(v?.vo_code)!))
      .map(v => ({ label: v?.vo_name, value: this.asNum(v?.vo_id)!, code: v?.vo_code }))
      .filter(o => o.value != null);
  }

  async loadReceipts(): Promise<void> {
    const clfCode = await this.getClfCode();
    if (!Number.isFinite(clfCode as number)) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'CLF code is missing from session.' });
      return;
    }

    // a) mappings → allowed vo_codes
    const mapResp = await this.http
      .get<any>(`${this.apiUrl}/ClfVoMappings`, { params: { pageNumber: 1, pageSize: 200 } })
      .toPromise()
      .catch(err => { console.error('❌ ClfVoMappings', err); return null; });

    const mappings = this.extractItems(mapResp);
    const allowedVoCodes = new Set<number>(
      mappings
        .filter(m => this.asNum(m?.clf_code) === (clfCode as number) && this.isFalseyDeleted(m?.is_deleted))
        .map(m => this.asNum(m?.vo_code))
        .filter((x): x is number => x != null)
    );

    // b) translate to allowed vo_ids
    const voResp = await this.http
      .get<any>(`${this.apiUrl}/VoDetails`, { params: { pageNumber: 1, pageSize: 2000 } })
      .toPromise()
      .catch(err => { console.error('❌ VoDetails', err); return null; });

    const voData = this.extractItems(voResp);
    const allowedVoIds = new Set<number>(
      voData
        .filter(v => allowedVoCodes.has(this.asNum(v?.vo_code)!))
        .map(v => this.asNum(v?.vo_id))
        .filter((x): x is number => x != null)
    );

    // c) pull receipts and restrict to allowed VO IDs (mirror MakerTransactions)
    this.http.get<any>(`${this.apiUrl}/BOIReceipts`, {
      params: new HttpParams().set('pageNumber', 1).set('pageSize', 2000)
    }).subscribe({
      next: (res) => {
        const all = this.extractItems(res);
        const filtered = all
          .filter(r =>
            ['Draft', 'Pending', 'ApprovedOnce', 'Approved', 'RejectedByChecker'].includes(r?.status) &&
            allowedVoIds.has(this.asNum(r?.vo_id)!)
          )
          .sort((a, b) => (this.asNum(b?.receipt_id)! - this.asNum(a?.receipt_id)!));

        this.originalReceipts = filtered;
        this.filterByDate();
      },
      error: (err) => {
        console.error('❌ BOIReceipts', err);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load receipts' });
      }
    });
  }

  // ========= CRUD =========
  openBOIDialog(): void {
    this.boiDialogVisible = true;
    this.resetForm();
  }

  resetForm(): void {
    this.receipt = {
      vo_id: null,
      amount: null,
      payment_mode: '',
      transaction_reference: '',
      deposited_date: new Date(),
      remarks: ''
    };
  }

  submitReceipt(): void {
    const currentUser = localStorage.getItem('userEmail');

    if (!this.receipt.vo_id || !this.receipt.amount || !this.receipt.payment_mode || !this.receipt.deposited_date) {
      this.messageService.add({ severity: 'warn', summary: 'Missing Info', detail: 'Please fill all required fields before submitting.' });
      return;
    }

    const payload = {
      vo_id: (this.receipt.vo_id as any)?.value || this.receipt.vo_id,
      amount: this.receipt.amount,
      payment_mode: this.receipt.payment_mode,
      transaction_reference: this.receipt.transaction_reference || '',
      deposited_date: this.receipt.deposited_date,
      remarks: this.receipt.remarks || '',
      fetched_from_boi: false,
      status: 'Pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      is_deleted: false
    };

    this.http.post<any>(`${this.apiUrl}/BOIReceipts`, payload).subscribe({
      next: (response) => {
        const log = {
          receipt_id: response.receipt_id,
          approver_email: currentUser,
          remarks: this.receipt.remarks,
          process: 'Maker',
          file_path: '',
          status: 'Pending',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          is_deleted: false
        };

        this.http.post(`${this.apiUrl}/BOIReceiptApprovalLogs`, log).subscribe({ next: () => {}, error: () => {} });

        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Receipt submitted successfully.' });
        this.boiDialogVisible = false;
        this.loadReceipts();
        this.resetForm();
      },
      error: (err) => {
        console.error('❌ Error submitting receipt:', err);
        if (err.error?.errors) {
          const validationErrors = err.error.errors;
          for (let key in validationErrors) {
            console.warn(`${key}: ${validationErrors[key].join(', ')}`);
          }
        }
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to submit receipt.' });
      }
    });
  }

  getVoName(voId: number): string {
    const vo = this.voList.find(v => v.value === voId);
    return vo ? (vo.label || '') : '';
  }

  deleteBOIReceipt(receipt: any): void {
    this.http.delete(`${this.apiUrl}/BOIReceipts/${receipt.receipt_id}`).subscribe({
      next: () => {
        this.messageService.add({ severity: 'warn', summary: 'Deleted', detail: 'Receipt deleted.' });
        this.loadReceipts();
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete receipt.' });
      }
    });
  }

  viewReceipt(receipt: any) {
    const receiptId = receipt.receipt_id;

    this.http.get<any>(`${this.apiUrl}/BOIReceiptApprovalLogs/byreceipt/${receiptId}`).subscribe({
      next: (raw) => {
        const logs = this.toArray(raw);
        const enrichedLogs = logs.map((log: any) => ({
          ...log,
          amount: receipt.amount,
          component: receipt.payment_mode
        }));

        let fwd = 0;
        const transformedLogs = enrichedLogs.map((log: any) => {
          let status = log.status;
          if (status === 'ForwardedToApprover') {
            fwd++;
            if (fwd === 2) status = 'ApprovedOnce';
          } else if (status === 'ApprovedOnce') {
            status = 'Approved';
          }
          return { ...log, status };
        });

        this.makerLogs    = transformedLogs.filter((l: any) => l.process === 'Maker');
        this.checkerLogs  = transformedLogs.filter((l: any) => l.process === 'Checker');
        this.approverLogs = transformedLogs.filter((l: any) => l.process === 'Approval');

        let tf = 0;
        this.timelineEvents = enrichedLogs.map((log: any) => {
          let status = log.status;
          if (status === 'ForwardedToApprover') {
            tf++;
            if (tf === 2) status = 'ApprovedOnce';
          } else if (status === 'ApprovedOnce') {
            status = 'Approved';
          }
          return { status, date: log.created_at };
        });

        this.detailsDialogVisible = true;
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Could not load receipt details' });
      }
    });
  }

  editBOIReceipt(r: any): void {
    const currentUser = localStorage.getItem('userEmail');
    const updatedReceipt = { ...r, status: 'Pending' };

    this.http.put(`${this.apiUrl}/BOIReceipts/${r.receipt_id}`, updatedReceipt).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Updated', detail: 'Status changed to Pending.' });
        this.loadReceipts();

        const log = {
          receipt_id: r.receipt_id,
          approver_email: currentUser,
          remarks: r.remarks,
          process: 'Maker',
          file_path: '',
          status: 'Pending'
        };

        this.http.post(`${this.apiUrl}/BOIReceiptApprovalLogs`, log).subscribe({ next: () => {}, error: () => {} });
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update receipt status.' });
      }
    });
  }
}
