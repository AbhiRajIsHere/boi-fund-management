import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { TagModule } from 'primeng/tag';

@Component({
    selector: 'app-aadhaar-api-status',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ButtonModule,
        TableModule,
        DropdownModule,
        InputTextModule,
        DialogModule,
        ToastModule,
        TagModule
    ],
    providers: [MessageService],
    template: `
        <p-toast></p-toast>

        <div class="grid grid-cols-12 gap-8">
            <!-- Authentication Summary -->
            <div class="col-span-12 lg:col-span-4" *ngFor="let stat of authStats">
                <div class="card mb-0">
                    <div class="flex justify-between mb-4">
                        <div>
                            <span class="block text-muted-color font-medium mb-4">{{ stat.label }}</span>
                            <div class="text-surface-900 dark:text-surface-0 font-medium text-xl">{{ stat.count }}</div>
                        </div>
                        <div class="flex items-center justify-center bg-blue-100 dark:bg-blue-400/10 rounded-border" style="width: 2.5rem; height: 2.5rem">
                            <i [class]="stat.icon + ' text-blue-500 !text-xl'"></i>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Aadhaar Authentication Logs Table -->
            <div class="col-span-12">
                <div class="card p-4">
                    <div class="font-semibold text-xl mb-4">Aadhaar Authentication Logs</div>

                    <!-- Filters -->
                    <div class="flex flex-wrap gap-4 mb-4">
                        <p-inputText type="text" [(ngModel)]="searchText" placeholder="Search Aadhaar/User" class="w-full md:w-1/3"></p-inputText>
                        <p-dropdown [options]="statusOptions" [(ngModel)]="selectedStatus" placeholder="Filter by Status" class="w-full md:w-1/3"></p-dropdown>
                    </div>

                    <p-table [value]="filteredAuthLogs()" [paginator]="true" [rows]="5" responsiveLayout="scroll">
                        <ng-template pTemplate="header">
                            <tr>
                                <th>Aadhaar Number</th>
                                <th>User Name</th>
                                <th>Auth Type</th>
                                <th>Status</th>
                                <th>Timestamp</th>
                                <th>Actions</th>
                            </tr>
                        </ng-template>
                        <ng-template pTemplate="body" let-log>
                            <tr>
                                <td>{{ maskAadhaar(log.aadhaar) }}</td>
                                <td>{{ log.userName }}</td>
                                <td>{{ log.authType }}</td>
                                <td>
                                    <p-tag [value]="log.status" [severity]="log.status === 'Success' ? 'success' : 'danger'"></p-tag>
                                </td>
                                <td>{{ log.timestamp | date }}</td>
                                <td>
                                    <p-button *ngIf="log.status === 'Failed'" icon="pi pi-refresh" class="p-button-sm p-button-warning" (click)="openRetryDialog(log)"></p-button>
                                    <p-button icon="pi pi-eye" class="p-button-sm p-button-secondary ml-2" (click)="viewAuthDetails(log)"></p-button>
                                </td>
                            </tr>
                        </ng-template>
                    </p-table>
                </div>
            </div>

            <!-- Retry Authentication Form -->
            <div class="col-span-12 lg:col-span-6">
                <div class="card p-4">
                    <div class="font-semibold text-xl mb-4">Retry Failed Aadhaar Authentication</div>

                    <div class="flex flex-col gap-3">
                        <label for="userName">User Name</label>
                        <p-dropdown id="userName" [options]="userList" [(ngModel)]="retryAuth.userName" placeholder="Select User" class="w-full"></p-dropdown>

                        <label for="aadhaar">Aadhaar Number</label>
                        <p-inputText id="aadhaar" [(ngModel)]="retryAuth.aadhaar" class="w-full" disabled></p-inputText>

                        <p-button label="Retry Authentication" icon="pi pi-refresh" class="p-button-primary mt-4" (click)="confirmRetry()"></p-button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Retry Authentication Dialog -->
        <p-dialog header="Confirm Retry Authentication" [(visible)]="retryDialog" [breakpoints]="{ '960px': '75vw' }" [style]="{ width: '30vw' }" [modal]="true">
            <p><strong>User Name:</strong> {{ retryAuth.userName }}</p>
            <p><strong>Aadhaar Number:</strong> {{ maskAadhaar(retryAuth.aadhaar) }}</p>
            <p>Do you want to retry Aadhaar authentication?</p>

            <ng-template #footer>
                <p-button label="Cancel" icon="pi pi-times" class="p-button-text" (click)="retryDialog = false"></p-button>
                <p-button label="Confirm" icon="pi pi-check" class="p-button-primary" (click)="retryAuthentication()"></p-button>
            </ng-template>
        </p-dialog>
    `
})
export class AadhaarAPIStatusComponent implements OnInit {
    retryDialog: boolean = false;
    searchText: string = '';
    selectedStatus: string = '';

    retryAuth = { userName: '', aadhaar: '' };

    authLogs = [
        { aadhaar: '123456789012', userName: 'User 1', authType: 'Biometric', status: 'Success', timestamp: new Date() },
        { aadhaar: '234567890123', userName: 'User 2', authType: 'OTP', status: 'Failed', timestamp: new Date() }
    ];

    authStats = [
        { label: 'Total Successful Authentications', count: '150', icon: 'pi pi-check' },
        { label: 'Total Failed Authentications', count: '20', icon: 'pi pi-times' },
        { label: 'Pending Retries', count: '5', icon: 'pi pi-clock' }
    ];

    userList = this.authLogs.map(log => ({ label: log.userName, value: log.userName }));

    statusOptions = [
        { label: 'All', value: '' },
        { label: 'Success', value: 'Success' },
        { label: 'Failed', value: 'Failed' }
    ];

    constructor(private messageService: MessageService) {}

    ngOnInit() {}

    filteredAuthLogs() {
        return this.authLogs.filter(log =>
            (this.selectedStatus === '' || log.status === this.selectedStatus) &&
            (this.searchText === '' || log.aadhaar.includes(this.searchText) || log.userName.includes(this.searchText))
        );
    }

    maskAadhaar(aadhaar: string): string {
        return aadhaar.replace(/\d{8}$/, '********');
    }

    openRetryDialog(log: any) {
        this.retryAuth = { userName: log.userName, aadhaar: log.aadhaar };
        this.retryDialog = true;
    }

    retryAuthentication() {
        this.retryDialog = false;
        this.messageService.add({ severity: 'success', summary: 'Authentication Retried', detail: `Retrying Aadhaar authentication for ${this.retryAuth.userName}.` });
    }

    viewAuthDetails(log: any) {
        this.messageService.add({ severity: 'info', summary: 'Authentication Details', detail: `Viewing details for Aadhaar: ${this.maskAadhaar(log.aadhaar)}` });
    }
    confirmRetry() {
        this.retryDialog = true;
    }
    
}
