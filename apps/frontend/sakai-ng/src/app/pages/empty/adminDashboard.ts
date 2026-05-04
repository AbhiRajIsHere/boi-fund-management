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
    selector: 'app-admin-dashboard',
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
                    <div class="font-semibold text-xl mb-4">Loan Collection Over Time</div>
                    <p-chart type="line" [data]="lineData" [options]="chartOptions"></p-chart>
                </div>
            </div>
            <div class="col-span-12 xl:col-span-6">
                <div class="card">
                    <div class="font-semibold text-xl mb-4">Fund Distribution</div>
                    <p-chart type="pie" [data]="pieData" [options]="chartOptions"></p-chart>
                </div>
            </div>

            <!-- Pending Approvals Table -->
            <div class="col-span-12">
                <div class="card">
                    <div class="font-semibold text-xl mb-4">Pending Approvals</div>
                    <p-table [value]="pendingApprovals" [paginator]="true" [rows]="5" responsiveLayout="scroll">
                        <ng-template pTemplate="header">
                            <tr>
                                <th>Transaction ID</th>
                                <th>Type</th>
                                <th>CLF Name</th>
                                <th>Amount</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </ng-template>
                        <ng-template pTemplate="body" let-approval>
                            <tr>
                                <td>{{ approval.id }}</td>
                                <td>{{ approval.type }}</td>
                                <td>{{ approval.clfName }}</td>
                                <td>Rs {{ approval.amount }}</td>
                                <td>
                                    <p-tag [value]="approval.status" [severity]="approval.status === 'Pending' ? 'warn' : 'success'"></p-tag>
                                    

                                </td>
                                <td>
                                    <p-button icon="pi pi-check" class="p-button-sm p-button-success" (click)="approve(approval)"></p-button>
                                    <p-button icon="pi pi-times" class="p-button-sm p-button-danger ml-2" (click)="reject(approval)"></p-button>
                                </td>
                            </tr>
                        </ng-template>
                    </p-table>
                </div>
            </div>
        </div>
    `
})
export class AdminDashboardComponent implements OnInit {
    statsData = [
        { label: 'Total CLFs Registered', hindiLabel: 'कुल CLF पंजीकृत', value: '150', icon: 'pi pi-users' },
        { label: 'Total VOs Registered', hindiLabel: 'कुल VO पंजीकृत', value: '350', icon: 'pi pi-user' },
        { label: 'Total Funds Distributed', hindiLabel: 'कुल वितरित धन', value: 'Rs 10 Cr', icon: 'pi pi-money-bill' },
        { label: 'Pending Approvals', hindiLabel: 'लंबित अनुमोदन', value: '25', icon: 'pi pi-exclamation-circle' }
    ];

    pendingApprovals = [
        { id: 'TXN001', type: 'Grant', clfName: 'SHG Federation 1', amount: '5,00,000', status: 'Pending' },
        { id: 'TXN002', type: 'Loan', clfName: 'VO Group 5', amount: '1,50,000', status: 'Pending' },
        { id: 'TXN003', type: 'Loan', clfName: 'SHG Federation 3', amount: '2,00,000', status: 'Pending' }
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
                    label: 'Loan Collection',
                    data: [50000, 60000, 55000, 70000, 80000, 75000, 90000],
                    borderColor: documentStyle.getPropertyValue('--p-primary-500'),
                    tension: 0.4
                }
            ]
        };

        this.pieData = {
            labels: ['Grants', 'Loans'],
            datasets: [
                {
                    data: [65, 35],
                    backgroundColor: [documentStyle.getPropertyValue('--p-indigo-500'), documentStyle.getPropertyValue('--p-teal-500')]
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

    approve(approval: any) {
        approval.status = 'Approved';
        this.messageService.add({ severity: 'success', summary: 'Approved', detail: `Transaction ${approval.id} approved successfully!` });
    }

    reject(approval: any) {
        approval.status = 'Rejected';
        this.messageService.add({ severity: 'error', summary: 'Rejected', detail: `Transaction ${approval.id} rejected!` });
    }
}
