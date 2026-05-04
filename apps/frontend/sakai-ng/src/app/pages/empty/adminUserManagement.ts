import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { SelectButtonModule } from 'primeng/selectbutton';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';

@Component({
    selector: 'app-admin-user-management',
    standalone: true,
    imports: [CommonModule, TableModule, ButtonModule, FormsModule,  InputTextModule, IconFieldModule, InputIconModule, TagModule,SelectButtonModule,DropdownModule,DialogModule,InputNumberModule,SelectModule],
    template: ` 
        <div class="grid grid-cols-12 gap-8">
            <div class="col-span-12">
                <div class="font-semibold text-xl mb-4">Admin User Management</div>

                <!-- Action Buttons -->
                <div class="flex justify-between mb-4">
                    <p-button label="Add User" icon="pi pi-user-plus" (click)="openUserDialog()"></p-button>
                    <p-button label="Upload CSV" icon="pi pi-upload" class="p-button-secondary" (click)="uploadCSV()"></p-button>
                </div>

                <!-- User Table -->
                <div class="card">
                    <p-table
                        #dt
                        [value]="users"
                        dataKey="id"
                        [rows]="10"
                        [loading]="loading"
                        [rowHover]="true"
                        [showGridlines]="true"
                        [paginator]="true"
                        [globalFilterFields]="['name', 'role', 'status']"
                        responsiveLayout="scroll"
                    >
                        <ng-template #caption>
                            <div class="flex justify-between items-center">
                                <p-button label="Clear Filters" class="p-button-outlined" icon="pi pi-filter-slash" (click)="clear(dt)"></p-button>
                                <input #filterInput pInputText type="text" (input)="onGlobalFilter(dt, filterInput.value)" placeholder="Search keyword" />
                            </div>
                        </ng-template>

                        <ng-template #header>
                            <tr>
                                <th>
                                    <div class="flex justify-between items-center">
                                        Name
                                        <p-columnFilter type="text" field="name" display="menu" placeholder="Search by Name"></p-columnFilter>
                                    </div>
                                </th>
                                <th>
                                    <div class="flex justify-between items-center">
                                        Role
                                        <p-columnFilter type="text" field="role" display="menu" placeholder="Search by Role"></p-columnFilter>
                                    </div>
                                </th>
                                <th>
                                    <div class="flex justify-between items-center">
                                        Status
                                        <p-columnFilter field="status" matchMode="equals" display="menu">
                                            <ng-template #filter let-value let-filter="filterCallback">
                                                <p-select [ngModel]="value" [options]="statusOptions" (onChange)="filter($event.value)" placeholder="Any Status"></p-select>
                                            </ng-template>
                                        </p-columnFilter>
                                    </div>
                                </th>
                                <th>Actions</th>
                            </tr>
                        </ng-template>

                        <ng-template #body let-user>
                            <tr>
                                <td>{{ user.name }}</td>
                                <td>{{ user.role }}</td>
                                <td>
                                    <p-tag [value]="user.status" [severity]="user.status === 'Active' ? 'success' : 'danger'"></p-tag>
                                </td>
                                <td>
                                    <p-button icon="pi pi-pencil" class="p-button-text p-button-sm" (click)="editUser(user)"></p-button>
                                    <p-button icon="pi pi-trash" class="p-button-text p-button-sm p-button-danger" (click)="deleteUser(user)"></p-button>
                                </td>
                            </tr>
                        </ng-template>

                        <ng-template #emptymessage>
                            <tr>
                                <td colspan="4">No users found.</td>
                            </tr>
                        </ng-template>
                    </p-table>
                </div>
            </div>
        </div>

        <div class="card">
    <p-dialog 
        header="User Details" 
        [(visible)]="userDialog" 
        [breakpoints]="{ '960px': '75vw' }" 
        [style]="{ width: '30vw' }" 
        [modal]="true"
    >
        <div class="p-fluid">
            <div class="field">
                <label for="name">Full Name</label>
                <p-inputText id="name" [(ngModel)]="selectedUser.name" class="w-full" required />
            </div>
            <div class="field">
                <label for="mobile">Mobile Number</label>
                <p-inputMask id="mobile" mask="9999999999" [(ngModel)]="selectedUser.mobile" class="w-full" required />
            </div>
            <div class="field">
                <label for="aadhaar">Aadhaar Number</label>
                <p-inputMask id="aadhaar" mask="9999 9999 9999" [(ngModel)]="selectedUser.aadhaar" class="w-full" required />
            </div>
            <div class="field">
                <label for="role">Role</label>
                <p-dropdown id="role" [options]="roles" [(ngModel)]="selectedUser.role" placeholder="Select Role" class="w-full"></p-dropdown>
            </div>
            <div class="field">
                <label for="status">Status</label>
                <p-dropdown id="status" [options]="statusOptions" [(ngModel)]="selectedUser.status" placeholder="Select Status" class="w-full"></p-dropdown>
            </div>
        </div>

        <ng-template #footer>
            <p-button label="Cancel" icon="pi pi-times" class="p-button-text" (click)="userDialog = false"></p-button>
            <p-button label="Save" icon="pi pi-check" class="p-button-primary" (click)="saveUser()"></p-button>
        </ng-template>
    </p-dialog>
</div>


    `
})
export class AdminUserManagementComponent implements OnInit {
    users: any[] = [];
    roles = [{ label: 'Maker', value: 'Maker' }, { label: 'Checker', value: 'Checker' }, { label: 'Approver', value: 'Approver' }];
    statusOptions = [{ label: 'Active', value: 'Active' }, { label: 'Inactive', value: 'Inactive' }];

    userDialog: boolean = false;
    selectedUser: any = {};
    loading: boolean = true;

    ngOnInit() {
        setTimeout(() => {
            this.users = [
                { id: 1, name: 'John Doe', role: 'Maker', status: 'Active' },
                { id: 2, name: 'Jane Smith', role: 'Checker', status: 'Inactive' }
            ];
            this.loading = false;
        }, 1000);
    }

    openUserDialog() {
        this.selectedUser = {};
        this.userDialog = true;
    }

    editUser(user: any) {
        this.selectedUser = { ...user };
        this.userDialog = true; 
    }

    saveUser() {
        if (this.selectedUser.id) {
            this.users = this.users.map((u) => (u.id === this.selectedUser.id ? this.selectedUser : u));
        } else {
            this.selectedUser.id = this.users.length + 1;
            this.users.push(this.selectedUser);
        }
        this.userDialog = false;
    }

    deleteUser(user: any) {
        this.users = this.users.filter((u) => u.id !== user.id);
    }

    uploadCSV() {
        alert('CSV Upload Functionality Coming Soon!');
    }

    onGlobalFilter(table: any, event: any) {
        table.filterGlobal(event.target.value, 'contains');
    }

    clear(table: any) {
        table.clear();
    }
}
