import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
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
import { HttpClient } from '@angular/common/http';
import { Table, TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { environment } from '../../../environments/environment';
import { ReactiveFormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { AppConfigService } from '../../core/services/app-config.service';

@Component({
  selector: 'app-add-clf-user',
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
    InputIconModule,
    ReactiveFormsModule
  ],
  providers: [MessageService],
  template: `
    <!-- CLF Users Table and Add Form -->
    <div class="col-span-12 flex justify-start mb-4">
      <p-button label="Add CLF User" icon="pi pi-plus" class="p-button-success" (click)="clfUserDialogVisible = true"></p-button>
    </div>

    <div class="col-span-12">
      <div class="card p-4">
        <div class="font-semibold text-xl mb-4">CLF Users</div>

        <div class="flex justify-between items-center mb-3">
          <button pButton label="Clear" icon="pi pi-filter-slash" class="p-button-outlined" (click)="clear(userTable)"></button>
          <p-iconfield iconPosition="left">
            <p-inputicon><i class="pi pi-search"></i></p-inputicon>
            <input #userFilterInput pInputText type="text" (input)="onGlobalFilter(userTable, $event)" placeholder="Search users..." />
          </p-iconfield>
        </div>

        <p-table #userTable
                 [value]="usersUnderClf"
                 [paginator]="true"
                 [rows]="5"
                 [showGridlines]="true"
                 responsiveLayout="scroll"
                 [globalFilterFields]="['username', 'email', 'mobile', 'designation', 'clfName']">

          <ng-template pTemplate="header">
            <tr>
              <th>
                <div class="flex justify-between items-center">
                  Username
                  <p-columnFilter field="username" display="menu" placeholder="Search username"></p-columnFilter>
                </div>
              </th>
              <th>
                <div class="flex justify-between items-center">
                  Email
                  <p-columnFilter field="email" display="menu" placeholder="Search email"></p-columnFilter>
                </div>
              </th>
              <th>
                <div class="flex justify-between items-center">
                  Mobile
                  <p-columnFilter field="mobile" display="menu" placeholder="Search mobile"></p-columnFilter>
                </div>
              </th>
              <th>
                <div class="flex justify-between items-center">
                  Designation
                  <p-columnFilter field="designation" display="menu" placeholder="Search role"></p-columnFilter>
                </div>
              </th>
              <th>
                <div class="flex justify-between items-center">
                  CLF
                  <p-columnFilter field="clfName" display="menu" placeholder="Search CLF"></p-columnFilter>
                </div>
              </th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-user>
            <tr>
              <td>{{ user.username }}</td>
              <td>{{ user.email }}</td>
              <td>{{ user.mobile }}</td>
              <td>{{ user.designation }}</td>
              <td>{{ user.clfName }}</td>
            </tr>
          </ng-template>

          <ng-template pTemplate="emptymessage">
            <tr><td colspan="5">No users found.</td></tr>
          </ng-template>
        </p-table>
      </div>
    </div>

    <!-- Dialog Form to Add New CLF User -->
    <p-dialog header="Add New CLF User" [(visible)]="clfUserDialogVisible" [modal]="true" [style]="{ width: '40vw' }">
      <p-fluid>
        <div class="grid grid-cols-1 gap-4">
          <div class="flex flex-col gap-2">
            <label for="clfName">CLF Name</label>
            <p-dropdown
  id="clfName"
  [options]="clfOptions"
  [(ngModel)]="user.clfName"
  placeholder="Select CLF"
  class="w-full"
  [filter]="true"
  filterBy="label"
  [showClear]="true"
  [appendTo]="'body'"
  [virtualScroll]="true"
  [virtualScrollItemSize]="36"
  [loading]="clfLoading">
</p-dropdown>

          </div>

          <div class="flex flex-col gap-2">
            <label for="username">Username</label>
            <input pInputText id="username" [(ngModel)]="user.username" class="w-full" placeholder="Enter Username" required />
          </div>

          <div class="flex flex-col gap-2">
            <label for="designation">Designation</label>
            <p-dropdown id="designation" [options]="designationOptions" [(ngModel)]="user.designation" placeholder="Select Designation" class="w-full" required></p-dropdown>
          </div>

          <div class="flex flex-col gap-2">
            <label for="email">Email</label>
            <input pInputText id="email" [(ngModel)]="user.email" class="w-full" placeholder="Enter Email" required />
          </div>

          <div class="flex flex-col gap-2">
            <label for="mobile">Mobile</label>
            <p-inputMask id="mobile" mask="9999999999" [(ngModel)]="user.mobile" class="w-full" placeholder="Enter Mobile Number" required></p-inputMask>
          </div>

          <div class="flex flex-col gap-2">
            <label for="password">Password</label>
            <input pInputText id="password" [(ngModel)]="user.password" type="password" class="w-full" placeholder="Enter Password" required />
          </div>

          <div class="flex justify-end mt-2">
            <p-button label="Save" icon="pi pi-check" class="p-button-primary" (click)="saveUser()"></p-button>
            <p-button label="Cancel" icon="pi pi-times" class="p-button-text ml-2" (click)="cancelEdit()"></p-button>
          </div>
        </div>
      </p-fluid>
    </p-dialog>

    <p-toast></p-toast>
  `
})
export class AddClfUserComponent implements OnInit {

  // --------- form model ---------
  user: any = {
    clfName: null,       // stores clf_id
    username: '',
    designation: null,   // stores role_id
    email: '',
    mobile: '',
    password: ''
  };

  clfUsers: any[] = [];
  clfOptions: { label: string; value: number }[] = [];
  designationOptions: { label: string; value: number }[] = [];
  usersUnderClf: any[] = [];
  clfUserDialogVisible = false;

  private apiUrl = AppConfigService.config.apiUrl;

  constructor(private http: HttpClient, private messageService: MessageService) {}

  ngOnInit(): void {
    this.loadClfOptions();
    this.loadDesignationOptions();
    this.loadUsersUnderClf();
  }

  // ---------- Normalizers / helpers ----------
  private toArray(v: any): any[] {
    if (Array.isArray(v)) return v;
    if (Array.isArray(v?.$values)) return v.$values;   // .NET ref-preserving
    if (Array.isArray(v?.data)) return v.data;         // common envelope
    if (v && typeof v === 'object') {
      const firstArray = Object.values(v).find(Array.isArray);
      if (Array.isArray(firstArray)) return firstArray;
      // single object => wrap
      return [v];
    }
    return [];
  }
  private asNum(v: any): number | null {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  private safeFind<T>(arr: T[], pred: (x: T) => boolean): T | undefined {
    try { return arr.find(pred); } catch { return undefined; }
  }

  // ---------- Load dropdowns ----------
  clfLoading = false;
  loadClfOptions(): void {
  this.clfLoading = true;
  this.http.get<any>(`${this.apiUrl}/ClfDetails`).subscribe({
    next: (data) => {
      const arr = this.toArray(data);
      this.clfOptions = arr
        .map((clf: any) => ({
          label: clf?.clf_name ?? clf?.name ?? `CLF ${clf?.clf_id ?? ''}`,
          value: this.asNum(clf?.clf_id ?? clf?.id)
        }))
        .filter(opt => opt.value != null) as { label: string; value: number }[];
      this.clfLoading = false;
    },
    error: () => {
      this.clfOptions = [];
      this.clfLoading = false;
    }
  });
}

 // Drop-in replacement
loadDesignationOptions(): void {
  this.http.get<any>(`${this.apiUrl}/Roles`).subscribe({
    next: (data) => {
      const arr = this.toArray(data);

      const norm = (s: any) => String(s ?? '').toLowerCase().trim();
      const idOf = (r: any) => this.asNum(r?.role_id ?? r?.id);

      const findByNameEq = (name: string) =>
        arr.find((r: any) => norm(r?.role_name ?? r?.name) === norm(name));

      const findByFlag = (flag: 'IsMaker'|'IsChecker'|'IsApprover') =>
        arr.find((r: any) => r?.[flag] === true || r?.[flag] === 1);

      // Resolve each target role id
      const accountantId = idOf(findByNameEq('Accountant')) ?? idOf(findByFlag('IsMaker'));
      const managerId    = idOf(findByNameEq('Manager'))   ?? idOf(findByFlag('IsChecker'));
      const presidentId  = idOf(findByNameEq('President')) ?? idOf(findByFlag('IsApprover'));
      const secretaryId  = idOf(findByNameEq('Secretary')) ?? idOf(findByFlag('IsApprover'));
      const treasurerId  = idOf(findByNameEq('Treasurer')) ?? idOf(findByFlag('IsApprover')); // <-- will work after SQL

      this.designationOptions = [
        { label: 'Accountant (Maker)',   value: accountantId },
        { label: 'Manager (Checker)',    value: managerId },
        { label: 'President (Approver)', value: presidentId },
        { label: 'Secretary (Approver)', value: secretaryId },
        { label: 'Treasurer (Approver)', value: treasurerId }
      ].filter(opt => this.asNum(opt.value) != null) as { label: string; value: number }[];
    },
    error: (err) => {
      console.error('Error loading designation options:', err);
      this.designationOptions = [];
    }
  });
}

  // ---------- Load table data ----------
  loadUsersUnderClf(): void {
    forkJoin({
      allUsers:     this.http.get<any>(`${this.apiUrl}/Users`),
      allUserRoles: this.http.get<any>(`${this.apiUrl}/UserRoles`),
      allRoles:     this.http.get<any>(`${this.apiUrl}/Roles`),
      allClfs:      this.http.get<any>(`${this.apiUrl}/ClfDetails`),
      mappings:     this.http.get<any>(`${this.apiUrl}/ClfUserMappings`)
    }).subscribe({
      next: ({ allUsers, allUserRoles, allRoles, allClfs, mappings }) => {
        const users    = this.toArray(allUsers);
        const userRoles= this.toArray(allUserRoles);
        const roles    = this.toArray(allRoles);
        const clfs     = this.toArray(allClfs);
        const maps     = this.toArray(mappings);

        // Sort newest first if created_at exists
        users.sort((a, b) => new Date(b?.created_at ?? 0).getTime() - new Date(a?.created_at ?? 0).getTime());

        this.usersUnderClf = users.map(u => {
          const ur = this.safeFind(userRoles, r => (this.asNum((r as any)?.user_id) === this.asNum(u?.user_id)));
          const role = ur ? this.safeFind(roles, rr => this.asNum((rr as any)?.role_id) === this.asNum((ur as any)?.role_id)) : undefined;

          const map = this.safeFind(maps, m => this.asNum((m as any)?.user_id) === this.asNum(u?.user_id));
          const clf = map ? this.safeFind(clfs, c => this.asNum((c as any)?.clf_id) === this.asNum((map as any)?.clf_id)) : undefined;

          return {
            user_id: u?.user_id ?? u?.id,
            username: u?.full_name ?? u?.username ?? '',
            designation: role?.role_name ?? role?.name ?? 'N/A',
            clfName: clf?.clf_name ?? clf?.name ?? 'N/A',
            email: u?.email ?? '',
            mobile: u?.mobile ?? '',
            status: u?.status ?? ''
          };
        });
      },
      error: (err) => {
        console.error('❌ Error loading users/roles/clfs/mappings:', err);
        this.usersUnderClf = [];
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load users.' });
      }
    });
  }

  // ---------- Save ----------
  saveUser(): void {
    const userPayload = {
      user_id: 0,
      full_name: this.user.username,
      email: this.user.email,
      mobile: this.user.mobile,
      password: this.user.password,
      status: 'Active',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      is_deleted: false
    };

    this.http.post<any>(`${this.apiUrl}/Users`, userPayload).subscribe({
      next: (userResponse) => {
        const createdUserId = userResponse?.user_id ?? userResponse?.id;
        if (!createdUserId) {
          this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'User created but ID missing from response.' });
          this.loadUsersUnderClf();
          this.clfUserDialogVisible = false;
          this.resetForm();
          return;
        }

        const userRolePayload = {
          user_role_id: 0,
          user_id: createdUserId,
          role_id: this.user.designation,
          assigned_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          is_deleted: false
        };

        this.http.post<any>(`${this.apiUrl}/UserRoles`, userRolePayload).subscribe({
          next: () => {
            const clfMappingPayload = {
              mapping_id: 0,
              clf_id: this.user.clfName,
              user_id: createdUserId,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
              is_deleted: false
            };

            this.http.post<any>(`${this.apiUrl}/ClfUserMappings`, clfMappingPayload).subscribe({
              next: () => {
                this.messageService.add({ severity: 'success', summary: 'Success', detail: 'User created and assigned successfully.' });
                this.resetForm();
                this.clfUserDialogVisible = false;
                this.loadUsersUnderClf();
              },
              error: (err) => {
                console.error('❌ Error saving CLF mapping:', err);
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'CLF mapping failed.' });
                this.loadUsersUnderClf();
              }
            });
          },
          error: (err) => {
            console.error('❌ Error saving user role:', err);
            this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Role assignment failed.' });
            this.loadUsersUnderClf();
          }
        });
      },
      error: (err) => {
        console.error('❌ Error saving user:', err);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'User creation failed.' });
      }
    });
  }

  // ---------- Table search & clear ----------
  @ViewChild('userFilterInput') userFilterInput!: ElementRef;
  onGlobalFilter(table: Table, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }
  clear(table: Table) {
    table.clear();
    if (this.userFilterInput) this.userFilterInput.nativeElement.value = '';
  }

  // ---------- Dialog helpers ----------
  cancelEdit(): void {
    this.resetForm();
  }
  resetForm(): void {
    this.user = {
      clfName: null,
      username: '',
      designation: null,
      email: '',
      mobile: '',
      password: ''
    };
  }
}
