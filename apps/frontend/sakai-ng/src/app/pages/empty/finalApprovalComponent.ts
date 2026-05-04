import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { TextareaModule } from 'primeng/textarea';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { TagModule } from 'primeng/tag';
import { HttpClient } from '@angular/common/http';
import { Tab, TabPanel, TabPanels, Tabs, TabsModule } from 'primeng/tabs';
import { Panel } from 'primeng/panel';
import { TimelineModule } from 'primeng/timeline';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { CalendarModule } from 'primeng/calendar';
import { ImpsService, P2aRequest, P2aResponse, RemitterDetails, BeneDetails, TxnDetails } from '../service/imps.service';
import { environment } from '../../../environments/environment';
import { lastValueFrom } from 'rxjs';
import { AppConfigService } from '../../core/services/app-config.service';

interface VoDetail {
  vo_id: number;
  vo_name: string;
  address: string;
  contact_person_name: string;
  contact_number: string;
  email: string;
  bank_name: string;
  bank_account_number: string;
  ifsc_code: string;
  activation_status: string;
}

interface ClfVoMapping {
  mapping_id: number;
  clf_id: number;
  vo_id: number;
  created_at: string;
  updated_at: string;
  is_deleted: boolean;
}

interface ClfDetail {
  clf_id: number;
  clf_name: string;
  address: string;
  contact_person_name: string;
  contact_number: string;
  email: string;
  bank_name: string;
  bank_account_number: string;
  ifsc_code: string;
  activation_status: string;
}

@Component({
    selector: 'app-final-approval',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ButtonModule,
        TableModule,
        DropdownModule,
        InputTextModule,
        DialogModule,
        TextareaModule,
        ToastModule,
        TagModule,
        TabPanels,
        TabPanel,
        Panel,
        TabsModule,
        TimelineModule,IconFieldModule,InputIconModule,
                            CalendarModule
    ],
    providers: [MessageService],
    template: `
        <!-- Existing UI -->
<p-toast></p-toast>

<div class="grid grid-cols-12 gap-8">
  <div class="col-span-12">
    <div class="card p-4">
      <div class="font-semibold text-xl mb-4">Transactions Pending Final Approval</div>

      <!-- 🔍 Filters -->
      <div class="flex flex-wrap justify-between items-center gap-4 mb-4">
        <p-button
    label="Clear"
    icon="pi pi-filter-slash"
    class="p-button-outlined mb-2"
    (click)="onClearFilter()"
  ></p-button>

  <p-calendar
    [(ngModel)]="dateRange"
    selectionMode="range"
    [showIcon]="true"
    class="w-full sm:w-80 mx-4"
    dateFormat="dd-mm-yy"
    placeholder="Last 7 days"
    (onSelect)="filterByDate()"
    
  ></p-calendar>

       

        <p-iconfield iconPosition="left">
          <input
            pInputText
            type="text"
            [(ngModel)]="searchText"
            (input)="filterTransactions()"
            placeholder="Search Transactions"
          />
          <p-inputicon><i class="pi pi-search"></i></p-inputicon>
        </p-iconfield>
      </div>
      <p-table
  [value]="filteredTransactions"
  [paginator]="true"
  [rows]="5"
  [showGridlines]="true"
  responsiveLayout="scroll"
  [globalFilterFields]="['transaction_id', 'voName', 'component', 'amount', 'status', 'approvals']"
>
  <ng-template pTemplate="header">
    <tr>
      <th>
        <div class="flex  items-center">
          ID
          <p-columnFilter field="transaction_id" display="menu" type="numeric" placeholder="Filter ID"></p-columnFilter>
        </div>
      </th>
      <th>
        <div class="flex  items-center">
          VO Name
          <p-columnFilter field="voName" display="menu" placeholder="Filter VO"></p-columnFilter>
        </div>
      </th>
      <th>
        <div class="flex  items-center">
          Component
          <p-columnFilter field="component" display="menu" placeholder="Filter Component"></p-columnFilter>
        </div>
      </th>
      <th>
        <div class="flex  items-center">
          Amount
          <p-columnFilter field="amount" display="menu" type="numeric" placeholder="Filter Amount"></p-columnFilter>
        </div>
      </th>
      <th>
        <div class="flex  items-center">
          Approvals
          <p-columnFilter field="approvals" display="menu" type="numeric" placeholder="Filter Approvals"></p-columnFilter>
        </div>
      </th>
      <th>
        <div class="flex  items-center">
          Status
          <p-columnFilter field="status" display="menu" placeholder="Filter Status"></p-columnFilter>
        </div>
      </th>
      <th>
        <div class="flex items-center">
          Date
          <p-columnFilter field="created_at" display="menu" type="date" placeholder="Filter Date"></p-columnFilter>
        </div>
      </th>
      <th>Actions</th>
    </tr>
  </ng-template>

  <ng-template pTemplate="body" let-trx>
    <tr>
      <td>{{ trx.transaction_id }}</td>
      <td>{{ trx.voName }}</td>
      <td>{{ trx.component }}</td>
      <td>Rs {{ trx.amount }}</td>
      <td>{{ trx.approvals }}/2</td>
      <td>
        <p-tag [value]="trx.status" [severity]="trx.status === 'Pending' ? 'warn' : trx.status === 'Approved' ? 'success' : 'danger'"></p-tag>
      </td>
      <td>{{ depositedDate(trx.deposited_date) }}</td>




      <td>
        <p-button *ngIf="trx.status === 'ForwardedToApprover'" icon="pi pi-check" class="p-button-sm" (click)="openApprovalDialog(trx, 'approve')"></p-button>
        <p-button *ngIf="trx.status === 'ForwardedToApprover'" icon="pi pi-times" class="p-button-sm" (click)="openApprovalDialog(trx, 'reject')"></p-button>
        <p-button *ngIf="trx.status === 'ApprovedOnce'" icon="pi pi-check" class="p-button-sm" (click)="openApprovalDialog(trx, 'approve')"></p-button>
        <p-button *ngIf="trx.status === 'ApprovedOnce'" icon="pi pi-times" class="p-button-sm" (click)="openApprovalDialog(trx, 'reject')"></p-button>
        <p-button icon="pi pi-eye" class="p-button-sm" (click)="viewTransaction(trx)"></p-button>
        <!-- replace your Send to Bank button with this -->
<p-button
  *ngIf="trx.status === 'Approved'"
  label="Send to Bank"
  icon="pi pi-external-link"
  styleClass="p-button-sm p-button-warning"
  (onClick)="initiateImpsP2a(trx)">
</p-button>

      </td>
    </tr>
  </ng-template>

  <ng-template pTemplate="emptymessage">
    <tr>
      <td colspan="8">No transactions found.</td>
    </tr>
  </ng-template>
</p-table>
    </div>
  </div>
</div>

<!-- Approval/Rejection Dialog -->
<p-dialog header="Transaction Final Approval" [(visible)]="approvalDialog"
          [breakpoints]="{ '960px': '75vw' }" [style]="{ width: '30vw' }" [modal]="true">
  <p><strong>Transaction ID:</strong> {{ selectedTransaction?.id }}</p>
  <p><strong>VO:</strong> {{ selectedTransaction?.voName }}</p>
  <p><strong>Component:</strong> {{ selectedTransaction?.component }}</p>
  <p><strong>Amount:</strong> Rs {{ selectedTransaction?.amount }}</p>
  <p><strong>Checked By:</strong> {{ selectedTransaction?.checkedBy }}</p>
  <p><strong>Approvals Received:</strong> {{ selectedTransaction?.approvals }}/2</p>

  <label for="remarks">Remarks</label>
  <textarea p-textarea id="remarks" [(ngModel)]="approvalRemarks" class="w-full" rows="3"></textarea>

  <!-- File Upload Area -->
  <div
    class="border-dashed border-2 border-gray-300 rounded-md p-4 text-center cursor-pointer"
    (drop)="onFileDrop($event)"
    (dragover)="onDragOver($event)"
    (dragleave)="onDragLeave($event)"
    [ngClass]="{ 'bg-gray-100': isDragOver }"
    (click)="fileInput.click()">
    <p class="mb-2">Drag & Drop file here or click to select</p>
    <strong *ngIf="selectedFile">{{ selectedFile.name }}</strong>
    <input type="file" hidden #fileInput (change)="onFileSelected($event)" />
  </div>

  <div *ngIf="uploadedFilePath" class="mt-2 text-sm text-green-600">
    ✔ File uploaded: {{ uploadedFilePath }}
  </div>

  <ng-template #footer>
    <p-button label="Cancel" icon="pi pi-times" class="p-button-text" (click)="approvalDialog = false"></p-button>
    <p-button label="Confirm" icon="pi pi-check" class="p-button-primary" (click)="processApproval()"></p-button>
  </ng-template>
</p-dialog>

<!-- 📋 View Transaction Logs Dialog -->
<p-dialog header="Transaction Details" [(visible)]="detailsDialogVisible"
    [modal]="true" [style]="{ width: '60vw' }" [breakpoints]="{ '960px': '90vw' }">
  <div class="card">
    <p-tabs [(value)]="activeTab">
      <p-tablist>
        <p-tab value="0">Maker</p-tab>
        <p-tab value="1">Checker</p-tab>
        <p-tab value="2">Approver</p-tab>
        <p-tab value="3">Timeline</p-tab>
         <p-tab value="4">Response</p-tab>
      </p-tablist>
      <p-tabpanels>
        <!-- Maker Panel -->
        <p-tabpanel value="0">
          <ng-container *ngFor="let entry of makerLogs">
            <p-panel [header]="'Maker: ' + entry.approver_email" [toggleable]="true" class="mb-3">
              <p><strong>Transaction ID:</strong> {{ entry.transaction_id }}</p>
              <p><strong>Approver Email:</strong> {{ entry.approver_email }}</p>
              <p><strong>Amount:</strong> Rs {{ entry.amount }}</p>
              <p><strong>Component:</strong> {{ entry.component }}</p>
              <!-- Conditionally show Grant Type -->
              <p *ngIf="entry.component === 'Grant' && transactionGrantTypes && transactionGrantTypes.length">
    <strong>Grant Type:</strong> {{ transactionGrantTypes[0].grant_type }}
  </p>
              <p><strong>Remarks:</strong> {{ entry.remarks }}</p>
              <p><strong>Action:</strong> {{ entry.status }}</p>
            </p-panel>
          </ng-container>
        </p-tabpanel>
        <!-- Checker Panel -->
        <p-tabpanel value="1">
          <ng-container *ngFor="let entry of checkerLogs">
            <p-panel [header]="'Checker: ' + entry.approver_email" [toggleable]="true" class="mb-3">
              <p><strong>Transaction ID:</strong> {{ entry.transaction_id }}</p>
              <p><strong>Approver Email:</strong> {{ entry.approver_email }}</p>
              <p><strong>Amount:</strong> Rs {{ entry.amount }}</p>
              <p><strong>Component:</strong> {{ entry.component }}</p>
              <p *ngIf="entry.component === 'Grant' && transactionGrantTypes && transactionGrantTypes.length">
    <strong>Grant Type:</strong> {{ transactionGrantTypes[0].grant_type }}
  </p>
              <p><strong>Remarks:</strong> {{ entry.remarks }}</p>
              <p><strong>Action:</strong> {{ entry.status }}</p>
            </p-panel>
          </ng-container>
        </p-tabpanel>
        <!-- Approver Panel -->
        <p-tabpanel value="2">
          <ng-container *ngFor="let entry of approverLogs">
            <p-panel [header]="'Approver: ' + entry.approver_email" [toggleable]="true" class="mb-3">
              <p><strong>Transaction ID:</strong> {{ entry.transaction_id }}</p>
              <p><strong>Approver Email:</strong> {{ entry.approver_email }}</p>
              <p><strong>Amount:</strong> Rs {{ entry.amount }}</p>
              <p><strong>Component:</strong> {{ entry.component }}</p>
              <p *ngIf="entry.component === 'Grant' && transactionGrantTypes && transactionGrantTypes.length">
    <strong>Grant Type:</strong> {{ transactionGrantTypes[0].grant_type }}
  </p>
              <p><strong>Remarks:</strong> {{ entry.remarks }}</p>
              <p><strong>Action:</strong> {{ entry.status }}</p>
            </p-panel>
          </ng-container>
        </p-tabpanel>
        <!-- Timeline Panel (unchanged) -->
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
        <p-tabpanel value="4">
  <ng-container *ngIf="p2aResponse; else noResponse">
    <div class="p-4">
      <h5>Header</h5>
      <dl class="grid grid-cols-2 gap-x-4 gap-y-2">
        <dt>Channel</dt><dd>{{ p2aResponse.header.channel }}</dd>
        <dt>Req ID</dt><dd>{{ p2aResponse.header.reqId }}</dd>
        <dt>Req Type</dt><dd>{{ p2aResponse.header.reqType }}</dd>
        <dt>Timestamp</dt><dd>{{ p2aResponse.header.timestamp | date:'medium' }}</dd>
        <dt>Version</dt><dd>{{ p2aResponse.header.version }}</dd>
        <dt>HMAC</dt><dd class="break-all">{{ p2aResponse.header.hmac }}</dd>
      </dl>

      <h5 class="mt-4">Body</h5>
      <dl class="grid grid-cols-2 gap-x-4 gap-y-2">
        <dt>Response Code</dt><dd>{{ p2aResponse.body.respCode }}</dd>
        <dt>Response Message</dt><dd>{{ p2aResponse.body.respMsg }}</dd>
        <dt>Transaction ID</dt><dd>{{ p2aResponse.body.txnId }}</dd>
        <dt>RRN</dt><dd>{{ p2aResponse.body.rrn }}</dd>
        <dt>Beneficiary Name</dt>
        <dd>{{ p2aResponse.body.beneName || '—' }}</dd>
      </dl>

      <h5 class="mt-4">Footer</h5>
      <dl class="grid grid-cols-2 gap-x-4 gap-y-2">
        <dt>Node Name</dt><dd>{{ p2aResponse.footer.nodeName }}</dd>
      </dl>
    </div>
  </ng-container>

  <ng-template #noResponse>
    <div class="p-4 italic text-gray-500">
      No payment response available yet.
    </div>
  </ng-template>
</p-tabpanel>

        
      </p-tabpanels>

    </p-tabs>
  </div>
</p-dialog>


    `
})
export class FinalApprovalComponent implements OnInit {

  



  approvalDialog = false;
  selectedTransaction: any = null;
  approvalRemarks = '';
  approvalAction = '';
  searchText = '';
  selectedStatus = '';

  transactions: any[] = [];
  voList: any[] = [];
  transactionGrantTypes: any[] | null = [];

  originalTransactions: any[] = [];
  filteredTransactions: any[] = [];

  p2aResponse: P2aResponse | null = null;

  statusOptions = [
    { label: 'All', value: '' },
    { label: 'Forwarded To Approver', value: 'ForwardedToApprover' },
    { label: 'Approved', value: 'Approved' }
  ];

  private apiUrl = AppConfigService.config.apiUrl;

  constructor(private http: HttpClient, private messageService: MessageService, private imps: ImpsService) {}

  // ---------- normalizers (fix .map is not a function) ----------
  private toArray(v: any): any[] {
    if (Array.isArray(v)) return v;
    if (Array.isArray(v?.$values)) return v.$values; // .NET ref-preserving
    if (Array.isArray(v?.data)) return v.data;       // { data: [...] }
    if (v && typeof v === 'object') return [v];      // single object
    return [];
  }
  private asNum(v: any): number | null {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  private notDeleted(flag: any): boolean {
    return flag === false || flag === 0 || flag === '0' || flag == null;
  }

  ngOnInit(): void {
    this.setDefaultDateRange();
    this.loadVoDetails();
  }

  dateRange: Date[] = [];

  setDefaultDateRange(): void {
    const today = new Date();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(today.getDate() - 6);
    this.dateRange = [sevenDaysAgo, today];
  }

  filterByDate(): void {
    if (!this.dateRange || this.dateRange.length !== 2) return;
    const [start, end] = this.dateRange;
    this.filteredTransactions = this.originalTransactions.filter((trx: any) => {
      const d = new Date(trx.created_at);
      return d >= start && d <= end;
    });
  }
  onClearFilter(): void {
    this.setDefaultDateRange();
    this.filterByDate();
  }


  

  filterTransactions(): void {
    const [start, end] = this.dateRange;
    const q = (this.searchText || '').toLowerCase();
    this.filteredTransactions = this.originalTransactions.filter((trx: any) => {
      const createdAt = new Date(trx.created_at);
      const okDate = createdAt >= start && createdAt <= end;
      const okStatus = !this.selectedStatus || trx.status === this.selectedStatus;
      const okSearch =
        !q ||
        String(trx.transaction_id).includes(q) ||
        (trx.voName || '').toLowerCase().includes(q) ||
        (trx.component || '').toLowerCase().includes(q);
      return okDate && okStatus && okSearch;
    });
  }


  /** Extract items from paged/enveloped responses */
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

/** Get clfCode from localStorage or resolve via ClfDetails using clfId */
private async getClfCode(): Promise<number | null> {
  const cached = Number(localStorage.getItem('clfCode'));
  if (Number.isFinite(cached)) return cached;

  const clfId = this.asNum(localStorage.getItem('clfId'));
  if (!clfId) return null;

  try {
    const clfs = this.extractItems(await this.http
      .get<any>(`${this.apiUrl}/ClfDetails`, { params: { pageNumber: 1, pageSize: 2000 } })
      .toPromise());
    const me = clfs.find((c: any) => this.asNum(c?.clf_id) === clfId);
    const code = this.asNum(me?.clf_code);
    if (code != null) localStorage.setItem('clfCode', String(code));
    return code ?? null;
  } catch {
    return null;
  }
}



  isDragOver = false;
  selectedFile: File | null = null;
  uploadedFilePath = '';

  onDragOver(e: DragEvent) { e.preventDefault(); this.isDragOver = true; }
  onDragLeave(e: DragEvent) { e.preventDefault(); this.isDragOver = false; }
  onFileDrop(e: DragEvent) {
    e.preventDefault(); this.isDragOver = false;
    const file = e.dataTransfer?.files?.[0]; if (file) this.upload(file);
  }
  onFileSelected(e: any) {
    const file: File = e.target.files?.[0]; if (file) this.upload(file);
  }
  private upload(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    this.http.post<any>(`${this.apiUrl}/FileUpload`, formData).subscribe({
      next: (res) => this.uploadedFilePath = res.path,
      error: (err) => console.error('Upload failed', err)
    });
  }

  detailsDialogVisible = false;
  activeTab = 0;

  makerLogs: any[] = [];
  checkerLogs: any[] = [];
  approverLogs: any[] = [];
  timelineEvents: any[] = [];

  // ---------- data loaders ----------
 async loadVoDetails(): Promise<void> {
  const clfCode = await this.getClfCode();
  if (!Number.isFinite(clfCode as number)) {
    console.error('❌ Missing clf_code for logged-in user');
    this.messageService.add({ severity: 'error', summary: 'Error', detail: 'CLF code not found in session' });
    // still continue so UI isn’t dead
    await this.loadFinalApprovalTransactions();
    return;
  }

  // A) mappings (clf_code → vo_code)
  const mapResp = await this.http
    .get<any>(`${this.apiUrl}/ClfVoMappings`, { params: { pageNumber: 1, pageSize: 200 } })
    .toPromise()
    .catch(err => { console.error('❌ ClfVoMappings', err); return null; });

  const mappings = this.extractItems(mapResp);
  const allowedVoCodes = new Set<number>(
    mappings
      .filter(m => this.asNum(m?.clf_code) === (clfCode as number) && this.notDeleted(m?.is_deleted))
      .map(m => this.asNum(m?.vo_code))
      .filter((x): x is number => x != null)
  );

  // B) VO details (resolve vo_code → vo_id; build dropdown only for allowed)
  const voResp = await this.http
    .get<any>(`${this.apiUrl}/VoDetails`, { params: { pageNumber: 1, pageSize: 2000 } })
    .toPromise()
    .catch(err => { console.error('❌ VoDetails', err); return null; });

  const voData = this.extractItems(voResp);
  this.voList = voData
    .filter(v => allowedVoCodes.has(this.asNum(v?.vo_code)!))
    .map(v => ({ label: v?.vo_name, value: this.asNum(v?.vo_id) }))
    .filter(o => o.value != null) as { label: string; value: number }[];

  // after VO list is ready, load transactions
  await this.loadFinalApprovalTransactions();
}


  getVoName(voId: number): string {
    const v = this.voList.find(x => this.asNum(x.value) === this.asNum(voId));
    return v?.label ?? '';
  }

  async loadFinalApprovalTransactions(): Promise<void> {
  try {
    const clfCode = await this.getClfCode();
    if (!Number.isFinite(clfCode as number)) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'CLF code missing in session.' });
      this.transactions = this.filteredTransactions = this.originalTransactions = [];
      return;
    }

    // A) mappings (code→code)
    const mapResp = await this.http
      .get<any>(`${this.apiUrl}/ClfVoMappings`, { params: { pageNumber: 1, pageSize: 200 } })
      .toPromise()
      .catch(err => { console.error('❌ ClfVoMappings', err); return null; });

    const mappings = this.extractItems(mapResp);
    const allowedVoCodes = new Set<number>(
      mappings
        .filter(m => this.asNum(m?.clf_code) === (clfCode as number) && this.notDeleted(m?.is_deleted))
        .map(m => this.asNum(m?.vo_code))
        .filter((x): x is number => x != null)
    );

    // B) resolve vo_code → vo_id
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

    // C) fetch transactions + approval logs
    const [tRes, lRes] = await Promise.all([
      this.http.get<any>(`${this.apiUrl}/Transactions`).toPromise(),
      this.http.get<any>(`${this.apiUrl}/ApprovalLogs`).toPromise()
    ]);

    const transactions = this.extractItems(tRes);
    const approvalLogs = this.extractItems(lRes);

    const filtered = transactions
      .filter(trx =>
        ['ForwardedToApprover', 'ApprovedOnce', 'Approved'].includes(trx.status) &&
        allowedVoIds.has(this.asNum(trx?.vo_id)!)
      )
      .sort((a, b) => (this.asNum(b?.transaction_id)! - this.asNum(a?.transaction_id)!));

    const data = filtered.map(trx => {
      const txLogs = approvalLogs.filter(l => l.transaction_id === trx.transaction_id && l.process === 'Approval');
      const uniqueApprovers = [...new Set(txLogs.map(l => (l.approver_email || '').toLowerCase()))];
      const approvalsCount = trx.status === 'Approved' ? 2 : uniqueApprovers.length;

      return {
        ...trx,
        voName: this.getVoName(this.asNum(trx?.vo_id)!),
        checkedBy: 'Checker A',
        approvals: approvalsCount,
        created_at: new Date(trx.created_at)
      };
    });

    this.transactions = data;
    this.originalTransactions = [...data];

    // init filters
    if (!this.dateRange || this.dateRange.length !== 2) this.setDefaultDateRange();
    this.filterByDate();

    console.log('✅ Approver mapping:',
      { allowedVoCodes: allowedVoCodes.size, allowedVoIds: allowedVoIds.size, rows: data.length });
  } catch (err) {
    console.error('Load final approvals failed:', err);
    this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load transactions/logs' });
    this.transactions = this.filteredTransactions = this.originalTransactions = [];
  }
}


  // ---------- details ----------
  viewTransaction(trx: any) {
    const id = trx.transaction_id;

    this.http.get<any>(`${this.apiUrl}/ApprovalLogs/bytransaction/${id}`).subscribe({
      next: (logsRes) => {
        const logs = this.toArray(logsRes);

        // also load transactions to enrich (normalize too)
        this.http.get<any>(`${this.apiUrl}/Transactions`).subscribe((txRes) => {
          const allTx = this.toArray(txRes);

          const getExtras = (log: any) => {
            const t = allTx.find(x => x.transaction_id === log.transaction_id);
            return {
              amount: t?.amount ?? log.amount ?? '',
              component: t?.component ?? log.component ?? ''
            };
          };

          const enriched = logs.map(l => ({ ...l, ...getExtras(l) }));

          let forwardedCounter = 0;
          const transformed = enriched.map(l => {
            let s = l.status;
            if (s === 'ForwardedToApprover') {
              forwardedCounter++;
              if (forwardedCounter === 2) s = 'ApprovedOnce';
            } else if (s === 'ApprovedOnce') {
              s = 'Approved';
            }
            return { ...l, status: s };
          });

          this.makerLogs = transformed.filter(l => l.process === 'Maker');
          this.checkerLogs = transformed.filter(l => l.process === 'Checker');
          this.approverLogs = transformed.filter(l => l.process === 'Approval');

          let timelineForwardedCounter = 0;
          this.timelineEvents = enriched
            .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
            .map(l => {
              let s = l.status;
              if (s === 'ForwardedToApprover') {
                timelineForwardedCounter++;
                if (timelineForwardedCounter === 2) s = 'ApprovedOnce';
              } else if (s === 'ApprovedOnce') {
                s = 'Approved';
              }
              return { status: s, date: l.created_at };
            });

          // grant type (optional)
          const selectedTx = allTx.find(t => t.transaction_id === id);
          if (selectedTx?.component === 'Grant') {
            this.http.get<any>(`${this.apiUrl}/TransactionGrantTypes/bytransaction/${id}`).subscribe({
              next: (g) => { this.transactionGrantTypes = this.toArray(g); this.detailsDialogVisible = true; },
              error: () => { this.transactionGrantTypes = null; this.detailsDialogVisible = true; }
            });
          } else {
            this.transactionGrantTypes = null;
            this.detailsDialogVisible = true;
          }
        });
      },
      error: (err) => {
        console.error('Error fetching ApprovalLogs:', err);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Could not load transaction details' });
      }
    });
  }

  depositedDate(date: any): string {
    const d = new Date(date);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yy = String(d.getFullYear()).slice(-2);
    return `${dd}-${mm}-${yy}`;
  }

  openApprovalDialog(transaction: any, action: string) {
    this.selectedTransaction = { ...transaction };
    this.approvalRemarks = '';
    this.approvalAction = action;
    this.approvalDialog = true;
  }

  async processApproval() {
    if (!this.approvalRemarks.trim()) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Remarks are required!' });
      return;
    }
    const transactionId = this.selectedTransaction?.transaction_id;
    const currentUser = localStorage.getItem('userEmail');
    const processType = 'Approval';
    const filePath = this.uploadedFilePath || '';
    const transactionStatus = this.selectedTransaction?.status;

    if (!transactionId || !currentUser) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Session expired. Please login again.' });
      return;
    }

    const allLogsRes = await lastValueFrom(this.http.get<any>(`${this.apiUrl}/ApprovalLogs?transactionId=${transactionId}`));
    const allLogs = this.toArray(allLogsRes);
    const validLogs = allLogs.filter(l => l.transaction_id === transactionId && l.process === processType);

    const isDup = validLogs.some(l => (l.approver_email || '').toLowerCase() === currentUser.toLowerCase());
    if (isDup) {
      this.messageService.add({ severity: 'warn', summary: 'Duplicate', detail: 'You have already approved this transaction.' });
      return;
    }

    const approvalPayload = {
      transaction_id: transactionId,
      approver_email: currentUser,
      remarks: this.approvalRemarks,
      process: processType,
      file_path: filePath,
      status: transactionStatus
    };

    this.http.post(`${this.apiUrl}/ApprovalLogs`, approvalPayload).subscribe({
      next: async () => {
        const updatedLogsRes = await lastValueFrom(this.http.get<any>(`${this.apiUrl}/ApprovalLogs?transactionId=${transactionId}`));
        const updatedLogs = this.toArray(updatedLogsRes)
          .filter(l => l.transaction_id === transactionId && l.process === processType);
        const uniqueApprovers = [...new Set(updatedLogs.map(l => (l.approver_email || '').toLowerCase()))];

        let newStatus = '';
        if (uniqueApprovers.length === 1) newStatus = 'ApprovedOnce';
        else if (uniqueApprovers.length >= 2) newStatus = 'Approved';

        if (newStatus) {
          const updatedTransaction = { ...this.selectedTransaction, status: newStatus, remarks: this.approvalRemarks };
          this.http.put(`${this.apiUrl}/Transactions/${transactionId}`, updatedTransaction).subscribe({
            next: () => {
              this.messageService.add({ severity: 'success', summary: `Transaction ${newStatus}`, detail: `Transaction marked as ${newStatus}.` });
              this.approvalDialog = false;
              this.loadFinalApprovalTransactions();
            },
            error: () => {
              this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update transaction status.' });
            }
          });
        } else {
          this.messageService.add({ severity: 'info', summary: 'Approval Saved', detail: 'Your approval is saved. Awaiting further action.' });
          this.approvalDialog = false;
          this.loadFinalApprovalTransactions();
        }
      },
      error: () => this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Approval submission failed.' })
    });
  }

  // ---------- IMPS P2A ----------
  async initiateImpsP2a(trx: any) {
  try {
    const [vosRes, mapRes, clfsRes] = await Promise.all([
      lastValueFrom(this.http.get<any>(`${this.apiUrl}/VoDetails`,     { params: { pageNumber: 1, pageSize: 2000 } })),
      lastValueFrom(this.http.get<any>(`${this.apiUrl}/ClfVoMappings`, { params: { pageNumber: 1, pageSize: 200 } })),
      lastValueFrom(this.http.get<any>(`${this.apiUrl}/ClfDetails`,    { params: { pageNumber: 1, pageSize: 2000 } }))
    ]);

    const vos  = this.extractItems(vosRes);
    const maps = this.extractItems(mapRes);
    const clfs = this.extractItems(clfsRes);

    // VO by id
    const vo   = vos.find(v => this.asNum(v?.vo_id) === this.asNum(trx?.vo_id));
    if (!vo) throw new Error('VO details not found');

    // Prefer code→code mapping; fall back to id→id if codes not present
    const voCode = this.asNum(vo?.vo_code);
    let clf: any | undefined;

    const mapByCode = maps.find(m =>
      this.asNum(m?.vo_code) === voCode && this.notDeleted(m?.is_deleted)
    );
    if (mapByCode) {
      const clfByCode = clfs.find(c => this.asNum(c?.clf_code) === this.asNum(mapByCode?.clf_code));
      if (clfByCode) clf = clfByCode;
    }

    if (!clf) {
      // fallback: old shape (vo_id → clf_id)
      const mapById = maps.find(m =>
        this.asNum(m?.vo_id) === this.asNum(trx?.vo_id) && this.notDeleted(m?.is_deleted)
      );
      if (mapById) {
        const clfById = clfs.find(c => this.asNum(c?.clf_id) === this.asNum(mapById?.clf_id));
        if (clfById) clf = clfById;
      }
    }

    if (!clf) throw new Error('CLF details not found via mapping');

    const req: P2aRequest = {
      header: {
        channel: 'INB',
        reqId: 'INB' + Math.random().toString(36).slice(2, 12),
        reqType: 'P2A',
        timestamp: new Date().toISOString(),
        version: '1',
        hmac: ''
      },
      body: {
        remitterDetails: {
          remName: clf.clf_name,
          remMobNum: clf.contact_number,
          remAccNum: clf.bank_account_number
        },
        beneDetails: {
          beneAccIfsc: vo.ifsc_code,
          beneAccNum: vo.bank_account_number
        },
        txn: {
          remarks: 'Initiate Transaction',
          amount: +trx.amount
        }
      }
    };

    this.imps.processP2a(req).subscribe({
      next: (res) => {
        this.p2aResponse = res;
        this.messageService.add({
          severity: 'success',
          summary: 'Payment Initiated',
          detail: `TxnId=${res.body.txnId} • RRN=${res.body.rrn}`
        });
      },
      error: (err) => {
        console.error('P2A error', err);
        this.messageService.add({ severity: 'error', summary: 'P2A Failed', detail: err.message || 'Unknown error' });
      }
    });
  } catch (err: any) {
    console.error('initiateImpsP2a failed', err);
    this.messageService.add({ severity: 'error', summary: 'Error', detail: err.message || 'Lookup failed' });
  }
}

}
  
