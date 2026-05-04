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
    selector: 'app-fund-collection',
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
            <!-- Collection Summary -->
            <div class="col-span-12 lg:col-span-4" *ngFor="let stat of collectionStats">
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

            <!-- Fund Collection Form -->
            <div class="col-span-12 lg:col-span-6">
                <div class="card p-4">
                    <div class="font-semibold text-xl mb-4">Record Fund Collection</div>

                    <div class="flex flex-col gap-3">
                        <label for="voName">VO Name</label>
                        <p-dropdown id="voName" [options]="voList" [(ngModel)]="fundCollection.voName" placeholder="Select VO" class="w-full"></p-dropdown>

                        <label for="loanName">Loan Name</label>
                        <p-dropdown id="loanName" [options]="loanList" [(ngModel)]="fundCollection.loanName" placeholder="Select Loan" class="w-full"></p-dropdown>

                        <label for="amount">Collected Amount</label>
                        <p-inputNumber id="amount" [(ngModel)]="fundCollection.amount" class="w-full" [min]="1" placeholder="Enter Amount"></p-inputNumber>

                        <label for="collectionDate">Collection Date</label>
                        <p-calendar id="collectionDate" [(ngModel)]="fundCollection.date" class="w-full" showIcon></p-calendar>

                        <label for="remarks">Remarks</label>
                        <p-textarea id="remarks" [(ngModel)]="fundCollection.remarks" class="w-full" rows="3"></p-textarea>
                    </div>

                    <div class="flex justify-end mt-4">
                        <p-button label="Cancel" icon="pi pi-times" class="p-button-text" (click)="resetForm()"></p-button>
                        <p-button label="Submit" icon="pi pi-check" class="p-button-primary ml-2" (click)="confirmFundCollection()"></p-button>
                    </div>
                </div>
            </div>

            <!-- Fund Collection History Table -->
            <div class="col-span-12">
                <div class="card p-4">
                    <div class="font-semibold text-xl mb-4">Fund Collection History</div>

                    <!-- Filters -->
                    <div class="flex flex-wrap gap-4 mb-4">
                        <p-inputText type="text" [(ngModel)]="searchText" placeholder="Search Collections" class="w-full md:w-1/3"></p-inputText>
                        <p-dropdown [options]="statusOptions" [(ngModel)]="selectedStatus" placeholder="Filter by Status" class="w-full md:w-1/3"></p-dropdown>
                    </div>

                    <p-table [value]="filteredCollections()" [paginator]="true" [rows]="5" responsiveLayout="scroll">
                        <ng-template pTemplate="header">
                            <tr>
                                <th>Collection ID</th>
                                <th>VO Name</th>
                                <th>Loan Name</th>
                                <th>Collected Amount</th>
                                <th>Date</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </ng-template>
                        <ng-template pTemplate="body" let-collection>
                            <tr>
                                <td>{{ collection.id }}</td>
                                <td>{{ collection.voName }}</td>
                                <td>{{ collection.loanName }}</td>
                                <td>Rs {{ collection.amount }}</td>
                                <td>{{ collection.date | date }}</td>
                                <td>
                                    <p-tag [value]="collection.status" [severity]="collection.status === 'Pending' ? 'warn' : 'success'"></p-tag>
                                </td>
                                <td>
                                    <p-button icon="pi pi-eye" class="p-button-sm p-button-secondary ml-2" (click)="viewCollection(collection)"></p-button>
                                </td>
                            </tr>
                        </ng-template>
                    </p-table>
                </div>
            </div>
        </div>
    `
})
export class FundCollectionComponent implements OnInit {
    confirmDialog: boolean = false;
    searchText: string = '';
    selectedStatus: string = '';

    fundCollection = {
        voName: '',
        loanName: '',
        amount: 0,
        date: new Date(),
        remarks: ''
    };

    collectionStats = [
        { label: 'Total EMI Collected Today', amount: 'Rs 10 Lakh', icon: 'pi pi-money-bill' },
        { label: 'Total Loan Repayments Collected', amount: 'Rs 15 Lakh', icon: 'pi pi-credit-card' },
        { label: 'Pending Collections', amount: 'Rs 5 Lakh', icon: 'pi pi-clock' }
    ];

    collections = [
        { id: 'COL001', voName: 'VO Group 1', loanName: 'Loan 1', amount: 25000, date: new Date(), status: 'Pending' },
        { id: 'COL002', voName: 'VO Group 2', loanName: 'Loan 2', amount: 50000, date: new Date(), status: 'Completed' }
    ];

    voList = [{ label: 'VO Group 1', value: 'VO Group 1' }, { label: 'VO Group 2', value: 'VO Group 2' }];
    loanList = [{ label: 'Loan 1', value: 'Loan 1' }, { label: 'Loan 2', value: 'Loan 2' }];

    statusOptions = [
        { label: 'All', value: '' },
        { label: 'Pending', value: 'Pending' },
        { label: 'Completed', value: 'Completed' }
    ];

    constructor(private messageService: MessageService) {}

    ngOnInit() {}

    confirmFundCollection() {
        this.confirmDialog = true;
    }

    resetForm() {
        this.fundCollection = { voName: '', loanName: '', amount: 0, date: new Date(), remarks: '' };
    }

    filteredCollections() {
        return this.collections.filter(collection =>
            (this.selectedStatus === '' || collection.status === this.selectedStatus) &&
            (this.searchText === '' || collection.id.includes(this.searchText) || collection.voName.includes(this.searchText))
        );
    }

    viewCollection(collection: any) {
        this.messageService.add({ severity: 'info', summary: 'Viewing Collection', detail: `Viewing collection ${collection.id}` });
    }
}
