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
    selector: 'app-boi-api-status',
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
            <!-- API Performance Summary -->
            <div class="col-span-12 lg:col-span-4" *ngFor="let stat of apiStats">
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

            <!-- API Sync Logs Table -->
            <div class="col-span-12">
                <div class="card p-4">
                    <div class="font-semibold text-xl mb-4">BOI API Sync Logs</div>

                    <!-- Filters -->
                    <div class="flex flex-wrap gap-4 mb-4">
                        <p-inputText type="text" [(ngModel)]="searchText" placeholder="Search API Call ID/Request Type" class="w-full md:w-1/3"></p-inputText>
                        <p-dropdown [options]="statusOptions" [(ngModel)]="selectedStatus" placeholder="Filter by Status" class="w-full md:w-1/3"></p-dropdown>
                    </div>

                    <p-table [value]="filteredAPILogs()" [paginator]="true" [rows]="5" responsiveLayout="scroll">
                        <ng-template pTemplate="header">
                            <tr>
                                <th>API Call ID</th>
                                <th>Request Type</th>
                                <th>Status</th>
                                <th>Timestamp</th>
                                <th>Response Time (ms)</th>
                                <th>Actions</th>
                            </tr>
                        </ng-template>
                        <ng-template pTemplate="body" let-log>
                            <tr>
                                <td>{{ log.apiCallId }}</td>
                                <td>{{ log.requestType }}</td>
                                <td>
                                    <p-tag [value]="log.status" [severity]="log.status === 'Success' ? 'success' : log.status === 'Pending' ? 'warn' : 'danger'"></p-tag>
                                </td>
                                <td>{{ log.timestamp | date }}</td>
                                <td>{{ log.responseTime }}</td>
                                <td>
                                    <p-button *ngIf="log.status === 'Failed'" icon="pi pi-refresh" class="p-button-sm p-button-warning" (click)="openRetryDialog(log)"></p-button>
                                    <p-button icon="pi pi-eye" class="p-button-sm p-button-secondary ml-2" (click)="viewAPIDetails(log)"></p-button>
                                </td>
                            </tr>
                        </ng-template>
                    </p-table>
                </div>
            </div>

            <!-- Retry API Call Form -->
            <div class="col-span-12 lg:col-span-6">
                <div class="card p-4">
                    <div class="font-semibold text-xl mb-4">Retry Failed API Call</div>

                    <div class="flex flex-col gap-3">
                        <label for="apiCallId">API Call ID</label>
                        <p-dropdown id="apiCallId" [options]="apiCallList" [(ngModel)]="retryAPI.apiCallId" placeholder="Select API Call" class="w-full"></p-dropdown>

                        <label for="requestType">Request Type</label>
                        <p-inputText id="requestType" [(ngModel)]="retryAPI.requestType" class="w-full" disabled></p-inputText>

                        <p-button label="Retry API Call" icon="pi pi-refresh" class="p-button-primary mt-4" (click)="confirmRetry()"></p-button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Retry API Call Dialog -->
        <p-dialog header="Confirm Retry API Call" [(visible)]="retryDialog" [breakpoints]="{ '960px': '75vw' }" [style]="{ width: '30vw' }" [modal]="true">
            <p><strong>API Call ID:</strong> {{ retryAPI.apiCallId }}</p>
            <p><strong>Request Type:</strong> {{ retryAPI.requestType }}</p>
            <p>Do you want to retry this API call?</p>

            <ng-template #footer>
                <p-button label="Cancel" icon="pi pi-times" class="p-button-text" (click)="retryDialog = false"></p-button>
                <p-button label="Confirm" icon="pi pi-check" class="p-button-primary" (click)="retryAPICall()"></p-button>
            </ng-template>
        </p-dialog>
    `
})
export class BOIAPIStatusComponent implements OnInit {
    retryDialog: boolean = false;
    searchText: string = '';
    selectedStatus: string = '';

    retryAPI = { apiCallId: '', requestType: '' };

    apiLogs = [
        { apiCallId: 'API001', requestType: 'Transaction Sync', status: 'Success', timestamp: new Date(), responseTime: 200 },
        { apiCallId: 'API002', requestType: 'Payment Sync', status: 'Failed', timestamp: new Date(), responseTime: 500 }
    ];

    apiStats = [
        { label: 'Total API Calls Today', count: '120', icon: 'pi pi-server' },
        { label: 'Total Successful Calls', count: '100', icon: 'pi pi-check' },
        { label: 'Total Failed Calls', count: '20', icon: 'pi pi-times' }
    ];

    apiCallList = this.apiLogs.map(log => ({ label: log.apiCallId, value: log.apiCallId }));

    statusOptions = [
        { label: 'All', value: '' },
        { label: 'Success', value: 'Success' },
        { label: 'Failed', value: 'Failed' },
        { label: 'Pending', value: 'Pending' }
    ];

    constructor(private messageService: MessageService) {}

    ngOnInit() {}

    filteredAPILogs() {
        return this.apiLogs.filter(log =>
            (this.selectedStatus === '' || log.status === this.selectedStatus) &&
            (this.searchText === '' || log.apiCallId.includes(this.searchText) || log.requestType.includes(this.searchText))
        );
    }

    openRetryDialog(log: any) {
        this.retryAPI = { apiCallId: log.apiCallId, requestType: log.requestType };
        this.retryDialog = true;
    }

    confirmRetry() {
        this.retryDialog = true;
    }

    retryAPICall() {
        this.retryDialog = false;
        this.messageService.add({ severity: 'success', summary: 'API Call Retried', detail: `Retrying API call ${this.retryAPI.apiCallId}.` });
    }

    viewAPIDetails(log: any) {
        this.messageService.add({ severity: 'info', summary: 'API Call Details', detail: `Viewing details for API Call ID: ${log.apiCallId}` });
    }
}
