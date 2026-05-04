import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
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
import { TabPanel, TabPanels, TabsModule } from 'primeng/tabs';
import { Panel } from 'primeng/panel';
import { TimelineModule } from 'primeng/timeline';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { CalendarModule } from 'primeng/calendar';
import { environment } from '../../../environments/environment';
import { AppConfigService } from '../../core/services/app-config.service';

@Component({
  selector: 'app-checker-transaction',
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
        <p-toast></p-toast>

        <div class="grid grid-cols-12 gap-8">
            <div class="col-span-12">
  <div class="card p-4"> 
  <div class="flex justify-between">
    <div class="font-semibold text-xl mb-4">Pending Transactions for Approval</div>
    

    </div>

    <!-- Filters Toolbar -->
    <div class="flex flex-wrap justify-between items-center gap-4 mb-4">
      <!-- Date Range Picker (Default Last 7 Days) -->
      
      <!-- Clear Button -->
      <p-button label="Clear" icon="pi pi-filter-slash" class="p-button-outlined" (click)="clearFilters()"></p-button>

      <p-calendar
        [(ngModel)]="dateRange"
        selectionMode="range"
        [showIcon]="true"
        dateFormat="dd-mm-yy"
        
        [placeholder]="'Last 7 Days'"
        (onSelect)="filterTransactions()">
      </p-calendar>

      <!-- Global Search -->
      <p-iconfield iconPosition="left">
        <input pInputText type="text" [(ngModel)]="searchText" (input)="filterTransactions()" placeholder="Search keyword" />
        <p-inputicon><i class="pi pi-search"></i></p-inputicon>
      </p-iconfield>
    </div>

    <!-- Status Dropdown Filter -->
    

    <!-- Transactions Table -->
    <p-table
      #dt
      [value]="filteredTransactionsList"
      [paginator]="true"
      [rows]="5"
      [showGridlines]="true"
      [globalFilterFields]="['transaction_id', 'voName', 'component', 'amount', 'status']"
      responsiveLayout="scroll">
      
      <ng-template pTemplate="header">
        <tr>
          <th>
            <div class="flex justify-between items-center">
              Transaction ID
              <p-columnFilter field="transaction_id" display="menu" type="numeric" placeholder="Filter ID"></p-columnFilter>
            </div>
          </th>
          <th>
            <div class="flex justify-between items-center">
              VO Name
              <p-columnFilter field="voName" display="menu" placeholder="Filter VO"></p-columnFilter>
            </div>
          </th>
          <th>
            <div class="flex justify-between items-center">
              Component
              <p-columnFilter field="component" display="menu" placeholder="Filter Component"></p-columnFilter>
            </div>
          </th>
          <th>
            <div class="flex justify-between items-center">
              Amount
              <p-columnFilter field="amount" display="menu" type="numeric" placeholder="Filter Amount"></p-columnFilter>
            </div>
          </th>
          <th>
            <div class="flex justify-between items-center">
              Date
              <p-columnFilter field="date" display="menu" type="date" placeholder="Filter Date"></p-columnFilter>
            </div>
          </th>
          <th>
            <div class="flex justify-between items-center">
              Status
              <p-columnFilter field="status" display="menu" placeholder="Filter Status"></p-columnFilter>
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
          <td>{{ trx.date | date: 'yyyy-MM-dd' }}</td>
          <td>
            <p-tag [value]="trx.status" [severity]="trx.status === 'PendingByChecker' ? 'warn' : trx.status === 'Approved' ? 'success' : 'danger'"></p-tag>
          </td>
          <td>
            <p-button *ngIf="trx.status === 'PendingByChecker'" icon="pi pi-check" class="p-button-sm" (click)="openApprovalDialog(trx, 'approve')"></p-button>
            <p-button *ngIf="trx.status === 'PendingByChecker'" icon="pi pi-times" class="p-button-sm" (click)="openApprovalDialog(trx, 'reject')"></p-button>
            <p-button *ngIf="trx.status === 'RejectedByApprover'" icon="pi pi-times" class="p-button-sm" (click)="openApprovalDialog(trx, 'reject')"></p-button>
            <p-button icon="pi pi-eye" class="p-button-sm" (click)="viewTransaction(trx)"></p-button>
          </td>
        </tr>
      </ng-template>

      <ng-template pTemplate="emptymessage">
        <tr>
          <td colspan="7">No transactions found.</td>
        </tr>
      </ng-template>
    </p-table>
  </div>
</div>


        <!-- Approval/Rejection Dialog -->
        <p-dialog header="Transaction Approval" [(visible)]="approvalDialog" [breakpoints]="{ '960px': '75vw' }" [style]="{ width: '30vw' }" [modal]="true">
            <p><strong>Transaction ID:</strong> {{ selectedTransaction?.id }}</p>
            <p><strong>VO:</strong> {{ selectedTransaction?.voName }}</p>
            <p><strong>Component:</strong> {{ selectedTransaction?.component }}</p>
            <p><strong>Amount:</strong> Rs {{ selectedTransaction?.amount }}</p>
            <p><strong>Date:</strong> {{ selectedTransaction?.date | date }}</p>

            <label for="remarks">Remarks</label>
            <textarea p-textarea id="remarks" [(ngModel)]="approvalRemarks" class="w-full" rows="3"></textarea>

            <!-- 🔽 File Upload Area -->
<div
  class="border-dashed border-2 border-gray-300 rounded-md p-4 text-center cursor-pointer"
  (drop)="onFileDrop($event)"
  (dragover)="onDragOver($event)"
  (dragleave)="onDragLeave($event)"
  [ngClass]="{ 'bg-gray-100': isDragOver }"
  (click)="fileInput.click()"
>
  <p class="mb-2">Drag & Drop file here or click to select</p>
  <strong *ngIf="selectedFile">{{ selectedFile.name }}</strong>
  <input type="file" hidden #fileInput (change)="onFileSelected($event)" />
</div>

<!-- Optional: Preview -->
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
        <!-- TransactionReceiver Panel (unchanged) -->
        
      </p-tabpanels>
    </p-tabs>
  </div>
</p-dialog>
    `
})
export class CheckerTransactionComponent implements OnInit {
    approvalDialog: boolean = false;
    selectedTransaction: any = null;
    approvalRemarks: string = '';
    approvalAction: string = '';
    searchText: string = '';
    selectedStatus: string = '';
    transactionGrantTypes: any[] | null = [];
  
    transactions: any[] = [];
    voList: any[] = [];

    dateRange: Date[] = [];
originalTransactions: any[] = [];
filteredTransactionsList: any[] = [];

  // 2. Define the base API URL from the environment file
    private apiUrl = AppConfigService.config.apiUrl;
    
  
    constructor(private http: HttpClient, private messageService: MessageService) {}
  
    ngOnInit(): void {
      this.loadVoDetails();
      this.setDefaultDateRange();
  
    }

    // ✅ normalize any API shape to an array
private toArray(v: any): any[] {
  if (Array.isArray(v)) return v;
  if (Array.isArray(v?.$values)) return v.$values;   // .NET ref-preserving serializer
  if (Array.isArray(v?.data)) return v.data;         // common envelope
  if (v && typeof v === 'object') return [v];        // single object
  return [];
}
private asNum(v: any): number | null {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}
private notDeleted(flag: any): boolean {
  // treat null/undefined/false/0/"0" as NOT deleted
  return flag === false || flag === 0 || flag === '0' || flag == null;
}


    setDefaultDateRange(): void {
      const today = new Date();
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(today.getDate() - 6);
      this.dateRange = [sevenDaysAgo, today];
    }
    
    filterTransactions(): void {
      const [start, end] = this.dateRange;
      const search = this.searchText.toLowerCase();
    
      this.filteredTransactionsList = this.originalTransactions.filter((trx: any) => {
        const trxDate = new Date(trx.date);
        const matchDate = trxDate >= start && trxDate <= end;
        const matchStatus = !this.selectedStatus || trx.status === this.selectedStatus;
        const matchSearch =
          trx.transaction_id?.toString().includes(search) ||
          trx.voName?.toLowerCase().includes(search) ||
          trx.component?.toLowerCase().includes(search);
    
        return matchDate && matchStatus && matchSearch;
      });
    }
    
    clearFilters(): void {
      this.searchText = '';
      this.selectedStatus = '';
      
      this.filterTransactions();
    }


    /** Extract items from PagedResult or common envelopes */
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

/** Get clfCode from localStorage or resolve via ClfDetails */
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


    isDragOver: boolean = false;
    selectedFile: File | null = null;
    uploadedFilePath: string = '';
    
    onDragOver(event: DragEvent) {
      event.preventDefault();
      this.isDragOver = true;
    }
    
    onDragLeave(event: DragEvent) {
      event.preventDefault();
      this.isDragOver = false;
    }
    
    onFileDrop(event: DragEvent) {
        event.preventDefault();
        this.isDragOver = false;
      
        const file = event.dataTransfer?.files?.[0];
        if (file) {
          this.selectedFile = file;
      
          const formData = new FormData();
          formData.append('file', file);
      
          this.http.post<any>(`${this.apiUrl}/FileUpload`, formData).subscribe({
            next: (res) => {
              this.uploadedFilePath = res.path;
              console.log('✅ File uploaded via drag & drop:', res);
            },
            error: (err) => {
              console.error('❌ Drag & Drop Upload failed:', err);
            }
          });
        }
      }
      
    
    onFileSelected(event: any) {
        const file: File = event.target.files[0];
        if (file) {
          this.selectedFile = file;
      
          const formData = new FormData();
          formData.append('file', file);
      
          this.http.post<any>(`${this.apiUrl}/FileUpload`, formData).subscribe({
            next: (res) => {
              this.uploadedFilePath = res.path;
              console.log('✅ File uploaded:', res);
            },
            error: (err) => {
              console.error('❌ Upload failed:', err);
            }
          });
        }
      }

      detailsDialogVisible: boolean = false;
activeTab: number = 0;

makerLogs: any[] = [];
checkerLogs: any[] = [];
approverLogs: any[] = [];
timelineEvents: any[] = [];

// Transaction table API (used for component and amount fallback)
transactionList: any[] = [];

viewTransaction(trx: any) {
  const transactionId = trx.transaction_id;

  this.http.get<any>(`${this.apiUrl}/ApprovalLogs/bytransaction/${transactionId}`).subscribe({
    next: (logsRes) => {
      const logs = this.toArray(logsRes);

      this.http.get<any>(`${this.apiUrl}/Transactions`).subscribe((tRes) => {
        const transactions = this.toArray(tRes);
        this.transactionList = transactions;

        const getExtras = (log: any) => {
          const tx = transactions.find(t => this.asNum(t?.transaction_id) === this.asNum(log?.transaction_id));
          return {
            amount: tx?.amount ?? log.amount ?? '',
            component: tx?.component ?? log.component ?? ''
          };
        };

        const enrichedLogs = logs.map(log => ({ ...log, ...getExtras(log) }));

        let forwardedCounter = 0;
        const transformedLogs = enrichedLogs.map(log => {
          let updatedStatus = log.status;
          if (updatedStatus === 'ForwardedToApprover') {
            forwardedCounter++;
            if (forwardedCounter === 2) updatedStatus = 'ApprovedOnce';
          } else if (updatedStatus === 'ApprovedOnce') {
            updatedStatus = 'Approved';
          }
          return { ...log, status: updatedStatus };
        });

        this.makerLogs   = transformedLogs.filter(log => log.process === 'Maker');
        this.checkerLogs = transformedLogs.filter(log => log.process === 'Checker');
        this.approverLogs= transformedLogs.filter(log => log.process === 'Approval');

        let timelineForwardedCounter = 0;
        this.timelineEvents = enrichedLogs
          .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
          .map(log => {
            let timelineStatus = log.status;
            if (timelineStatus === 'ForwardedToApprover') {
              timelineForwardedCounter++;
              if (timelineForwardedCounter === 2) timelineStatus = 'ApprovedOnce';
            } else if (timelineStatus === 'ApprovedOnce') {
              timelineStatus = 'Approved';
            }
            return { status: timelineStatus, date: log.created_at };
          });

        const selectedTransaction = transactions.find(t => this.asNum(t?.transaction_id) === this.asNum(transactionId));
        if (selectedTransaction?.component === 'Grant') {
          this.http.get<any>(`${this.apiUrl}/TransactionGrantTypes/bytransaction/${transactionId}`)
            .subscribe({
              next: (gRes) => {
                this.transactionGrantTypes = this.toArray(gRes);
                this.detailsDialogVisible = true;
              },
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


  
   async loadVoDetails(): Promise<void> {
  const clfCode = await this.getClfCode();
  if (!Number.isFinite(clfCode as number)) {
    console.error('❌ Missing clf_code for logged-in user');
    this.messageService.add({ severity: 'error', summary: 'Error', detail: 'CLF code not found in session' });
    // still proceed to load transactions so UI isn’t dead
    this.loadPendingTransactions();
    return;
  }

  // 1) mappings (clf_code → vo_code)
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

  // 2) VO details (contains vo_code + vo_id)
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
  this.loadPendingTransactions();
}


  
    getVoName(voId: number): string {
      const vo = this.voList.find(v => v.value === voId);
      return vo ? vo.label : '';
    }
  
   async loadPendingTransactions(): Promise<void> {
  const clfCode = await this.getClfCode();
  if (!Number.isFinite(clfCode as number)) {
    console.error('❌ CLF code not found in localStorage.');
    this.messageService.add({ severity: 'error', summary: 'Error', detail: 'CLF code is missing from session.' });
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

  // C) transactions filtered by allowed vo_id
  this.http.get<any>(`${this.apiUrl}/Transactions`).subscribe({
    next: (tRes) => {
      const data = this.extractItems(tRes);
      const filtered = data
        .filter(trx =>
          (
            trx.status === 'Pending' ||
            trx.status === 'PendingByChecker' ||
            trx.status === 'RejectedByApprover' ||
            trx.status === 'ApprovedOnce' ||
            trx.status === 'Approved'
          ) && allowedVoIds.has(this.asNum(trx?.vo_id)!)
        )
        .sort((a, b) => (this.asNum(b?.transaction_id)! - this.asNum(a?.transaction_id)!));

      this.originalTransactions = filtered.map(trx => ({
        ...trx,
        voName: this.getVoName(this.asNum(trx?.vo_id)!),
        date: trx?.transaction_date
      }));

      // initialize filters
      if (!this.dateRange || this.dateRange.length !== 2) this.setDefaultDateRange();
      this.filterTransactions();

      // quick debug
      console.log(
        '✅ Checker mapped:',
        { maps: mappings.length, allowedVoCodes: allowedVoCodes.size, voData: voData.length, allowedVoIds: allowedVoIds.size, txs: this.originalTransactions.length }
      );
    },
    error: (err) => {
      console.error('❌ Error loading transactions:', err);
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load transactions' });
    }
  });
}


      
      
  
    filteredTransactions() {
      return this.transactions.filter(trx =>
        (this.selectedStatus === '' || trx.status === this.selectedStatus) &&
        (this.searchText === '' ||
          trx.id?.toString().includes(this.searchText) ||
          trx.voName?.toLowerCase().includes(this.searchText.toLowerCase()) ||
          trx.component?.toLowerCase().includes(this.searchText.toLowerCase()))
      );
    }
  
    openApprovalDialog(transaction: any, action: string) {
      this.selectedTransaction = { ...transaction };
      this.approvalRemarks = '';
      this.approvalAction = action;
      this.approvalDialog = true;
    }
  
    processApproval() {
        if (!this.approvalRemarks.trim()) {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Remarks are required!' });
          return;
        }
      
        const updatedStatus = this.approvalAction === 'approve' ? 'ForwardedToApprover' : 'RejectedByChecker';
      
        const updatedTransaction = {
          ...this.selectedTransaction,
          status: updatedStatus,
          remarks: this.approvalRemarks
        };
      
        const currentUser = localStorage.getItem('userEmail'); // Email of the checker

        const filePath = this.uploadedFilePath || '';
      
        if (!currentUser) {
          this.messageService.add({ severity: 'error', summary: 'Session Error', detail: 'User session expired.' });
          return;
        }
      
        this.http.put(`${this.apiUrl}/Transactions/${updatedTransaction.transaction_id}`, updatedTransaction).subscribe({
          next: () => {
            this.messageService.add({
              severity: this.approvalAction === 'approve' ? 'success' : 'warn',
              summary: `Transaction ${this.approvalAction === 'approve' ? 'Forwarded' : 'Rejected'}`,
              detail: `Transaction ${updatedTransaction.transaction_id} ${updatedStatus}`
            });
      
            // 🔽 Insert entry into ApprovalLogs table
            const approvalLog = {
              transaction_id: updatedTransaction.transaction_id,
              approver_email: currentUser,
              remarks: this.approvalRemarks,
              process: 'Checker',
              file_path: filePath, // You can update this if file upload is added later
              status: updatedStatus
            };
      
            this.http.post(`${this.apiUrl}/ApprovalLogs`, approvalLog).subscribe({
              next: () => console.log('📝 Approval log saved for Checker:', approvalLog),
              error: (err) => console.error('❌ Failed to save approval log:', err)
            });
      
            this.approvalDialog = false;
            this.loadPendingTransactions();
          },
          error: err => {
            console.error('Approval error', err);
            this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update transaction' });
          }
        });
      }      
      
  
    
  }
