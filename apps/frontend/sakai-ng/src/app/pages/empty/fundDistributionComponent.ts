import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { DropdownModule } from 'primeng/dropdown';
import { InputNumberModule } from 'primeng/inputnumber';
import { CalendarModule } from 'primeng/calendar';
import { TextareaModule } from 'primeng/textarea';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { TagModule } from 'primeng/tag';

@Component({
    selector: 'app-fund-distribution',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ButtonModule,
        TableModule,
        DropdownModule,
        InputNumberModule,
        CalendarModule,
        TextareaModule,
        DialogModule,
        ToastModule,
        TagModule
    ],
    providers: [MessageService],
    template: `
        <p-toast></p-toast>

        <div class="grid grid-cols-12 gap-8">
            <!-- Fund Availability Summary -->
            <div class="col-span-12 lg:col-span-4" *ngFor="let stat of fundStats">
                <div class="card mb-0">
                    <div class="flex justify-between mb-4">
                        <div>
                            <span class="block text-muted-color font-medium mb-4">{{ stat.label }}</span>
                            <div class="text-surface-900 dark:text-surface-0 font-medium text-xl">{{ stat.amount }}</div>
                        </div>
                        <div class="flex items-center justify-center bg-blue-100 dark:bg-blue-400/10 rounded-border" style="width: 2.5rem; height: 2.5rem">
                            <i [class]="stat.icon + ' text-blue-500 !text-xl'"></i>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Fund Allocation Form -->
            <div class="col-span-12 lg:col-span-6">
                <div class="card p-4">
                    <div class="font-semibold text-xl mb-4">Allocate Funds to VO</div>

                    <div class="flex flex-col gap-3">
                        <label for="voName">VO Name</label>
                        <p-dropdown id="voName" [options]="voList" [(ngModel)]="fundAllocation.voName" placeholder="Select VO" class="w-full"></p-dropdown>

                        <label for="component">Component</label>
                        <p-dropdown id="component" [options]="components" [(ngModel)]="fundAllocation.component" placeholder="Select Component" class="w-full"></p-dropdown>

                        <label for="amount">Allocation Amount</label>
                        <p-inputNumber id="amount" [(ngModel)]="fundAllocation.amount" class="w-full" [min]="1" placeholder="Enter Amount"></p-inputNumber>

                        <label for="allocationDate">Allocation Date</label>
                        <p-calendar id="allocationDate" [(ngModel)]="fundAllocation.date" class="w-full" showIcon></p-calendar>

                        <label for="remarks">Remarks</label>
                        <p-textarea id="remarks" [(ngModel)]="fundAllocation.remarks" class="w-full" rows="3"></p-textarea>
                    </div>

                    <div class="flex justify-end mt-4">
                        <p-button label="Cancel" icon="pi pi-times" class="p-button-text" (click)="resetForm()"></p-button>
                        <p-button label="Submit" icon="pi pi-check" class="p-button-primary ml-2" (click)="confirmFundAllocation()"></p-button>
                    </div>
                </div>
            </div>

            <!-- Fund Allocation History Table -->
            <div class="col-span-12">
                <div class="card p-4">
                    <div class="font-semibold text-xl mb-4">Fund Allocation History</div>

                    <!-- Filters -->
                    <div class="flex flex-wrap gap-4 mb-4">
                        <p-inputText type="text" [(ngModel)]="searchText" placeholder="Search Allocations" class="w-full md:w-1/3"></p-inputText>
                        <p-dropdown [options]="statusOptions" [(ngModel)]="selectedStatus" placeholder="Filter by Status" class="w-full md:w-1/3"></p-dropdown>
                    </div>

                    <p-table [value]="filteredAllocations()" [paginator]="true" [rows]="5" responsiveLayout="scroll">
                        <ng-template pTemplate="header">
                            <tr>
                                <th>Allocation ID</th>
                                <th>VO Name</th>
                                <th>Component</th>
                                <th>Amount</th>
                                <th>Date</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </ng-template>
                        <ng-template pTemplate="body" let-allocation>
                            <tr>
                                <td>{{ allocation.id }}</td>
                                <td>{{ allocation.voName }}</td>
                                <td>{{ allocation.component }}</td>
                                <td>Rs {{ allocation.amount }}</td>
                                <td>{{ allocation.date | date }}</td>
                                <td>
                                    <p-tag [value]="allocation.status" [severity]="allocation.status === 'Pending' ? 'warn' : allocation.status === 'Approved' ? 'success' : 'danger'"></p-tag>
                                </td>
                                <td>
                                    <p-button icon="pi pi-eye" class="p-button-sm p-button-secondary ml-2" (click)="viewAllocation(allocation)"></p-button>
                                </td>
                            </tr>
                        </ng-template>
                    </p-table>
                </div>
            </div>
        </div>
    `
})
export class FundDistributionComponent implements OnInit {
    confirmDialog: boolean = false;
    searchText: string = '';
    selectedStatus: string = '';

    fundAllocation = {
        voName: '',
        component: '',
        amount: 0,
        date: new Date(),
        remarks: ''
    };

    fundStats = [
        { label: 'Available Grant Funds', amount: 'Rs 5 Cr', icon: 'pi pi-money-bill' },
        { label: 'Available Loan Funds', amount: 'Rs 8 Cr', icon: 'pi pi-credit-card' },
        { label: 'Recently Allocated', amount: 'Rs 50 Lakh', icon: 'pi pi-wallet' }
    ];

    allocations = [
        { id: 'ALLOC001', voName: 'VO Group 1', component: 'Grant', amount: 50000, date: new Date(), status: 'Pending' },
        { id: 'ALLOC002', voName: 'VO Group 2', component: 'Loan', amount: 75000, date: new Date(), status: 'Approved' }
    ];

    voList = [{ label: 'VO Group 1', value: 'VO Group 1' }, { label: 'VO Group 2', value: 'VO Group 2' }];
    components = [{ label: 'Grant', value: 'Grant' }, { label: 'Loan', value: 'Loan' }];

    statusOptions = [
        { label: 'All', value: '' },
        { label: 'Pending', value: 'Pending' },
        { label: 'Approved', value: 'Approved' },
        { label: 'Rejected', value: 'Rejected' }
    ];

    constructor(private messageService: MessageService) {}

    ngOnInit() {}

    confirmFundAllocation() {
        this.confirmDialog = true;
    }

    submitFundAllocation() {
        this.messageService.add({ severity: 'success', summary: 'Fund Allocated', detail: 'The fund has been allocated successfully!' });
        this.confirmDialog = false;
        this.resetForm();
    }

    resetForm() {
        this.fundAllocation = { voName: '', component: '', amount: 0, date: new Date(), remarks: '' };
    }

    filteredAllocations() {
        return this.allocations.filter(allocation =>
            (this.selectedStatus === '' || allocation.status === this.selectedStatus) &&
            (this.searchText === '' || allocation.id.includes(this.searchText) || allocation.voName.includes(this.searchText))
        );
    }

    viewAllocation(allocation: any) {
        this.messageService.add({ severity: 'info', summary: 'Viewing Allocation', detail: `Viewing allocation ${allocation.id}` });
    }
}
