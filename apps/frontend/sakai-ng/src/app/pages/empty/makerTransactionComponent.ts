import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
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
import { TransactionReceiverService } from '../service/transaction-receiver.service';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { environment } from '../../../environments/environment';
import { AppConfigService } from '../../core/services/app-config.service';

@Component({
    selector: 'app-maker-transaction',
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
        TagModule,InputTextModule,
                    TabPanels,
                    TabPanel,
                    Panel,
                    TabsModule,
                    TimelineModule,IconFieldModule,InputIconModule
    ],
    providers: [MessageService],
    template: `
        <p-toast></p-toast>

        <div class="grid grid-cols-12">
            <!-- Transaction Form -->
            

<!-- Transaction Form Dialog -->
<p-dialog header="Initiate New Transaction" [(visible)]="transactionDialog" [modal]="true" [style]="{ width: '40vw' }" [breakpoints]="{ '960px': '90vw' }">
  <div class="p-2 text-right text-sm text-blue-600 font-semibold">
    Total Fund Available: Rs {{ totalFund }}
  </div>
  <div class="flex flex-col gap-3">
    <!-- VO Name Dropdown -->
    <label for="voName">VO Name</label>
   <p-dropdown
  name="voName" id="voName"
  [options]="voList"
  [(ngModel)]="transaction.voName"
  placeholder="Select VO"
  class="w-full"
  [filter]="true" filterBy="label"
  [showClear]="true" [appendTo]="'body'"
  [virtualScroll]="true" [virtualScrollItemSize]="36"
  class="w-[200%]">
</p-dropdown>


    <!-- Component Dropdown -->
    <label for="component">Component</label>
    <p-dropdown id="component" [options]="components" [(ngModel)]="transaction.component" placeholder="Select Component" class="w-full"></p-dropdown>
    
    <!-- Conditional Grant Type Dropdown -->
    <div class="flex flex-col gap-2" *ngIf="transaction.component === 'Grant'">
      <label for="grantType">Grant Type</label>
      <p-dropdown id="grantType" [options]="grantTypeOptions" [(ngModel)]="transaction.grantType" placeholder="Select Grant Type" class="w-full" required></p-dropdown>
    </div>
    
    <!-- Amount -->
    <label for="amount">Amount</label>
    <p-inputNumber id="amount" [(ngModel)]="transaction.amount" class="w-full" [min]="1" placeholder="Enter Amount"></p-inputNumber>
    
    <!-- Transaction Date -->
    <label for="transactionDate">Transaction Date</label>
    <p-calendar id="transactionDate" [(ngModel)]="transaction.date" class="w-full" showIcon></p-calendar>
    
    <!-- Remarks -->
    <label for="remarks">Remarks</label>
    <textarea p-textarea id="remarks" [(ngModel)]="transaction.remarks" class="w-full" rows="3"></textarea>
  </div>
  <ng-template #footer>
    <p-button label="Cancel" icon="pi pi-times" class="p-button-text" (click)="closeTransactionDialog()"></p-button>
    <p-button label="Submit" icon="pi pi-check" class="p-button-primary ml-2" (click)="submitTransaction()"></p-button>
  </ng-template>
</p-dialog>



            <!-- Transactions Table -->
            <div class="col-span-12">
                <div class="card p-4"><div class="flex flex-wrap justify-between items-center gap-4 mb-4">
                
                    <div class="font-semibold text-xl mb-4">Draft & Pending Transactions</div>
                    <p-button label="New Transaction" icon="pi pi-plus" class="p-button-success" (click)="openTransactionDialog()"></p-button>
                    </div>


                    <!-- Top Button to Open Form Dialog -->
<div class="col-span-12 flex justify-between mb-2">
    

    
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
      <p-inputicon>
        <i class="pi pi-search"></i>
      </p-inputicon>
    </p-iconfield>
</div>



                    <p-table #dt [value]="transactions" [paginator]="true" [rows]="5" [showGridlines]="true" [globalFilterFields]="['transaction_id', 'voName', 'component', 'amount', 'status']" responsiveLayout="scroll">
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
          Status
          <p-columnFilter field="status" display="menu" placeholder="Filter Status"></p-columnFilter>
        </div>
      </th>
      <th>
        <div class="flex justify-between items-center">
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
      <td>{{ getVoName(trx.vo_id) }}</td>
      <td>{{ trx.component }}</td>
      <td>Rs {{ trx.amount }}</td>
      <td>
        <p-tag [value]="trx.status" [severity]="trx.status === 'Draft' ? 'info' : 'warn'"></p-tag>
      </td>
      <td>{{ trx.created_at | date: 'short' }}</td>
      <td>
        <p-button *ngIf="trx.status === 'Draft'" icon="pi pi-check" class="p-button-sm p-button-primary" (click)="editTransaction(trx)"></p-button>
        <p-button *ngIf="trx.status === 'Draft'" icon="pi pi-trash" class="p-button-sm" (click)="deleteTransaction(trx)"></p-button>
        <p-button *ngIf="trx.status === 'RejectedByChecker'" icon="pi pi-trash" class="p-button-sm" (click)="deleteTransaction(trx)"></p-button>
        <p-button *ngIf="trx.status === 'Pending'" icon="pi pi-eye" class="p-button-sm p-button-secondary" (click)="viewTransaction(trx)"></p-button>
        <p-button *ngIf="trx.status === 'Approved'" icon="pi pi-eye" class="p-button-sm" (click)="viewTransaction(trx)"></p-button>
        <p-button *ngIf="trx.status === 'ApprovedOnce'" icon="pi pi-eye" class="p-button-sm" (click)="viewTransaction(trx)"></p-button>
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
        </div>

        <!-- Confirmation Dialog -->
        <p-dialog header="Confirm Transaction" [(visible)]="confirmDialog" [breakpoints]="{ '960px': '75vw' }" [style]="{ width: '30vw' }" [modal]="true">
            <p>Are you sure you want to submit this transaction?</p>
            <p><strong>VO:</strong> {{ getVoName(transaction.voName) }}</p>
            <p><strong>Component:</strong> {{ transaction.component }}</p>
            <p><strong>Amount:</strong> Rs {{ transaction.amount }}</p>
            <p><strong>Date:</strong> {{ transaction.date | date }}</p>
            <p><strong>Remarks:</strong> {{ transaction.remarks }}</p>
            <ng-template #footer>
                <p-button label="Cancel" icon="pi pi-times" class="p-button-text" (click)="confirmDialog = false"></p-button>
                <p-button label="Confirm" icon="pi pi-check" class="p-button-primary" (click)="submitTransaction()"></p-button>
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
        <p-tab value="4">TransactionReceiver</p-tab>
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
        <p-tabpanel value="4">
          <p-button label="Send Dummy Transaction" icon="pi pi-upload" (click)="sendDummyTransaction()">maker</p-button>
        </p-tabpanel>
      </p-tabpanels>
    </p-tabs>
  </div>
</p-dialog>

    `
})
export class MakerTransactionComponent implements OnInit {
  transaction: any = {
    voName: '',
    component: '',
    amount: null,
    date: new Date(),
    remarks: '',
    grantType: null  // New field for Grant Type (only applicable when component is "Grant")
  };

  voList: any[] = [];
  components: any[] = [
    { label: 'Grant', value: 'Grant' },
    { label: 'Loan', value: 'Loan' }
  ];
  // New dropdown options for Grant Type
  grantTypeOptions: any[] = [
    { label: 'Salary', value: 'Salary' },
    { label: 'Expense', value: 'Expense' }
  ];

  transactions: any[] = [];
  confirmDialog: boolean = false;

  transactionGrantTypes: any[] | null = [];


  transactionDialog: boolean = false;

  totalFund: number = 10000000;

  originalTransactions: any[] = [];

openTransactionDialog(): void {
  this.transactionDialog = true;
  this.resetForm(); // optional: clear form when opening
}

closeTransactionDialog(): void {
  this.transactionDialog = false;
}

onGlobalFilter(table: any, event: Event) {
  table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
}

/** Pull the array out of a paged or common .NET shape */
private extractItems(v: any): any[] {
  if (!v) return [];
  if (Array.isArray(v)) return v;

  // PagedResult<T> { items, total, pageNumber, pageSize }
  if (Array.isArray(v.items)) return v.items;
  if (Array.isArray(v.items?.$values)) return v.items.$values;

  // Common envelopes
  if (Array.isArray(v.data)) return v.data;
  if (Array.isArray(v.data?.$values)) return v.data.$values;

  // Raw ref-preserving array
  if (Array.isArray(v.$values)) return v.$values;

  // Fallback: first array found in object
  const firstArray = Object.values(v).find(Array.isArray);
  return Array.isArray(firstArray) ? (firstArray as any[]) : [];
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


dateRange: Date[] = [];

setDefaultDateRange(): void {
  const today = new Date();
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(today.getDate() - 6); // last 7 days including today
  this.dateRange = [sevenDaysAgo, today];
}

filterByDate(): void {
  if (!this.dateRange || this.dateRange.length !== 2) return;

  const [start, end] = this.dateRange;

  this.transactions = this.originalTransactions.filter((trx: any) => {
    const trxDate = new Date(trx.created_at);
    return trxDate >= start && trxDate <= end;
  });
}

clear(table: any) {
  table.clear();
}

private apiUrl = AppConfigService.config.apiUrl;
  // API endpoints
  
  constructor(private http: HttpClient, private messageService: MessageService, private transactionService: TransactionReceiverService) {}

  ngOnInit(): void {
    this.setDefaultDateRange();
    this.loadVoDetails();
    
    this.loadTransactions();
  }

  // ✅ normalize any API shape to an array
private toArray(v: any): any[] {
  if (Array.isArray(v)) return v;
  if (Array.isArray(v?.$values)) return v.$values;   // .NET ref-preserving
  if (Array.isArray(v?.data)) return v.data;         // common envelope
  if (v && typeof v === 'object') return [v];        // single object
  return [];
}
private asNum(v: any): number | null {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}
private isFalseyDeleted(flag: any): boolean {
  return flag === false || flag === 0 || flag === '0' || flag == null;
}


  sendDummyTransaction() {
    const dummyPayload = {
      source_system: 'ExternalApp1',
      received_data: JSON.stringify({ vo_id: 1, amount: 5000, remarks: 'Test dummy data' }),
      status: 'PendingByChecker'
    };
  
    this.transactionService.sendTransaction(dummyPayload).subscribe({
        next: (res: any) => {
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: res.message || 'Transaction saved successfully!'
            });
          }
          
          ,
      error: (err) => {
        console.error('❌ Error sending transaction:', err);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to receive transaction.' });
      }
    });
  }

 async loadVoDetails(): Promise<void> {
  const clfCode = await this.getClfCode();
  if (!Number.isFinite(clfCode as number)) {
    console.error('❌ Missing clf_code for logged-in user');
    this.messageService.add({ severity: 'error', summary: 'Error', detail: 'CLF code not found in session' });
    return;
  }

  // a) mappings (code→code)
  const mapResp = await this.http
    .get<any>(`${this.apiUrl}/ClfVoMappings`, { params: { pageNumber: 1, pageSize: 200 } })
    .toPromise()
    .catch(err => { console.error('❌ mappings', err); return null; });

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
    .catch(err => { console.error('❌ vo details', err); return null; });

  const voData = this.extractItems(voResp);

  this.voList = voData
    .filter(v => allowedVoCodes.has(this.asNum(v?.vo_code)!))
    .map(v => ({ label: v?.vo_name, value: this.asNum(v?.vo_id) }))
    .filter(o => o.value != null) as { label: string; value: number }[];

  // Optional: quick log to verify
  console.log('✅ VO options for clfCode', clfCode, this.voList.slice(0, 5), '… total:', this.voList.length);
}



  

  // Load existing transactions from API
  // Load existing transactions from API
 async loadTransactions(): Promise<void> {
  const clfCode = await this.getClfCode();
  if (!Number.isFinite(clfCode as number)) {
    this.messageService.add({ severity: 'error', summary: 'Error', detail: 'CLF code is missing from session.' });
    return;
  }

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

  this.http.get<any>(`${this.apiUrl}/Transactions`).subscribe({
    next: (tRes) => {
      const data = this.extractItems(tRes);
      const filtered = data
        .filter(trx =>
          ['Draft', 'RejectedByChecker', 'Approved', 'ApprovedOnce', 'PendingByChecker'].includes(trx?.status) &&
          allowedVoIds.has(this.asNum(trx?.vo_id)!)
        )
        .sort((a, b) => (this.asNum(b?.transaction_id)! - this.asNum(a?.transaction_id)!));

      this.originalTransactions = filtered;
      this.filterByDate();
    },
    error: err => {
      console.error('❌ Transactions', err);
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load transactions' });
    }
  });
}



  
  
  

  resetForm(): void {
    this.transaction = {
      voName: '',
      component: '',
      amount: null,
      date: new Date(),
      remarks: ''
    };
  }

  submitTransaction(): void {
    const currentUser = localStorage.getItem('userEmail');
    const enteredAmount = this.transaction.amount;

    if (enteredAmount > this.totalFund) {
      this.messageService.add({
        severity: 'error',
        summary: 'Insufficient Funds',
        detail: `You cannot initiate a transaction more than Rs ${this.totalFund}`
      });
      return;
    }

    const payload = {
      vo_id: this.transaction.voName,
      component: this.transaction.component,
      amount: enteredAmount,
      transaction_date: this.transaction.date?.toISOString(),
      remarks: this.transaction.remarks,
      status: 'PendingByChecker',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      is_deleted: false
    };

    // Post to Transactions API
    this.http.post<any>(`${this.apiUrl}/Transactions`, payload).subscribe(
      response => {
        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Transaction submitted successfully.' });
        // Close dialog and refresh transactions if needed
        // Save Maker log etc.
        const approvalLog = {
          transaction_id: response.transaction_id,
          approver_email: currentUser,
          remarks: payload.remarks,
          process: 'Maker',
          file_path: '',
          status: 'PendingByChecker',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          is_deleted: false
        };

        this.http.post(`${this.apiUrl}/ApprovalLogs`, approvalLog).subscribe({
          next: () => console.log('Logged Maker transaction to ApprovalLogs.'),
          error: err => console.error('Failed to log Maker transaction:', err)
        });

        // If the transaction component is "Grant", save the grant type
        if (this.transaction.component === 'Grant' && this.transaction.grantType) {
          const grantPayload = {
            transaction_id: response.transaction_id,
            grant_type: this.transaction.grantType,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            is_deleted: false
          };

          this.http.post(`${this.apiUrl}/TransactionGrantTypes`, grantPayload).subscribe({
            next: () => console.log('Saved TransactionGrantType record.'),
            error: err => console.error('Error saving TransactionGrantType record:', err)
          });
        }
      },
      error => {
        console.error('Error submitting transaction:', error);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to submit transaction.' });
      }
    );
  }

  
  

  editTransaction(trx: any): void {
    const currentUser = localStorage.getItem('userEmail');
    const updatedTransaction = { ...trx, status: 'PendingByChecker' };
  
    this.http.put(`${this.apiUrl}/Transactions/${trx.transaction_id}`, updatedTransaction).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Updated', detail: 'Status changed to PendingByChecker.' });
        this.loadTransactions();
  
        // 🔽 Log the status update in ApprovalLogs
        const approvalLog = {
          transaction_id: trx.transaction_id,
          approver_email: currentUser,
          remarks: trx.remarks,
          process: 'Maker',
          file_path: '', // Optional: Add path if available
          status: 'PendingByChecker'
        };
  
        this.http.post(`${this.apiUrl}/ApprovalLogs`, approvalLog).subscribe({
          next: () => console.log('📝 Logged status update to PendingByChecker in ApprovalLogs.'),
          error: err => console.error('❌ Failed to log status update:', err)
        });
      },
      error: (err) => {
        console.error('Error updating transaction:', err);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update transaction status.' });
      }
    });
  }
  
  

  deleteTransaction(trx: any): void {
    // Delete transaction via API call
    this.http.delete(`${this.apiUrl}/Transactions/${trx.id}`).subscribe(
      response => {
        this.messageService.add({ severity: 'warn', summary: 'Deleted', detail: 'Transaction deleted.' });
        this.loadTransactions();
      },
      error => {
        console.error('Error deleting transaction:', error);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete transaction.' });
      }
    );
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
  console.log('Viewing transaction with id:', transactionId);

  this.http.get<any>(`${this.apiUrl}/ApprovalLogs/bytransaction/${transactionId}`).subscribe({
    next: (rawLogs) => {
      const logs = this.toArray(rawLogs);            // ← normalize

      this.http.get<any>(`${this.apiUrl}/Transactions`).subscribe({
        next: (rawTxs) => {
          const transactions = this.toArray(rawTxs); // ← normalize
          this.transactionList = transactions;

          const getExtras = (log: any) => {
            const tx = this.transactionList.find(t => t.transaction_id === log.transaction_id);
            return {
              amount: tx?.amount ?? log.amount ?? '',
              component: tx?.component ?? log.component ?? ''
            };
          };

          const enrichedLogs = logs.map((log: any) => ({ ...log, ...getExtras(log) }));

          let forwardedCounter = 0;
          const transformedLogs = enrichedLogs.map((log: any) => {
            let updatedStatus = log.status;
            if (updatedStatus === 'ForwardedToApprover') {
              forwardedCounter++;
              if (forwardedCounter === 2) updatedStatus = 'ApprovedOnce';
            } else if (updatedStatus === 'ApprovedOnce') {
              updatedStatus = 'Approved';
            }
            return { ...log, status: updatedStatus };
          });

          this.makerLogs    = transformedLogs.filter((log: any) => log.process === 'Maker');
          this.checkerLogs  = transformedLogs.filter((log: any) => log.process === 'Checker');
          this.approverLogs = transformedLogs.filter((log: any) => log.process === 'Approval');

          let timelineForwardedCounter = 0;
          this.timelineEvents = enrichedLogs
            .sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
            .map((log: any) => {
              let timelineStatus = log.status;
              if (timelineStatus === 'ForwardedToApprover') {
                timelineForwardedCounter++;
                if (timelineForwardedCounter === 2) timelineStatus = 'ApprovedOnce';
              } else if (timelineStatus === 'ApprovedOnce') {
                timelineStatus = 'Approved';
              }
              return { status: timelineStatus, date: log.created_at };
            });

          const selectedTransaction = transactions.find((t: any) => t.transaction_id === transactionId);
          if (selectedTransaction?.component === 'Grant') {
            this.http.get<any>(`${this.apiUrl}/TransactionGrantTypes/bytransaction/${transactionId}`)
              .subscribe({
                next: (rawGrant) => {
                  this.transactionGrantTypes = this.toArray(rawGrant); // normalize here too
                  this.detailsDialogVisible = true;
                },
                error: () => { this.detailsDialogVisible = true; }
              });
          } else {
            this.transactionGrantTypes = null;
            this.detailsDialogVisible = true;
          }
        },
        error: (err) => {
          console.error('Error fetching Transactions:', err);
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Could not load transactions' });
        }
      });
    },
    error: (err) => {
      console.error('Error fetching ApprovalLogs:', err);
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Could not load transaction details' });
    }
  });
}



  

  // Helper to get VO name from voList based on vo_id
  getVoName(voId: number): string {
    const vo = this.voList.find(v => v.value === voId);
    return vo ? vo.label : '';
  }
}
