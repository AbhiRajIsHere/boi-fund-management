import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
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
  selector: 'app-checker-amountCollection',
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
    CalendarModule,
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

    <div class="grid grid-cols-12 gap-8">
      <div class="col-span-12">
        <div class="card p-4">
          <div class="font-semibold text-xl mb-4">Pending Amount Collections for Approval</div>

          <div class="flex flex-wrap justify-between items-center gap-4 mb-4">
            <p-button label="Clear" icon="pi pi-filter-slash" class="p-button-outlined mb-2" (click)="clear(dt)"></p-button>

            <p-calendar
              [(ngModel)]="dateRange"
              selectionMode="range"
              [showIcon]="true"
              class="mx-4 min-w-[300px]"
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
            [rows]="10"
            [showGridlines]="true"
            [globalFilterFields]="['receipt_id', 'voName', 'amount', 'payment_mode', 'status']"
            responsiveLayout="scroll"
          >
            <ng-template pTemplate="header">
              <tr>
                <th>
                  <div class="flex justify-between items-center">
                    Receipt ID
                    <p-columnFilter field="receipt_id" display="menu" type="numeric" placeholder="Filter ID"></p-columnFilter>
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
                    Amount
                    <p-columnFilter field="amount" display="menu" type="numeric" placeholder="Filter Amount"></p-columnFilter>
                  </div>
                </th>
                <th>
                  <div class="flex justify-between items-center">
                    Mode
                    <p-columnFilter field="payment_mode" display="menu" placeholder="Filter Mode"></p-columnFilter>
                  </div>
                </th>
                <th>
                  <div class="flex justify-between items-center">
                    Deposited Date
                    <p-columnFilter field="deposited_date" display="menu" type="date" placeholder="Filter Date"></p-columnFilter>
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

            <ng-template pTemplate="body" let-r>
              <tr>
                <td>{{ r.receipt_id }}</td>
                <td>{{ r.voName }}</td>
                <td>Rs {{ r.amount }}</td>
                <td>{{ r.payment_mode }}</td>
                <td>{{ r.deposited_date | date }}</td>
                <td>
                  <p-tag [value]="r.status"
                         [severity]="r.status === 'Pending' ? 'warn' : r.status === 'Approved' ? 'success' : r.status === 'RejectedByChecker' ? 'danger' : 'info'"></p-tag>
                </td>
                <td class="flex gap-2">
                  <p-button *ngIf="r.status === 'Pending'" icon="pi pi-check" class="p-button-sm" (click)="openApprovalDialog(r, 'approve')"></p-button>
                  <p-button *ngIf="r.status === 'Pending' || r.status === 'RejectedByChecker'" icon="pi pi-times" class="p-button-sm" (click)="openApprovalDialog(r, 'reject')"></p-button>
                  <p-button icon="pi pi-eye" class="p-button-sm" (click)="viewReceipt(r)"></p-button>
                </td>
              </tr>
            </ng-template>

            <ng-template pTemplate="emptymessage">
              <tr><td colspan="7">No receipts found.</td></tr>
            </ng-template>
          </p-table>
        </div>
      </div>
    </div>

    <!-- ✅ Approval / Rejection Dialog -->
    <p-dialog
      header="Checker Action"
      [(visible)]="approvalDialog"
      [modal]="true"
      [style]="{ width: '40vw' }"
      [breakpoints]="{ '960px': '90vw' }"
      (onShow)="onApprovalDialogShow()"
    >
      <div class="flex flex-col gap-3">
        <div class="text-sm text-gray-600">
          <strong>Receipt:</strong> {{ selectedReceipt?.receipt_id }} |
          <strong>VO:</strong> {{ selectedReceipt?.voName }} |
          <strong>Amount:</strong> {{ selectedReceipt?.amount }}
        </div>

        <div class="p-2 border rounded-md"
             (dragover)="onDragOver($event)"
             (dragleave)="onDragLeave($event)"
             (drop)="onFileDrop($event)"
             [ngClass]="{ 'bg-blue-50': isDragOver }">
          <div class="text-sm mb-2">Attach supporting file (optional):</div>
          <input type="file" (change)="onFileSelected($event)" />
          <div *ngIf="uploadedFilePath" class="mt-2 text-green-700 text-sm">
            Uploaded: {{ uploadedFilePath }}
          </div>
        </div>

        <label for="remarks"><strong>Remarks</strong> <span class="text-red-600">*</span></label>
        <textarea
          id="remarks"
          pInputTextarea
          [(ngModel)]="approvalRemarks"
          rows="4"
          class="w-full"
          placeholder="Write your remarks..."
        ></textarea>
      </div>

      <ng-template #footer>
        <p-button
          label="Cancel"
          icon="pi pi-times"
          class="p-button-text"
          (click)="approvalDialog = false"
        ></p-button>

        <p-button
          [label]="approvalAction === 'approve' ? 'Forward to Approver' : 'Reject'"
          [icon]="approvalAction === 'approve' ? 'pi pi-check' : 'pi pi-times'"
          class="p-button-primary"
          (click)="processApproval()"
        ></p-button>
      </ng-template>
    </p-dialog>

    <!-- ✅ View Details / Logs Dialog -->
    <p-dialog
      header="Receipt Details"
      [(visible)]="detailsDialogVisible"
      [modal]="true"
      [style]="{ width: '60vw' }"
      [breakpoints]="{ '960px': '90vw' }"
    >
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
                  <p><strong>Amount:</strong> Rs {{ entry.amount }}</p>
                  <p><strong>Mode:</strong> {{ entry.component }}</p>
                  <p><strong>Remarks:</strong> {{ entry.remarks }}</p>
                  <p><strong>Status:</strong> {{ entry.status }}</p>
                </p-panel>
              </ng-container>
            </p-tabpanel>

            <p-tabpanel value="1">
              <ng-container *ngFor="let entry of checkerLogs">
                <p-panel [header]="'Checker: ' + entry.approver_email" [toggleable]="true" class="mb-3">
                  <p><strong>Receipt ID:</strong> {{ entry.receipt_id }}</p>
                  <p><strong>Amount:</strong> Rs {{ entry.amount }}</p>
                  <p><strong>Mode:</strong> {{ entry.component }}</p>
                  <p><strong>Remarks:</strong> {{ entry.remarks }}</p>
                  <p><strong>Action:</strong> {{ entry.status }}</p>
                </p-panel>
              </ng-container>
            </p-tabpanel>

            <p-tabpanel value="2">
              <ng-container *ngFor="let entry of approverLogs">
                <p-panel [header]="'Approver: ' + entry.approver_email" [toggleable]="true" class="mb-3">
                  <p><strong>Receipt ID:</strong> {{ entry.receipt_id }}</p>
                  <p><strong>Amount:</strong> Rs {{ entry.amount }}</p>
                  <p><strong>Mode:</strong> {{ entry.component }}</p>
                  <p><strong>Remarks:</strong> {{ entry.remarks }}</p>
                  <p><strong>Action:</strong> {{ entry.status }}</p>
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
export class CheckerAmountCollectionComponent implements OnInit {
  // UI state
  approvalDialog = false;
  detailsDialogVisible = false;

  selectedReceipt: any = null;
  approvalRemarks = '';
  approvalAction: 'approve' | 'reject' = 'approve';

  receipts: any[] = [];
  originalReceipts: any[] = [];
  voList: { label: string; value: number }[] = [];

  uploadedFilePath = '';
  isDragOver = false;

  dateRange: Date[] = [];
  activeTab = 0;

  makerLogs: any[] = [];
  checkerLogs: any[] = [];
  approverLogs: any[] = [];
  timelineEvents: any[] = [];

  private apiUrl = AppConfigService.config.apiUrl;

  constructor(private http: HttpClient, private messageService: MessageService) {}

  // ---------- helpers to normalize responses ----------
  private toArray(v: any): any[] {
    if (Array.isArray(v)) return v;
    if (Array.isArray(v?.items)) return v.items;
    if (Array.isArray(v?.items?.$values)) return v.items.$values;
    if (Array.isArray(v?.data)) return v.data;
    if (Array.isArray(v?.data?.$values)) return v.data.$values;
    if (Array.isArray(v?.$values)) return v.$values;
    if (v && typeof v === 'object') return [v];
    return [];
  }
  private asNum(v: any): number | null {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  private notDeleted(flag: any): boolean {
    return flag === false || flag === 0 || flag === '0' || flag == null;
  }

  // ---------- CLF code helpers (same approach as Maker) ----------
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

  // ---------- lifecycle ----------
  ngOnInit(): void {
    this.setDefaultDateRange();
    this.loadVoDetailsAndReceipts();
  }

  // ---------- filters / date ----------
  setDefaultDateRange(): void {
    const today = new Date();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(today.getDate() - 6);
    this.dateRange = [sevenDaysAgo, today];
  }

  filterByDate(): void {
    if (!this.dateRange || this.dateRange.length !== 2) {
      this.receipts = [...this.originalReceipts];
      return;
    }
    const [start, end] = this.dateRange;
    this.receipts = this.originalReceipts.filter((r: any) => {
      const date = new Date(r.deposited_date);
      return date >= start && date <= end;
    });
  }

  onGlobalFilter(table: any, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  clear(table: any) {
    table.clear();
    this.setDefaultDateRange();
    this.filterByDate();
  }

  // ---------- VO + Receipts (CLF code → VO code → VO id) ----------
  private async loadVoDetailsAndReceipts(): Promise<void> {
    const clfCode = await this.getClfCode();
    if (!Number.isFinite(clfCode as number)) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'CLF code is missing from session.' });
      return;
    }

    // a) Get CLF→VO mappings (code→code)
    const mapResp = await this.http
      .get<any>(`${this.apiUrl}/ClfVoMappings`, { params: new HttpParams().set('pageNumber', 1).set('pageSize', 200) })
      .toPromise()
      .catch(err => { console.error('❌ ClfVoMappings', err); return null; });

    const mappings = this.toArray(mapResp);
    const allowedVoCodes = new Set<number>(
      mappings
        .filter(m => this.asNum(m?.clf_code) === (clfCode as number) && this.notDeleted(m?.is_deleted))
        .map(m => this.asNum(m?.vo_code))
        .filter((x): x is number => x != null)
    );

    // b) VO master (has vo_code + vo_id)
    const voResp = await this.http
      .get<any>(`${this.apiUrl}/VoDetails`, { params: new HttpParams().set('pageNumber', 1).set('pageSize', 2000) })
      .toPromise()
      .catch(err => { console.error('❌ VoDetails', err); return null; });

    const voData = this.toArray(voResp);
    const allowedVoIds = new Set<number>(
      voData
        .filter(v => allowedVoCodes.has(this.asNum(v?.vo_code)!))
        .map(v => this.asNum(v?.vo_id))
        .filter((x): x is number => x != null)
    );

    // Build VO dropdown cache for name lookups
    this.voList = voData
      .filter(v => allowedVoIds.has(this.asNum(v?.vo_id)!))
      .map(v => ({ label: v?.vo_name, value: this.asNum(v?.vo_id)! }));

    // c) Receipts filtered by allowed VOs + statuses
    this.http.get<any>(`${this.apiUrl}/BOIReceipts`).subscribe({
      next: (rRes) => {
        const data = this.toArray(rRes);
        this.originalReceipts = data
          .filter(r =>
            ['Pending', 'RejectedByChecker', 'ForwardedToApprover', 'ApprovedOnce', 'Approved'].includes(r?.status) &&
            allowedVoIds.has(this.asNum(r?.vo_id)!)
          )
          .map(r => ({
            ...r,
            voName: this.getVoName(this.asNum(r?.vo_id))
          }))
          // newest first
          .sort((a, b) => (this.asNum(b?.receipt_id)! - this.asNum(a?.receipt_id)!));

        this.filterByDate();
      },
      error: err => console.error('Error loading BOIReceipts:', err)
    });
  }

  getVoName(voId: number | null | undefined): string {
    const id = this.asNum(voId);
    const vo = this.voList.find(v => v.value === id);
    return vo ? vo.label : '';
  }

  // ---------- Actions / Dialogs ----------
  openApprovalDialog(receipt: any, action: 'approve' | 'reject'): void {
    this.selectedReceipt = { ...receipt };
    this.approvalAction = action;
    this.approvalRemarks = '';
    this.uploadedFilePath = '';
    this.approvalDialog = true;
  }

  onApprovalDialogShow(): void {
    // debug hook; helps confirm dialog actually opens
    // console.log('approvalDialog opened', this.selectedReceipt, this.approvalAction);
  }

  processApproval(): void {
    if (!this.approvalRemarks.trim()) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Remarks are required!' });
      return;
    }
    const updatedStatus = this.approvalAction === 'approve' ? 'ForwardedToApprover' : 'RejectedByChecker';
    const updatedReceipt = {
      ...this.selectedReceipt,
      status: updatedStatus,
      remarks: this.approvalRemarks
    };

    const currentUser = localStorage.getItem('userEmail');
    if (!currentUser) {
      this.messageService.add({ severity: 'error', summary: 'Session Error', detail: 'User session expired.' });
      return;
    }

    this.http.put(`${this.apiUrl}/BOIReceipts/${updatedReceipt.receipt_id}`, updatedReceipt).subscribe({
      next: () => {
        this.messageService.add({
          severity: this.approvalAction === 'approve' ? 'success' : 'warn',
          summary: `Receipt ${this.approvalAction === 'approve' ? 'Forwarded' : 'Rejected'}`,
          detail: `Receipt ${updatedReceipt.receipt_id} ${updatedStatus}`
        });

        const approvalLog = {
          receipt_id: updatedReceipt.receipt_id,
          approver_email: currentUser,
          remarks: this.approvalRemarks,
          process: 'Checker',
          file_path: this.uploadedFilePath || '',
          status: updatedStatus
        };

        this.http.post(`${this.apiUrl}/BOIReceiptApprovalLogs`, approvalLog).subscribe({
          next: () => {},
          error: (err) => console.error('❌ Failed to log approval:', err)
        });

        this.approvalDialog = false;
        this.loadVoDetailsAndReceipts();
      },
      error: err => {
        console.error('Error updating BOI receipt:', err);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update receipt' });
      }
    });
  }

  // ---------- Upload area ----------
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
    if (file) this.uploadFile(file);
  }
  onFileSelected(event: any) {
    const file = event.target.files?.[0];
    if (file) this.uploadFile(file);
  }
  uploadFile(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    this.http.post<any>(`${this.apiUrl}/FileUpload`, formData).subscribe({
      next: res => { this.uploadedFilePath = res.path; },
      error: err => console.error('❌ Upload failed:', err)
    });
  }

  // ---------- Details / Logs ----------
  viewReceipt(receipt: any) {
    const receiptId = receipt.receipt_id;

    this.http.get<any>(`${this.apiUrl}/BOIReceiptApprovalLogs/byreceipt/${receiptId}`).subscribe({
      next: (logsRes) => {
        const logs = this.toArray(logsRes);
        const enrichedLogs = logs.map(log => ({
          ...log,
          amount: receipt.amount,
          component: receipt.payment_mode
        }));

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

        this.makerLogs    = transformedLogs.filter(l => l.process === 'Maker');
        this.checkerLogs  = transformedLogs.filter(l => l.process === 'Checker');
        this.approverLogs = transformedLogs.filter(l => l.process === 'Approval');

        let timelineForwardedCounter = 0;
        this.timelineEvents = enrichedLogs.map(log => {
          let status = log.status;
          if (status === 'ForwardedToApprover') {
            timelineForwardedCounter++;
            if (timelineForwardedCounter === 2) status = 'ApprovedOnce';
          } else if (status === 'ApprovedOnce') {
            status = 'Approved';
          }
          return { status, date: log.created_at };
        });

        this.detailsDialogVisible = true;
      },
      error: (err) => {
        console.error('Error fetching BOI Receipt logs:', err);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Could not load receipt details' });
      }
    });
  }
}
