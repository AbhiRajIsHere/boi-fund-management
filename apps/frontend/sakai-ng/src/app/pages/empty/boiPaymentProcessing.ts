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
    selector: 'app-boi-payment-processing',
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
            <!-- Approved Transactions Table -->
            <div class="col-span-12">
                <div class="card p-4">
                    <div class="font-semibold text-xl mb-4">Approved Transactions for Processing</div>

                    <!-- Filters -->
                    <div class="flex flex-wrap gap-4 mb-4">
                        <p-inputText type="text" [(ngModel)]="searchText" placeholder="Search Transactions" class="w-full md:w-1/3"></p-inputText>
                        <p-dropdown [options]="statusOptions" [(ngModel)]="selectedStatus" placeholder="Filter by Status" class="w-full md:w-1/3"></p-dropdown>
                    </div>

                    <p-table [value]="filteredTransactions()" [paginator]="true" [rows]="5" responsiveLayout="scroll">
                        <ng-template pTemplate="header">
                            <tr>
                                <th>Transaction ID</th>
                                <th>VO Name</th>
                                <th>Component</th>
                                <th>Amount</th>
                                <th>Approval Date</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </ng-template>
                        <ng-template pTemplate="body" let-trx>
                            <tr>
                                <td>{{ trx.id }}</td>
                                <td>{{ trx.voName }}</td>
                                <td>{{ trx.component }}</td>
                                <td>Rs {{ trx.amount }}</td>
                                <td>{{ trx.approvalDate | date }}</td>
                                <td>
                                    <p-tag [value]="trx.status" [severity]="trx.status === 'Pending' ? 'warn' : trx.status === 'Approved' ? 'success' : 'danger'"></p-tag>
                                </td>
                                <td>
                                    <p-button *ngIf="trx.status === 'Approved'" icon="pi pi-check" class="p-button-sm p-button-success" (click)="openProcessingDialog(trx)"></p-button>
                                    <p-button icon="pi pi-eye" class="p-button-sm p-button-secondary ml-2" (click)="viewTransaction(trx)"></p-button>
                                </td>
                            </tr>
                        </ng-template>
                    </p-table>
                </div>
            </div>

            <!-- Generate Payment File -->
            <div class="col-span-12">
                <div class="card p-4">
                    <div class="font-semibold text-xl mb-4">Generate Payment File</div>

                    <div class="flex flex-wrap gap-4">
                        <p-dropdown [options]="dateRanges" [(ngModel)]="selectedDateRange" placeholder="Select Date Range" class="w-full md:w-1/3"></p-dropdown>
                        <p-button label="Generate File" icon="pi pi-download" class="p-button-primary" (click)="generatePaymentFile()"></p-button>
                    </div>
                </div>
            </div>

            <!-- Failed Transactions Table -->
            <div class="col-span-12">
                <div class="card p-4">
                    <div class="font-semibold text-xl mb-4">Failed Transactions</div>

                    <p-table [value]="failedTransactions" [paginator]="true" [rows]="5" responsiveLayout="scroll">
                        <ng-template pTemplate="header">
                            <tr>
                                <th>Transaction ID</th>
                                <th>VO Name</th>
                                <th>Amount</th>
                                <th>Failure Reason</th>
                                <th>Actions</th>
                            </tr>
                        </ng-template>
                        <ng-template pTemplate="body" let-trx>
                            <tr>
                                <td>{{ trx.id }}</td>
                                <td>{{ trx.voName }}</td>
                                <td>Rs {{ trx.amount }}</td>
                                <td>{{ trx.failureReason }}</td>
                                <td>
                                    <p-button icon="pi pi-refresh" class="p-button-sm p-button-warning" (click)="retryPayment(trx)"></p-button>
                                </td>
                            </tr>
                        </ng-template>
                    </p-table>
                </div>
            </div>
        </div>

        <!-- Payment Processing Dialog -->
        <p-dialog header="Process Payment" [(visible)]="processingDialog" [breakpoints]="{ '960px': '75vw' }" [style]="{ width: '30vw' }" [modal]="true">
            <p><strong>Transaction ID:</strong> {{ selectedTransaction?.id }}</p>
            <p><strong>VO:</strong> {{ selectedTransaction?.voName }}</p>
            <p><strong>Component:</strong> {{ selectedTransaction?.component }}</p>
            <p><strong>Amount:</strong> Rs {{ selectedTransaction?.amount }}</p>
            <p><strong>Approval Date:</strong> {{ selectedTransaction?.approvalDate | date }}</p>

            <ng-template #footer>
                <p-button label="Cancel" icon="pi pi-times" class="p-button-text" (click)="processingDialog = false"></p-button>
                <p-button label="Confirm" icon="pi pi-check" class="p-button-primary" (click)="processPayment()"></p-button>
            </ng-template>
        </p-dialog>
    `
})
export class BOIPaymentProcessingComponent implements OnInit {
    processingDialog: boolean = false;
    searchText: string = '';
    selectedStatus: string = '';
    selectedDateRange: string = '';

    selectedTransaction: any = null;

    transactions = [
        { id: 'TXN001', voName: 'VO Group 1', component: 'Grant', amount: 50000, approvalDate: new Date(), status: 'Approved' },
        { id: 'TXN002', voName: 'VO Group 2', component: 'Loan', amount: 75000, approvalDate: new Date(), status: 'Pending' }
    ];

    failedTransactions = [
        { id: 'TXN003', voName: 'VO Group 3', amount: 100000, failureReason: 'Insufficient Funds' }
    ];

    statusOptions = [
        { label: 'All', value: '' },
        { label: 'Approved', value: 'Approved' },
        { label: 'Pending', value: 'Pending' },
        { label: 'Failed', value: 'Failed' }
    ];

    dateRanges = [
        { label: 'Last 7 Days', value: '7' },
        { label: 'Last 30 Days', value: '30' }
    ];

    constructor(private messageService: MessageService) {}

    ngOnInit() {}

    filteredTransactions() {
        return this.transactions.filter(trx =>
            (this.selectedStatus === '' || trx.status === this.selectedStatus) &&
            (this.searchText === '' || trx.id.includes(this.searchText) || trx.voName.includes(this.searchText))
        );
    }

    openProcessingDialog(transaction: any) {
        this.selectedTransaction = transaction;
        this.processingDialog = true;
    }

    processPayment() {
        this.selectedTransaction.status = 'Processed';
        this.processingDialog = false;
        this.messageService.add({ severity: 'success', summary: 'Payment Processed', detail: `Transaction ${this.selectedTransaction.id} has been processed.` });
    }

    viewTransaction(transaction: any) {
        this.messageService.add({ severity: 'info', summary: 'Viewing Transaction', detail: `Viewing transaction ${transaction.id}` });
    }

    generatePaymentFile() {
        this.messageService.add({ severity: 'success', summary: 'Payment File Generated', detail: `Payment file for ${this.selectedDateRange} days generated.` });
    }

    retryPayment(transaction: any) {
        this.messageService.add({ severity: 'warn', summary: 'Retrying Payment', detail: `Retrying payment for ${transaction.id}` });
    }
}
