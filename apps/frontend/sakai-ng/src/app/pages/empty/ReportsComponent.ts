import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { CalendarModule } from 'primeng/calendar';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { TagModule } from 'primeng/tag';

@Component({
    selector: 'app-reports',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ButtonModule,
        TableModule,
        DropdownModule,
        InputTextModule,
        DialogModule,
        CalendarModule,
        ToastModule,
        TagModule
    ],
    providers: [MessageService],
    template: `
        <p-toast></p-toast>

        <div class="grid grid-cols-12 gap-8">
            <!-- Reports Summary -->
            <div class="col-span-12 lg:col-span-4" *ngFor="let stat of reportStats">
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

            <!-- Report Generation Form -->
            <div class="col-span-12 lg:col-span-6">
                <div class="card p-4">
                    <div class="font-semibold text-xl mb-4">Generate Reports</div>

                    <div class="flex flex-col gap-3">
                        <label for="reportType">Report Type</label>
                        <p-dropdown id="reportType" [options]="reportTypes" [(ngModel)]="selectedReportType" placeholder="Select Report Type" class="w-full"></p-dropdown>

                        <label for="dateRange">Date Range</label>
                        <p-calendar id="dateRange" [(ngModel)]="selectedDateRange" selectionMode="range" class="w-full"></p-calendar>

                        <label for="voName">VO Name (Optional)</label>
                        <p-dropdown id="voName" [options]="voList" [(ngModel)]="selectedVO" placeholder="Select VO" class="w-full"></p-dropdown>

                        <p-button label="Generate Report" icon="pi pi-file" class="p-button-primary mt-4" (click)="generateReport()"></p-button>
                    </div>
                </div>
            </div>

            <!-- Generated Reports Table -->
            <div class="col-span-12">
                <div class="card p-4">
                    <div class="font-semibold text-xl mb-4">Generated Reports</div>

                    <!-- Filters -->
                    <div class="flex flex-wrap gap-4 mb-4">
                        <p-inputText type="text" [(ngModel)]="searchText" placeholder="Search Reports" class="w-full md:w-1/3"></p-inputText>
                        <p-dropdown [options]="reportTypes" [(ngModel)]="selectedFilterType" placeholder="Filter by Report Type" class="w-full md:w-1/3"></p-dropdown>
                    </div>

                    <p-table [value]="filteredReports()" [paginator]="true" [rows]="5" responsiveLayout="scroll">
                        <ng-template pTemplate="header">
                            <tr>
                                <th>Report ID</th>
                                <th>Report Type</th>
                                <th>Date Range</th>
                                <th>Generated On</th>
                                <th>Actions</th>
                            </tr>
                        </ng-template>
                        <ng-template pTemplate="body" let-report>
                            <tr>
                                <td>{{ report.id }}</td>
                                <td>{{ report.type }}</td>
                                <td>{{ report.dateRange }}</td>
                                <td>{{ report.generatedOn | date }}</td>
                                <td>
                                    <p-button icon="pi pi-eye" class="p-button-sm p-button-secondary ml-2" (click)="viewReport(report)"></p-button>
                                    <p-button icon="pi pi-file-excel" class="p-button-sm p-button-success ml-2" (click)="downloadReport(report, 'csv')"></p-button>
                                    <p-button icon="pi pi-file-pdf" class="p-button-sm p-button-danger ml-2" (click)="downloadReport(report, 'pdf')"></p-button>
                                </td>
                            </tr>
                        </ng-template>
                    </p-table>
                </div>
            </div>
        </div>

        <!-- Report Details Dialog -->
        <p-dialog header="Report Details" [(visible)]="reportDialog" [breakpoints]="{ '960px': '75vw' }" [style]="{ width: '40vw' }" [modal]="true">
            <p><strong>Report ID:</strong> {{ selectedReport?.id }}</p>
            <p><strong>Report Type:</strong> {{ selectedReport?.type }}</p>
            <p><strong>Date Range:</strong> {{ selectedReport?.dateRange }}</p>
            <p><strong>Generated On:</strong> {{ selectedReport?.generatedOn | date }}</p>

            <ng-template #footer>
                <p-button label="Close" icon="pi pi-times" class="p-button-text" (click)="reportDialog = false"></p-button>
            </ng-template>
        </p-dialog>
    `
})
export class ReportsComponent implements OnInit {
    reportDialog: boolean = false;
    searchText: string = '';
    selectedReportType: string = '';
    selectedDateRange: any = '';
    selectedVO: string = '';
    selectedFilterType: string = '';

    selectedReport: any = null;

    reports = [
        { id: 'REP001', type: 'Fund Distribution', dateRange: '01 Jan - 31 Jan', generatedOn: new Date() },
        { id: 'REP002', type: 'Loan Collection', dateRange: '01 Feb - 28 Feb', generatedOn: new Date() }
    ];

    reportStats = [
        { label: 'Total Reports Generated Today', count: '20', icon: 'pi pi-file' },
        { label: 'Most Downloaded Report', count: 'Fund Distribution', icon: 'pi pi-download' }
    ];

    reportTypes = [
        { label: 'Fund Distribution', value: 'Fund Distribution' },
        { label: 'Loan Collection', value: 'Loan Collection' }
    ];

    voList = [{ label: 'VO Group 1', value: 'VO Group 1' }, { label: 'VO Group 2', value: 'VO Group 2' }];

    constructor(private messageService: MessageService) {}

    ngOnInit() {}

    generateReport() {
        this.messageService.add({ severity: 'success', summary: 'Report Generated', detail: 'Your report has been successfully generated.' });
    }

    filteredReports() {
        return this.reports.filter(report =>
            (this.selectedFilterType === '' || report.type === this.selectedFilterType) &&
            (this.searchText === '' || report.id.includes(this.searchText) || report.type.includes(this.searchText))
        );
    }

    viewReport(report: any) {
        this.selectedReport = report;
        this.reportDialog = true;
    }

    downloadReport(report: any, format: string) {
        this.messageService.add({ severity: 'info', summary: 'Download Started', detail: `Downloading ${report.type} report as ${format.toUpperCase()}.` });
    }
}
