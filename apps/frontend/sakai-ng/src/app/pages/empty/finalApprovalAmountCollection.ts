// src/app/pages/empty/final-approval-amountCollection.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpParams } from '@angular/common/http';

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

type Option = { label: string; value: number };

@Component({
  selector: 'app-final-approval-amountCollection',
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
    CalendarModule,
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
          <div class="font-semibold text-xl mb-4">BOI Receipts Pending Final Approval</div>

          <!-- Filters -->
          <div class="flex flex-wrap justify-between items-center gap-4 mb-4">
            <p-button label="Clear" icon="pi pi-filter-slash" class="p-button-outlined mb-2" (click)="clear(dt)"></p-button>

            <p-calendar
              [(ngModel)]="dateRange"
              selectionMode="range"
              [showIcon]="true"
              class="w-72"
              dateFormat="dd-mm-yy"
              [placeholder]="'Last 7 Days'"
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
            [globalFilterFields]="['receipt_id', 'voName', 'payment_mode', 'amount', 'status']"
            responsiveLayout="scroll">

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
                    Checked By
                    <p-columnFilter field="checkedBy" display="menu" placeholder="Filter Checker"></p-columnFilter>
                  </div>
                </th>
                <th>
                  <div class="flex justify-between items-center">
                    Approvals Received
                    <p-columnFilter field="approvals" display="menu" type="numeric" placeholder="Filter Count"></p-columnFilter>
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
                <td>{{ r.checkedBy }}</td>
                <td>{{ r.approvals }}/2</td>
                <td>
                  <p-tag
                    [value]="r.status"
                    [severity]="r.status === 'Approved' ? 'success'
                               : r.status === 'RejectedByApprover' ? 'danger'
                               : 'warn'">
                  </p-tag>
                </td>
                <td class="flex flex-wrap gap-2">
                  <p-button *ngIf="r.status === 'ForwardedToApprover' || r.status === 'ApprovedOnce'"
                            icon="pi pi-check" class="p-button-sm"
                            (click)="openApprovalDialog(r, 'approve')"></p-button>
                  <p-button *ngIf="r.status === 'ForwardedToApprover' || r.status === 'ApprovedOnce'"
                            icon="pi pi-times" class="p-button-sm"
                            (click)="openApprovalDialog(r, 'reject')"></p-button>
                  <p-button icon="pi pi-eye" class="p-button-sm" (click)="viewReceipt(r)"></p-button>

                  <!-- ✅ Send to ISO button: available only when fully approved (2 approvals) -->
                  <p-button
                    *ngIf="r.status === 'Approved' && r.approvals >= 2"
                    label="Send to ISO"
                    icon="pi pi-external-link"
  styleClass="p-button-sm p-button-warning"
                    [loading]="sendingIds.has(r.receipt_id)"
                    (click)="sendToIso(r)">
                  </p-button>
                </td>
              </tr>
            </ng-template>

            <ng-template pTemplate="emptymessage">
              <tr><td colspan="9">No receipts found.</td></tr>
            </ng-template>
          </p-table>
        </div>
      </div>
    </div>

    <!-- Approval/Rejection Dialog -->
    <p-dialog header="BOI Receipt Final Approval"
              [(visible)]="approvalDialog"
              [breakpoints]="{ '960px': '75vw' }"
              [style]="{ width: '40vw' }"
              [modal]="true">
      <div class="flex flex-col gap-3">
        <div class="text-sm text-gray-600">
          <strong>Receipt:</strong> {{ selectedReceipt?.receipt_id }} |
          <strong>VO:</strong> {{ selectedReceipt?.voName }} |
          <strong>Mode:</strong> {{ selectedReceipt?.payment_mode }} |
          <strong>Amount:</strong> Rs {{ selectedReceipt?.amount }}
        </div>

        <div class="border-dashed border-2 border-gray-300 rounded-md p-4 text-center cursor-pointer"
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

        <label for="remarks"><strong>Remarks</strong> <span class="text-red-600">*</span></label>
        <textarea id="remarks" pInputTextarea [(ngModel)]="approvalRemarks" rows="4" class="w-full" placeholder="Write your remarks..."></textarea>
      </div>

      <ng-template #footer>
        <p-button label="Cancel" icon="pi pi-times" class="p-button-text" (click)="approvalDialog = false"></p-button>
        <p-button [label]="approvalAction === 'approve' ? 'Approve' : 'Reject'"
                  [icon]="approvalAction === 'approve' ? 'pi pi-check' : 'pi pi-times'"
                  class="p-button-primary"
                  (click)="processApproval()"></p-button>
      </ng-template>
    </p-dialog>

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
                  <ng-template #opposite let-event><strong>{{ event.status }}</strong></ng-template>
                  <ng-template #content let-event><small class="p-text-secondary">{{ event.date | date:'short' }}</small></ng-template>
                </p-timeline>
              </div>
            </p-tabpanel>
          </p-tabpanels>
        </p-tabs>
      </div>
    </p-dialog>
  `
})
export class FinalApprovalAmountCollectionComponent implements OnInit {
  // UI state
  approvalDialog = false;
  detailsDialogVisible = false;

  approvalAction: 'approve' | 'reject' = 'approve';
  approvalRemarks = '';
  selectedReceipt: any = null;

  receipts: any[] = [];
  originalReceipts: any[] = [];

  voList: Option[] = [];
  /** Fast lookup for VO details by vo_id (includes bank_account_number) */
  private voById = new Map<number, any>();

  // uploads
  isDragOver = false;
  selectedFile: File | null = null;
  uploadedFilePath = '';

  // filters
  dateRange: Date[] = [];
  activeTab = 0;

  // details
  makerLogs: any[] = [];
  checkerLogs: any[] = [];
  approverLogs: any[] = [];
  timelineEvents: any[] = [];

  /** Track in-flight ISO submissions by receipt_id */
  sendingIds = new Set<number>();

  private apiUrl = AppConfigService.config.apiUrl;
  private isoApiUrl = AppConfigService.config.isoApiUrl;
  /** Separate ISO API base (different project/port). Optionally put in environment.isoApiUrl */
  

  constructor(private http: HttpClient, private messageService: MessageService) {}

  // -------- helpers --------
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

  // -------- lifecycle --------
  ngOnInit(): void {
    this.setDefaultDateRange();
    this.loadVoDetailsAndReceipts();
  }

  // -------- filters --------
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
      const rDate = new Date(r.deposited_date);
      return rDate >= start && rDate <= end;
    });
  }
  onGlobalFilter(table: any, event: Event): void {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }
  clear(table: any): void {
    table.clear();
    this.setDefaultDateRange();
    this.filterByDate();
  }

  // -------- VO + Receipts (build caches) --------
  private async loadVoDetailsAndReceipts(): Promise<void> {
    const clfCode = await this.getClfCode();
    if (!Number.isFinite(clfCode as number)) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'CLF code is missing from session.' });
      return;
    }

    // a) CLF→VO mappings (code→code)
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

    // b) VO master (cache full record by ID; includes bank_account_number)
    const voResp = await this.http
      .get<any>(`${this.apiUrl}/VoDetails`, { params: new HttpParams().set('pageNumber', 1).set('pageSize', 20000) })
      .toPromise()
      .catch(err => { console.error('❌ VoDetails', err); return null; });

    const voData = this.toArray(voResp);

    // build voById cache and dropdown
    this.voById.clear();
    for (const v of voData) {
      const id = this.asNum(v?.vo_id);
      if (id != null) this.voById.set(id, v);
    }

    const allowedVoIds = new Set<number>(
      voData
        .filter(v => allowedVoCodes.has(this.asNum(v?.vo_code)!))
        .map(v => this.asNum(v?.vo_id))
        .filter((x): x is number => x != null)
    );

    this.voList = voData
      .filter(v => allowedVoIds.has(this.asNum(v?.vo_id)!))
      .map(v => ({ label: v?.vo_name, value: this.asNum(v?.vo_id)! }));

    // c) Receipts (eligible for final approval)
    this.http.get<any>(`${this.apiUrl}/BOIReceipts`).subscribe({
      next: async (rRes) => {
        const data = this.toArray(rRes);
        const candidates = data
          .filter(r =>
            ['ForwardedToApprover', 'ApprovedOnce', 'Approved'].includes(r?.status) &&
            allowedVoIds.has(this.asNum(r?.vo_id)!)
          )
          .sort((a, b) => (this.asNum(b?.receipt_id)! - this.asNum(a?.receipt_id)!));

        // fetch logs once to compute unique approvers per receipt
        const logsRes = await this.http.get<any>(`${this.apiUrl}/BOIReceiptApprovalLogs`).toPromise().catch(() => null);
        const allLogs = this.toArray(logsRes);

        this.originalReceipts = candidates.map(r => {
          const receiptLogs = allLogs.filter(l => this.asNum(l?.receipt_id) === this.asNum(r?.receipt_id) && l?.process === 'Approval');
          const uniqueApprovers = [...new Set(receiptLogs.map(l => (l?.approver_email || '').toLowerCase()))];
          const approvalsCount = r.status === 'Approved' ? 2 : uniqueApprovers.length;

          return {
            ...r,
            voName: this.getVoName(this.asNum(r?.vo_id)),
            checkedBy: 'Checker',
            approvals: approvalsCount
          };
        });

        this.filterByDate();
      },
      error: err => {
        console.error('❌ BOIReceipts', err);
        this.originalReceipts = [];
        this.receipts = [];
      }
    });
  }

  getVoName(voId: number | null | undefined): string {
    const id = this.asNum(voId);
    const vo = this.voList.find(v => v.value === id!);
    return vo ? vo.label : '';
  }

  // -------- ISO submission --------
  async sendToIso(r: any): Promise<void> {
    const receiptId = Number(r?.receipt_id);
    if (!receiptId) return;

    if (this.sendingIds.has(receiptId)) return;
    this.sendingIds.add(receiptId);

    try {
      // ensure Approved + 2 approvals
      if (!(r?.status === 'Approved' && Number(r?.approvals) >= 2)) {
        this.messageService.add({ severity: 'warn', summary: 'Not eligible', detail: 'Receipt must be fully approved (2/2).' });
        return;
      }

      const voId = this.asNum(r?.vo_id);
      const vo = voId != null ? this.voById.get(voId) : null;
      const accountNumber = vo?.bank_account_number || vo?.bankAccountNumber;

      if (!accountNumber) {
        this.messageService.add({ severity: 'error', summary: 'Missing Account', detail: `VO account number not found for VO ID ${voId}.` });
        return;
      }

      const amount = Number(r?.amount) || 0;

      // payload expected by ISO API (it will at least consume accountNumber; amount is included as requested)
      const payload = {
        accountNumber: String(accountNumber),
        amount: amount
      };

      await this.http.post(`${this.isoApiUrl}/api/transaction/financial`, payload).toPromise();

      this.messageService.add({
        severity: 'success',
        summary: 'Sent to ISO',
        detail: `Receipt ${receiptId} sent: A/C ${accountNumber}, Amount ₹${amount}`
      });

      // (Optional) you can mark the receipt as "SentToISO" on your own API for idempotency
      // await this.http.put(`${this.apiUrl}/BOIReceipts/${receiptId}`, { ...r, iso_sent: true }).toPromise();
    } catch (err: any) {
      console.error('❌ ISO submit failed:', err);
      const msg = err?.error || err?.message || 'Failed to send to ISO host.';
      this.messageService.add({ severity: 'error', summary: 'ISO Error', detail: String(msg) });
    } finally {
      this.sendingIds.delete(receiptId);
    }
  }

  // -------- Upload area --------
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
      next: res => { this.uploadedFilePath = res.path; this.selectedFile = file; },
      error: err => console.error('❌ Upload failed:', err)
    });
  }

  // -------- Actions / Dialogs --------
  openApprovalDialog(receipt: any, action: 'approve' | 'reject') {
    this.selectedReceipt = { ...receipt };
    this.approvalAction = action;
    this.approvalRemarks = '';
    this.uploadedFilePath = '';
    this.selectedFile = null;
    this.approvalDialog = true;
  }

  processApproval() {
    if (!this.approvalRemarks.trim()) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Remarks are required' });
      return;
    }

    const receiptId = this.selectedReceipt?.receipt_id;
    const currentUser = localStorage.getItem('userEmail');
    if (!receiptId || !currentUser) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Session expired' });
      return;
    }

    if (this.approvalAction === 'reject') {
      const updatedReceipt = { ...this.selectedReceipt, status: 'RejectedByApprover', remarks: this.approvalRemarks };
      this.http.put(`${this.apiUrl}/BOIReceipts/${receiptId}`, updatedReceipt).subscribe({
        next: () => {
          const log = {
            receipt_id: receiptId,
            approver_email: currentUser,
            remarks: this.approvalRemarks,
            process: 'Approval',
            file_path: this.uploadedFilePath || '',
            status: 'RejectedByApprover'
          };
          this.http.post(`${this.apiUrl}/BOIReceiptApprovalLogs`, log).subscribe();
          this.messageService.add({ severity: 'warn', summary: 'Rejected', detail: `Receipt ${receiptId} rejected` });
          this.approvalDialog = false;
          this.loadVoDetailsAndReceipts();
        },
        error: err => {
          console.error('❌ Update reject', err);
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to reject receipt' });
        }
      });
      return;
    }

    // approve path
    const newLog = {
      receipt_id: receiptId,
      approver_email: currentUser,
      remarks: this.approvalRemarks,
      process: 'Approval',
      file_path: this.uploadedFilePath || '',
      status: 'ForwardedToApprover'
    };

    // Check duplicates then post log
    this.http.get<any>(`${this.apiUrl}/BOIReceiptApprovalLogs/byreceipt/${receiptId}`).subscribe({
      next: (allRes) => {
        const priorLogs = this.toArray(allRes).filter(l => l.process === 'Approval');
        const alreadyApprovedByUser = priorLogs.some(l => (l.approver_email || '').toLowerCase() === currentUser.toLowerCase());
        if (alreadyApprovedByUser) {
          this.messageService.add({ severity: 'warn', summary: 'Duplicate', detail: 'You already approved this receipt.' });
          return;
        }

        this.http.post(`${this.apiUrl}/BOIReceiptApprovalLogs`, newLog).subscribe({
          next: () => {
            // re-fetch logs to compute count
            this.http.get<any>(`${this.apiUrl}/BOIReceiptApprovalLogs/byreceipt/${receiptId}`).subscribe({
              next: (updatedRes) => {
                const logs = this.toArray(updatedRes).filter(l => l.process === 'Approval');
                const uniqueApprovers = [...new Set(logs.map(l => (l.approver_email || '').toLowerCase()))];
                const newStatus = uniqueApprovers.length >= 2 ? 'Approved' : 'ApprovedOnce';

                const updatedReceipt = { ...this.selectedReceipt, status: newStatus, remarks: this.approvalRemarks };
                this.http.put(`${this.apiUrl}/BOIReceipts/${receiptId}`, updatedReceipt).subscribe({
                  next: () => {
                    this.messageService.add({
                      severity: 'success',
                      summary: 'Updated',
                      detail: `Receipt ${receiptId} marked ${newStatus}`
                    });
                    this.approvalDialog = false;
                    this.loadVoDetailsAndReceipts();
                  },
                  error: err => {
                    console.error('❌ Update status', err);
                    this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update receipt status' });
                  }
                });
              },
              error: err => console.error('❌ Re-fetch logs', err)
            });
          },
          error: err => {
            console.error('❌ Save approval log', err);
            this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to save approval log' });
          }
        });
      },
      error: err => console.error('❌ Fetch logs', err)
    });
  }

  // -------- Details / Logs --------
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
