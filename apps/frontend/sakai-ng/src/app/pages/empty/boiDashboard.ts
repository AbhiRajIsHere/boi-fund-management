import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { ChartModule } from 'primeng/chart';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { TagModule } from 'primeng/tag';

@Component({
    selector: 'app-boi-dashboard',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ButtonModule,
        TableModule,
        ChartModule,
        DialogModule,
        ToastModule,
        TagModule
    ],
    providers: [MessageService],
    template: `
        <p-toast></p-toast>

        <div class="grid grid-cols-12 gap-8">
            <!-- Stats Widgets -->
            <div class="col-span-12 lg:col-span-6 xl:col-span-3" *ngFor="let stat of statsData">
                <div class="card mb-0">
                    <div class="flex justify-between mb-4">
                        <div>
                            <span class="block text-muted-color font-medium mb-4">{{ stat.label }}</span>
                            <div class="text-surface-900 dark:text-surface-0 font-medium text-xl">{{ stat.hindiLabel }}</div>
                        </div>
                        <div class="flex items-center justify-center bg-blue-100 dark:bg-blue-400/10 rounded-border" style="width: 2.5rem; height: 2.5rem">
                            <i [class]="stat.icon + ' text-blue-500 !text-xl'"></i>
                        </div>
                    </div>
                    <span class="text-primary font-medium">{{ stat.value }}</span>
                </div>
            </div>

            <!-- Charts -->
            <div class="col-span-12 xl:col-span-6">
                <div class="card">
                    <div class="font-semibold text-xl mb-4">Transaction Processing Trends</div>
                    <p-chart type="line" [data]="lineData" [options]="chartOptions"></p-chart>
                </div>
            </div>
            <div class="col-span-12 xl:col-span-6">
                <div class="card">
                    <div class="font-semibold text-xl mb-4">Failure Reason Breakdown</div>
                    <p-chart type="pie" [data]="pieData" [options]="chartOptions"></p-chart>
                </div>
            </div>

            <!-- Transactions Awaiting Execution -->
            <div class="col-span-12">
                <div class="card">
                    <div class="font-semibold text-xl mb-4">Transactions Awaiting Execution</div>
                    <p-table [value]="pendingTransactions" [paginator]="true" [rows]="5" responsiveLayout="scroll">
                        <ng-template pTemplate="header">
                            <tr>
                                <th>Transaction ID</th>
                                <th>Type</th>
                                <th>CLF/VO Name</th>
                                <th>Amount</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </ng-template>
                        <ng-template pTemplate="body" let-transaction>
                            <tr>
                                <td>{{ transaction.id }}</td>
                                <td>{{ transaction.type }}</td>
                                <td>{{ transaction.clfName }}</td>
                                <td>Rs {{ transaction.amount }}</td>
                                <td>
                                    <p-tag [value]="transaction.status" [severity]="transaction.status === 'Pending' ? 'warn' : 'success'"></p-tag>
                                </td>
                                <td>
                                    <p-button icon="pi pi-check" class="p-button-sm p-button-success" (click)="executeTransaction(transaction)"></p-button>
                                    <p-button icon="pi pi-times" class="p-button-sm p-button-danger ml-2" (click)="rejectTransaction(transaction)"></p-button>
                                </td>
                            </tr>
                        </ng-template>
                    </p-table>
                </div>
            </div>

            <!-- Failed Transactions -->
            <div class="col-span-12">
                <div class="card">
                    <div class="font-semibold text-xl mb-4">Failed Transactions</div>
                    <p-table [value]="failedTransactions" [paginator]="true" [rows]="5" responsiveLayout="scroll">
                        <ng-template pTemplate="header">
                            <tr>
                                <th>Transaction ID</th>
                                <th>Type</th>
                                <th>CLF/VO Name</th>
                                <th>Amount</th>
                                <th>Failure Reason</th>
                                <th>Actions</th>
                            </tr>
                        </ng-template>
                        <ng-template pTemplate="body" let-transaction>
                            <tr>
                                <td>{{ transaction.id }}</td>
                                <td>{{ transaction.type }}</td>
                                <td>{{ transaction.clfName }}</td>
                                <td>Rs {{ transaction.amount }}</td>
                                <td>{{ transaction.reason }}</td>
                                <td>
                                    <p-button icon="pi pi-refresh" class="p-button-sm p-button-warning" (click)="retryTransaction(transaction)"></p-button>
                                </td>
                            </tr>
                        </ng-template>
                    </p-table>
                </div>
            </div>
        </div>
    `
})
export class BOIDashboardComponent implements OnInit {
    statsData = [
        { label: 'Total Transactions Pending', hindiLabel: 'कुल लंबित लेनदेन', value: '30', icon: 'pi pi-clock' },
        { label: 'Total Transactions Processed', hindiLabel: 'कुल संसाधित लेनदेन', value: '200', icon: 'pi pi-check' },
        { label: 'Total Failed Transactions', hindiLabel: 'कुल असफल लेनदेन', value: '15', icon: 'pi pi-times' },
        { label: 'Total Amount Processed', hindiLabel: 'कुल संसाधित राशि', value: 'Rs 50 Cr', icon: 'pi pi-money-bill' }
    ];

    pendingTransactions = [
        { id: 'TXN101', type: 'Grant', clfName: 'SHG Federation 1', amount: '5,00,000', status: 'Pending' },
        { id: 'TXN102', type: 'Loan', clfName: 'VO Group 2', amount: '2,00,000', status: 'Pending' }
    ];

    failedTransactions = [
        { id: 'TXN103', type: 'Loan', clfName: 'VO Group 3', amount: '1,50,000', reason: 'Insufficient Funds' },
        { id: 'TXN104', type: 'Grant', clfName: 'SHG Federation 5', amount: '2,50,000', reason: 'API Timeout' }
    ];

    lineData: any;
    pieData: any;
    chartOptions: any;

    constructor(private messageService: MessageService) {}

    ngOnInit() {
        this.initCharts();
    }

    initCharts() {
        const documentStyle = getComputedStyle(document.documentElement);
        this.lineData = {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
            datasets: [
                {
                    label: 'Transactions Processed',
                    data: [40000, 50000, 60000, 70000, 80000, 75000, 90000],
                    borderColor: documentStyle.getPropertyValue('--p-primary-500'),
                    tension: 0.4
                }
            ]
        };

        this.pieData = {
            labels: ['API Errors', 'Insufficient Funds', 'Bank Rejection'],
            datasets: [
                {
                    data: [50, 30, 20],
                    backgroundColor: [documentStyle.getPropertyValue('--p-red-500'), documentStyle.getPropertyValue('--p-orange-500'), documentStyle.getPropertyValue('--p-yellow-500')]
                }
            ]
        };

        this.chartOptions = {
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: documentStyle.getPropertyValue('--text-color')
                    }
                }
            }
        };
    }

    executeTransaction(transaction: any) {
        this.messageService.add({ severity: 'success', summary: 'Executed', detail: `Transaction ${transaction.id} executed successfully!` });
    }

    rejectTransaction(transaction: any) {
        this.messageService.add({ severity: 'error', summary: 'Rejected', detail: `Transaction ${transaction.id} rejected!` });
    }

    retryTransaction(transaction: any) {
        this.messageService.add({ severity: 'warn', summary: 'Retrying', detail: `Retrying transaction ${transaction.id}...` });
    }
}
