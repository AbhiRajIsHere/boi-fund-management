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
    selector: 'app-notifications',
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
            <!-- Notifications Summary -->
            <div class="col-span-12 lg:col-span-4" *ngFor="let stat of notificationStats">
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

            <!-- Notifications Table -->
            <div class="col-span-12">
                <div class="card p-4">
                    <div class="font-semibold text-xl mb-4">System Notifications</div>

                    <!-- Filters -->
                    <div class="flex flex-wrap gap-4 mb-4">
                        <p-inputText type="text" [(ngModel)]="searchText" placeholder="Search Notifications" class="w-full md:w-1/3"></p-inputText>
                        <p-dropdown [options]="categoryOptions" [(ngModel)]="selectedCategory" placeholder="Filter by Category" class="w-full md:w-1/3"></p-dropdown>
                    </div>

                    <p-table [value]="filteredNotifications()" [paginator]="true" [rows]="5" responsiveLayout="scroll">
                        <ng-template pTemplate="header">
                            <tr>
                                <th>Notification ID</th>
                                <th>Message</th>
                                <th>Category</th>
                                <th>Status</th>
                                <th>Timestamp</th>
                                <th>Actions</th>
                            </tr>
                        </ng-template>
                        <ng-template pTemplate="body" let-notif>
                            <tr>
                                <td>{{ notif.id }}</td>
                                <td>{{ notif.message }}</td>
                                <td>{{ notif.category }}</td>
                                <td>
                                    <p-tag [value]="notif.status" [severity]="notif.status === 'Unread' ? 'warn' : 'success'"></p-tag>
                                </td>
                                <td>{{ notif.timestamp | date }}</td>
                                <td>
                                    <p-button *ngIf="notif.status === 'Unread'" icon="pi pi-check" class="p-button-sm p-button-success" (click)="markAsRead(notif)"></p-button>
                                    <p-button *ngIf="notif.category === 'API Error'" icon="pi pi-refresh" class="p-button-sm p-button-warning ml-2" (click)="openRetryDialog(notif)"></p-button>
                                    <p-button icon="pi pi-eye" class="p-button-sm p-button-secondary ml-2" (click)="viewNotification(notif)"></p-button>
                                </td>
                            </tr>
                        </ng-template>
                    </p-table>
                </div>
            </div>
        </div>

        <!-- Notification Details Dialog -->
        <p-dialog header="Notification Details" [(visible)]="notificationDialog" [breakpoints]="{ '960px': '75vw' }" [style]="{ width: '40vw' }" [modal]="true">
            <p><strong>Notification ID:</strong> {{ selectedNotification?.id }}</p>
            <p><strong>Message:</strong> {{ selectedNotification?.message }}</p>
            <p><strong>Category:</strong> {{ selectedNotification?.category }}</p>
            <p><strong>Status:</strong> {{ selectedNotification?.status }}</p>
            <p><strong>Timestamp:</strong> {{ selectedNotification?.timestamp | date }}</p>

            <ng-template #footer>
                <p-button label="Close" icon="pi pi-times" class="p-button-text" (click)="notificationDialog = false"></p-button>
            </ng-template>
        </p-dialog>

        <!-- Retry API Call Dialog -->
        <p-dialog header="Confirm Retry API Call" [(visible)]="retryDialog" [breakpoints]="{ '960px': '75vw' }" [style]="{ width: '30vw' }" [modal]="true">
            <p><strong>Notification ID:</strong> {{ selectedNotification?.id }}</p>
            <p><strong>Message:</strong> {{ selectedNotification?.message }}</p>
            <p>Do you want to retry this API action?</p>

            <ng-template #footer>
                <p-button label="Cancel" icon="pi pi-times" class="p-button-text" (click)="retryDialog = false"></p-button>
                <p-button label="Confirm" icon="pi pi-check" class="p-button-primary" (click)="retryAPICall()"></p-button>
            </ng-template>
        </p-dialog>
    `
})
export class NotificationsComponent implements OnInit {
    notificationDialog: boolean = false;
    retryDialog: boolean = false;
    searchText: string = '';
    selectedCategory: string = '';

    selectedNotification: any = null;

    notifications = [
        { id: 'NOTIF001', message: 'Workflow approval pending', category: 'Workflow', status: 'Unread', timestamp: new Date() },
        { id: 'NOTIF002', message: 'API error in fund transfer', category: 'API Error', status: 'Unread', timestamp: new Date() },
        { id: 'NOTIF003', message: 'Scheduled report generated', category: 'System', status: 'Read', timestamp: new Date() }
    ];

    notificationStats = [
        { label: 'Total Unread Notifications', count: '5', icon: 'pi pi-bell' },
        { label: 'Pending API Retries', count: '2', icon: 'pi pi-exclamation-triangle' },
        { label: 'Pending Workflow Approvals', count: '3', icon: 'pi pi-check-circle' }
    ];

    categoryOptions = [
        { label: 'All', value: '' },
        { label: 'Workflow', value: 'Workflow' },
        { label: 'API Error', value: 'API Error' },
        { label: 'System', value: 'System' },
        { label: 'Approval', value: 'Approval' }
    ];

    constructor(private messageService: MessageService) {}

    ngOnInit() {}

    filteredNotifications() {
        return this.notifications.filter(notif =>
            (this.selectedCategory === '' || notif.category === this.selectedCategory) &&
            (this.searchText === '' || notif.id.includes(this.searchText) || notif.message.includes(this.searchText))
        );
    }

    markAsRead(notification: any) {
        notification.status = 'Read';
        this.messageService.add({ severity: 'success', summary: 'Notification Marked as Read', detail: `Notification ${notification.id} marked as read.` });
    }

    openRetryDialog(notification: any) {
        this.selectedNotification = notification;
        this.retryDialog = true;
    }

    retryAPICall() {
        this.retryDialog = false;
        this.messageService.add({ severity: 'success', summary: 'API Call Retried', detail: `Retrying API call for ${this.selectedNotification.id}.` });
    }

    viewNotification(notification: any) {
        this.selectedNotification = notification; 
        this.notificationDialog = true;
    }
}
