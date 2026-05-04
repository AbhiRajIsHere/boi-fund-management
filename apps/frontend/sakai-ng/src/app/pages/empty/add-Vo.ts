// src/app/pages/empty/add-Vo.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpParams } from '@angular/common/http';

import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputMaskModule } from 'primeng/inputmask';
import { PasswordModule } from 'primeng/password';
import { DropdownModule } from 'primeng/dropdown';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { FluidModule } from 'primeng/fluid';
import { DatePickerModule } from 'primeng/datepicker';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';

import { lastValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AppConfigService } from '../../core/services/app-config.service';

type Option = { label: string; value: number };

@Component({
  selector: 'app-add-vo',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    InputTextModule,
    InputMaskModule,
    PasswordModule,
    DropdownModule,
    DialogModule,
    ToastModule,
    FluidModule,
    DatePickerModule,
    TableModule,
    TagModule,
    IconFieldModule,
    InputIconModule
  ],
  providers: [MessageService],
  template: `
    <div class="col-span-12 flex justify-start mb-4">
      <p-button label="New VO" icon="pi pi-plus" class="p-button-success" (click)="voDialogVisible = true"></p-button>
    </div>

    <div class="col-span-12">
      <div class="card p-4">
        <div class="font-semibold text-xl mb-4">VO Details</div>

        <div class="flex justify-between items-center mb-3">
          <button pButton label="Clear" class="p-button-outlined ml-2" icon="pi pi-filter-slash"
                  (click)="clearFilters(voTable, voFilterInput)"></button>
          <p-iconfield iconPosition="left" class="ml-auto">
            <p-inputicon><i class="pi pi-search"></i></p-inputicon>
            <input #voFilterInput pInputText type="text"
                   (input)="onGlobalFilter(voTable, $event)"
                   placeholder="Search VO Details..." />
          </p-iconfield>
        </div>

        <p-table
          #voTable
          [value]="voList"
          [paginator]="true"
          [rows]="10"
          [showGridlines]="true"
          [globalFilterFields]="[
            'vo_name','address_line1','address_line2','pincode',
            'contact_person_name','contact_number','email',
            'bank_name','bank_account_number','ifsc_code',
            'account_category','account_type',
            'activation_status','clf_name'
          ]"
          responsiveLayout="scroll">

          <ng-template pTemplate="header">
            <tr>
              <th>
                <div class="flex justify-between items-center">
                  VO Name
                  <p-columnFilter type="text" field="vo_name" display="menu" placeholder="Search"></p-columnFilter>
                </div>
              </th>
              <th>
                <div class="flex justify-between items-center">
                  Address
                  <p-columnFilter type="text" field="address_line1" display="menu" placeholder="Search"></p-columnFilter>
                </div>
              </th>
              <th><div class="flex justify-between items-center">POC
                <p-columnFilter type="text" field="contact_person_name" display="menu" placeholder="Search"></p-columnFilter>
              </div></th>
              <th><div class="flex justify-between items-center">Contact
                <p-columnFilter type="text" field="contact_number" display="menu" placeholder="Search"></p-columnFilter>
              </div></th>
              <th><div class="flex justify-between items-center">Email
                <p-columnFilter type="text" field="email" display="menu" placeholder="Search"></p-columnFilter>
              </div></th>
              <th><div class="flex justify-between items-center">Bank
                <p-columnFilter type="text" field="bank_name" display="menu" placeholder="Search"></p-columnFilter>
              </div></th>
              <th><div class="flex justify-between items-center">Account #
                <p-columnFilter type="text" field="bank_account_number" display="menu" placeholder="Search"></p-columnFilter>
              </div></th>
              <th><div class="flex justify-between items-center">IFSC
                <p-columnFilter type="text" field="ifsc_code" display="menu" placeholder="Search"></p-columnFilter>
              </div></th>
              <th><div class="flex justify-between items-center">Account Category
                <p-columnFilter type="text" field="account_category" display="menu" placeholder="Search"></p-columnFilter>
              </div></th>
              <th><div class="flex justify-between items-center">Account Type
                <p-columnFilter type="text" field="account_type" display="menu" placeholder="Search"></p-columnFilter>
              </div></th>
              <th><div class="flex justify-between items-center">Status
                <p-columnFilter type="text" field="activation_status" display="menu" placeholder="Search"></p-columnFilter>
              </div></th>
              <th><div class="flex justify-between items-center">Under CLF
                <p-columnFilter type="text" field="clf_name" display="menu" placeholder="Search"></p-columnFilter>
              </div></th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-vo>
            <tr>
              <td>{{ vo.vo_name }}</td>
              <td>
                <div class="text-sm leading-tight">
                  <div *ngIf="vo.address_line1">{{ vo.address_line1 }}</div>
                  <div *ngIf="vo.address_line2">{{ vo.address_line2 }}</div>
                  <div class="opacity-80">
                    <span *ngIf="getCityName(vo.city_id)">{{ getCityName(vo.city_id) }}</span>
                    <span *ngIf="getCityName(vo.city_id) && getStateName(vo.state_id)">, </span>
                    <span *ngIf="getStateName(vo.state_id)">{{ getStateName(vo.state_id) }}</span>
                    <span *ngIf="vo.pincode"> - {{ vo.pincode }}</span>
                  </div>
                </div>
              </td>
              <td>{{ vo.contact_person_name }}</td>
              <td>{{ vo.contact_number }}</td>
              <td>{{ vo.email }}</td>
              <td>{{ vo.bank_name }}</td>
              <td>{{ vo.bank_account_number }}</td>
              <td>{{ vo.ifsc_code }}</td>
              <td>{{ vo.account_category }}</td>
              <td>{{ vo.account_type }}</td>
              <td>
                <p-tag [value]="vo.activation_status"
                       [severity]="vo.activation_status === 'Active' ? 'success' : 'warn'">
                </p-tag>
              </td>
              <td>{{ getClfName(vo.clf_id) }}</td>
            </tr>
          </ng-template>

          <ng-template pTemplate="emptymessage">
            <tr><td colspan="10">No VO records found.</td></tr>
          </ng-template>
        </p-table>
      </div>
    </div>

    <!-- VO Form Dialog -->
    <p-dialog header="Add New VO"
              [(visible)]="voDialogVisible"
              [modal]="true"
              [style]="{ width: '50vw' }"
              [breakpoints]="{ '960px': '90vw' }">
      <p-fluid>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="flex flex-col gap-2">
            <label for="voName">Name of VO</label>
            <input pInputText id="voName" [(ngModel)]="vo.name" class="w-full" placeholder="Enter VO Name" required />
          </div>
          <div class="flex flex-col gap-2">
            <label for="underClf">Under CLF</label>
            <p-dropdown
              id="underClf"
              [options]="clfOptions"
              [(ngModel)]="vo.underClf"
              class="w-full"
              placeholder="Select CLF"
              required
              [filter]="true"
              filterBy="label"
              [showClear]="true"
              [virtualScroll]="true"
              [virtualScrollItemSize]="36"
              [appendTo]="'body'">
            </p-dropdown>
          </div>
        </div>

        <!-- Address -->
        <div class="flex flex-col gap-4 mt-2">
          <div class="flex flex-col gap-2">
            <label for="address_line1">Address Line 1</label>
            <input pInputText id="address_line1" [(ngModel)]="vo.address_line1" />
          </div>
          <div class="flex flex-col gap-2">
            <label for="address_line2">Address Line 2</label>
            <input pInputText id="address_line2" [(ngModel)]="vo.address_line2" />
          </div>
          <div class="flex flex-col gap-2">
            <label for="state_id">State <span class="text-red-500">*</span></label>
            <p-dropdown
              id="state_id"
              [options]="states"
              [(ngModel)]="vo.state_id"
              placeholder="Select a State"
              (onChange)="onStateChange($event)"
              [filter]="true" filterBy="label"
              [showClear]="true"></p-dropdown>
          </div>
          <div class="flex flex-col gap-2">
            <label for="city_id">City <span class="text-red-500">*</span></label>
            <p-dropdown
              id="city_id"
              [options]="cities"
              [(ngModel)]="vo.city_id"
              placeholder="Select a City"
              [disabled]="!vo.state_id"
              [filter]="true" filterBy="label"
              [showClear]="true"></p-dropdown>
          </div>
          <div class="flex flex-col gap-2">
            <label for="pincode">Pincode <span class="text-red-500">*</span></label>
            <input pInputText id="pincode" [(ngModel)]="vo.pincode" maxlength="6" pattern="[0-9]*" />
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <div class="flex flex-col gap-2">
            <label for="pocName">POC: Person Name</label>
            <input pInputText id="pocName" [(ngModel)]="vo.pocName" class="w-full" placeholder="Enter Person Name" required />
          </div>
          <div class="flex flex-col gap-2">
            <label for="contactNo">Contact No</label>
            <p-inputMask id="contactNo" mask="9999999999" [(ngModel)]="vo.contactNo" class="w-full" placeholder="Enter Contact Number" required></p-inputMask>
          </div>
          <div class="flex flex-col gap-2">
            <label for="email">Email</label>
            <input pInputText id="email" [(ngModel)]="vo.email" class="w-full" placeholder="Enter Email" required />
          </div>
          <div class="flex flex-col gap-2">
            <label for="activationStatus">Activation Status</label>
            <p-dropdown id="activationStatus" [options]="activationStatusOptions" [(ngModel)]="vo.activationStatus" class="w-full" placeholder="Select Status" required></p-dropdown>
          </div>
          <div class="flex flex-col gap-2">
            <label for="bankName">Bank Name</label>
            <input pInputText id="bankName" [(ngModel)]="vo.bankName" class="w-full" placeholder="Enter Bank Name" required />
          </div>
          <div class="flex flex-col gap-2">
            <label for="bankAccountNumber">Bank Account Number</label>
            <input pInputText id="bankAccountNumber" [(ngModel)]="vo.bankAccountNumber" class="w-full" placeholder="Enter Account Number" required />
          </div>
          <div class="flex flex-col gap-2">
            <label for="ifscCode">IFSC Code</label>
            <input pInputText id="ifscCode" [(ngModel)]="vo.ifscCode" class="w-full" placeholder="Enter IFSC Code" required />
          </div>
          <div class="flex flex-col gap-2">
            <label for="accountCategory">Account Category</label>
            <p-dropdown id="accountCategory" [options]="accountCategoryOptions" optionLabel="name" optionValue="id" [(ngModel)]="vo.accountCategory" class="w-full" placeholder="Select Account Category"></p-dropdown>
          </div>
          <div class="flex flex-col gap-2">
            <label for="voAccountType">Account Type</label>
            <p-dropdown id="voAccountType" [options]="accountTypeOptions" [(ngModel)]="vo.accountType" class="w-full" placeholder="Select Account Type"></p-dropdown>
          </div>
        </div>

        <div class="flex justify-end mt-4">
          <p-button label="Save" icon="pi pi-check" class="p-button-primary" (click)="saveVo()"></p-button>
          <p-button label="Cancel" icon="pi pi-times" class="p-button-text ml-2" (click)="voDialogVisible = false"></p-button>
        </div>
      </p-fluid>
    </p-dialog>

    <p-toast></p-toast>
  `
})
export class AddVoComponent implements OnInit {
  voDialogVisible = false;

  vo: any = {
    name: '',
    address_line1: '',
    address_line2: '',
    state_id: null,
    city_id: null,
    pincode: '',
    pocName: '',
    contactNo: '',
    email: '',
    bankName: '',
    bankAccountNumber: '',
    ifscCode: '',
    activationStatus: null,
    underClf: null,
    vo_code: '',
    account_category: null,
    account_type: null,
    branch_name: ''
  };

  activationStatusOptions = [
    { label: 'Active', value: 'Active' },
    { label: 'Inactive', value: 'Inactive' }
  ];

  accountCategoryOptions: any[] = [];

  accountTypeOptions = [
    { label: 'Savings', value: 'Savings' },
    { label: 'Current', value: 'Current' }
  ];

  clfOptions: Option[] = [];
  voList: any[] = [];

  // State/City
  states: Option[] = [];
  cities: Option[] = [];
  private allStates: any[] = [];
  private allCitiesByState: Record<number, any[]> = {};

  private apiUrl = AppConfigService.config.apiUrl;

  constructor(private http: HttpClient, private messageService: MessageService) {}

  async ngOnInit(): Promise<void> {
    await this.loadAccountCategories();
    await this.loadClfOptions();
    await this.loadStates();
    await this.loadVoList(); // fetch all pages
  }

  /** ---------- helpers ---------- */
  private extractItems(v: any): any[] {
    if (!v) return [];
    if (Array.isArray(v)) return v;
    if (Array.isArray(v.items)) return v.items;
    if (Array.isArray(v.data)) return v.data;
    if (v.items?.$values && Array.isArray(v.items.$values)) return v.items.$values;
    if (v.$values && Array.isArray(v.$values)) return v.$values;
    const Items = (v as any).Items;
    if (Array.isArray(Items)) return Items;
    if (Items?.$values && Array.isArray(Items.$values)) return Items.$values;
    const firstArray = Object.values(v).find(Array.isArray);
    return Array.isArray(firstArray) ? (firstArray as any[]) : [];
  }
  private asNum(v: any): number | null {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }

  /** ---------- paging fetcher for ALL VoDetails ---------- */
  private async fetchVoDetailsPage(pageNumber: number, pageSize: number) {
    const params = new HttpParams()
      .set('pageNumber', pageNumber)
      .set('pageSize', pageSize);
    const res = await lastValueFrom(this.http.get<any>(`${this.apiUrl}/VoDetails`, { params }));
    const items = this.extractItems(res);
    const total = Number(res.totalCount ?? res.total ?? items.length);
    return { items, total };
  }

  // replace your loadVoListAll() with this version
loadVoList(): void {
  // ask server to send everything (fastest to verify end-to-end);
  // later you can switch to server-side paging for speed.
  const params: any = { all: true }; // or { pageNumber: 1, pageSize: 20000 }

  // super-tolerant extractor for many .NET shapes
  const extractItems = (v: any): any[] => {
    if (!v) return [];
    if (Array.isArray(v)) return v;

    if (Array.isArray(v.items)) return v.items;
    if (Array.isArray(v.data))  return v.data;

    if (v.items?.$values && Array.isArray(v.items.$values)) return v.items.$values;
    if (v.$values && Array.isArray(v.$values)) return v.$values;

    const Items = (v as any).Items;
    if (Array.isArray(Items)) return Items;
    if (Items?.$values && Array.isArray(Items.$values)) return Items.$values;

    const firstArray = Object.values(v).find(Array.isArray);
    return Array.isArray(firstArray) ? (firstArray as any[]) : [];
  };

  this.http.get<any>(`${this.apiUrl}/VoDetails`, { params })
    .subscribe({
      next: (res) => {
        const items = extractItems(res);
        console.log('[VoDetails] raw:', res);
        console.log('[VoDetails] parsed length:', items.length, 'first:', items[0]);

        // Map directly to your table’s fields (no filtering!)
        this.voList = items.map((v: any) => ({
          vo_name: v.vo_name,
          address_line1: v.address_line1,
          address_line2: v.address_line2,
          state_id: v.state_id,
          city_id: v.city_id,
          pincode: v.pincode,
          contact_person_name: v.contact_person_name,
          contact_number: v.contact_number,
          email: v.email,
          bank_name: v.bank_name,
          bank_account_number: v.bank_account_number,
          ifsc_code: v.ifsc_code,
          account_category: v.account_category,
          account_type: v.account_type,
          activation_status: v.activation_status,
          clf_id: v.clf_id
        }));
      },
      error: (err) => {
        console.error('❌ /VoDetails failed:', err);
        this.voList = [];
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load VO records.' });
      }
    });
}


  /** ---------- states & cities ---------- */
  private async loadStates(): Promise<void> {
    try {
      const res = await lastValueFrom(this.http.get<any>(`${this.apiUrl}/States`));
      const arr = this.extractItems(res);
      this.allStates = arr;
      this.states = arr
        .map(s => ({
          label: s?.state_name ?? s?.name ?? `State ${s?.state_id ?? ''}`,
          value: this.asNum(s?.state_id ?? s?.id)
        }))
        .filter(x => x.value != null) as Option[];
    } catch (err) {
      console.error('Error loading states:', err);
      this.states = [];
    }
  }

  onStateChange(ev: any): void {
    const stateId = ev?.value ?? this.vo.state_id;
    if (!stateId) {
      this.cities = [];
      this.vo.city_id = null;
      return;
    }

    if (this.allCitiesByState[stateId]) {
      const arr = this.allCitiesByState[stateId];
      this.cities = arr
        .map(c => ({
          label: c?.city_name ?? c?.name ?? `City ${c?.city_id ?? ''}`,
          value: this.asNum(c?.city_id ?? c?.id)
        }))
        .filter(x => x.value != null) as Option[];
      return;
    }

    this.http.get<any>(`${this.apiUrl}/Cities/byState/${stateId}`).subscribe({
      next: (res) => {
        const arr = this.extractItems(res);
        this.allCitiesByState[stateId] = arr;
        this.cities = arr
          .map(c => ({
            label: c?.city_name ?? c?.name ?? `City ${c?.city_id ?? ''}`,
            value: this.asNum(c?.city_id ?? c?.id)
          }))
          .filter(x => x.value != null) as Option[];
      },
      error: (err) => console.error('Error loading cities:', err)
    });
  }

  /** ---------- Account Categories ---------- */
  private async loadAccountCategories(): Promise<void> {
    try {
      const res = await lastValueFrom(this.http.get<any>(`${this.apiUrl}/AccountCategories`));
      const arr = this.extractItems(res);
      this.accountCategoryOptions = arr;
    } catch (error) {
      console.error('Error loading account categories:', error);
      this.accountCategoryOptions = [];
    }
  }

  /** ---------- CLF options (searchable dropdown) ---------- */
  private async loadClfOptions(): Promise<void> {
    try {
      const res = await lastValueFrom(this.http.get<any>(`${this.apiUrl}/ClfDetails`));
      const arr = this.extractItems(res);
      this.clfOptions = arr
        .map((clf: any) => ({
          label: clf?.clf_name ?? clf?.name ?? `CLF ${clf?.clf_id ?? ''}`,
          value: this.asNum(clf?.clf_id ?? clf?.id)!
        }))
        .filter((opt: Option) => opt.value != null);
    } catch (error) {
      console.error('Error loading CLF options:', error);
      this.clfOptions = [];
    }
  }

  /** ---------- table helpers ---------- */
  onGlobalFilter(table: any, event: Event) {
    const input = event.target as HTMLInputElement;
    table.filterGlobal(input.value, 'contains');
  }
  clearFilters(table: any, input: HTMLInputElement) {
    table.clear();
    input.value = '';
  }

  /** ---------- Save VO + Mapping (clf_code/vo_code) ---------- */
 async saveVo(): Promise<void> {
  try {
    // 1) create VO
    const voPayload = {
      vo_id: 0,
      vo_name: this.vo.name,
      address_line1: this.vo.address_line1 || null,
      address_line2: this.vo.address_line2 || null,
      state_id: this.vo.state_id ?? null,
      city_id: this.vo.city_id ?? null,
      pincode: this.vo.pincode || null,
      address: this.vo.address_line1 || null,
      contact_person_name: this.vo.pocName,
      contact_number: this.vo.contactNo,
      email: this.vo.email,
      bank_name: this.vo.bankName,
      bank_account_number: this.vo.bankAccountNumber,
      ifsc_code: this.vo.ifscCode,
      account_category: this.vo.accountCategory || null,
      account_type: this.vo.accountType || null,
      activation_status: this.vo.activationStatus,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      is_deleted: false
    };

    const voResp = await lastValueFrom(this.http.post<any>(`${this.apiUrl}/VoDetails`, voPayload));
    const createdVoId = Number(voResp?.vo_id ?? voResp?.id);

    // 2) if user selected a CLF, fetch CLF-by-id (to get clf_code)
    if (createdVoId && this.vo.underClf != null) {
      // fetch CLF by id to read its clf_code
      const clf = await lastValueFrom(this.http.get<any>(`${this.apiUrl}/ClfDetails/${this.vo.underClf}`));
      const clf_code = clf?.clf_code ?? clf?.clfCode ?? null;

      // fetch VO by id to read its vo_code (if vo_code != vo_id in your schema)
      const vo = await lastValueFrom(this.http.get<any>(`${this.apiUrl}/VoDetails/${createdVoId}`));
      const vo_code = vo?.vo_code ?? vo?.voCode ?? createdVoId; // fallback if your vo_code == vo_id

      if (!clf_code || !vo_code) {
        console.warn('⚠️ Missing clf_code or vo_code, mapping not posted.', { clf_code, vo_code });
      } else {
        const mappingPayload = {
          mapping_id: 0,
          clf_code,           // <-- IMPORTANT: send CODE, not ID
          vo_code,            // <-- IMPORTANT: send CODE, not ID
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          is_deleted: false
        };

        await lastValueFrom(this.http.post<any>(`${this.apiUrl}/ClfVoMappings`, mappingPayload));
      }
    }

    this.resetForm();
    this.voDialogVisible = false;
    await this.loadVoList();
    this.messageService.add({ severity: 'success', summary: 'VO Added', detail: 'VO saved successfully.' });
  } catch (err) {
    console.error('Error creating VO/mapping:', err);
    this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to save VO.' });
  }
}


  cancelEdit(): void {
    this.resetForm();
  }
  resetForm(): void {
    this.vo = {
      name: '',
      address_line1: '',
      address_line2: '',
      state_id: null,
      city_id: null,
      pincode: '',
      pocName: '',
      contactNo: '',
      email: '',
      bankName: '',
      bankAccountNumber: '',
      ifscCode: '',
      activationStatus: null,
      underClf: null,
      vo_code: null,
      account_category: null,
      account_type: null,
      branch_name: null
    };
    this.cities = [];
  }

  /** ---------- view helpers ---------- */
  getClfName(clfId: number | null): string {
    const clf = this.clfOptions.find(c => c.value === clfId!);
    return clf?.label || 'Unknown';
  }
  getStateName(stateId: number | null): string {
    const s = this.states.find(x => x.value === stateId!);
    return s?.label ?? '';
  }
  getCityName(cityId: number | null): string {
    const all = Object.values(this.allCitiesByState).flat();
    const city = all.find((c: any) => (this.asNum(c?.city_id ?? c?.id)) === (this.asNum(cityId) ?? -1));
    return city?.city_name ?? city?.name ?? '';
  }
}
