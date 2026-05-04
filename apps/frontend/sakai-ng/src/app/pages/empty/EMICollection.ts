import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { FormsModule } from '@angular/forms';
import { CalendarModule } from 'primeng/calendar';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';

@Component({
    selector: 'app-eMICollection',
    standalone: true,
    imports: [CommonModule, TableModule, ButtonModule, FormsModule, CalendarModule, InputTextModule, IconFieldModule, InputIconModule],
    template: `
        <div class="card">
            <div class="flex justify-between items-center mb-4">
                <div class="font-semibold text-xl">EMI Collection Data</div>

                <!-- Collect EMI Button -->
                <p-button label="Collect EMI" icon="pi pi-bookmark"></p-button>
            </div>

            <!-- Search Filter & Clear Button -->
            <div class="flex justify-between items-center mb-4">
            <button pButton label="Clear" class="p-button-outlined" icon="pi pi-filter-slash" (click)="clear(dt)"></button>
                <p-iconfield iconPosition="left" class="ml-auto">
                            <p-inputicon>
                                <i class="pi pi-search"></i>
                            </p-inputicon>
                    <input #filterInput pInputText type="text" (input)="onGlobalFilter(dt, filterInput.value)" placeholder="Search keyword" />
                </p-iconfield>
                
            </div>

            <!-- Table with Date & Global Filters -->
            <p-table
                #dt
                [value]="emiData"
                dataKey="name"
                [paginator]="true"
                [rows]="5"
                [rowsPerPageOptions]="[5, 10, 15]"
                [showGridlines]="true"
                [globalFilterFields]="['name', 'date', 'mode']"
                responsiveLayout="scroll"
            >
                <!-- Table Header -->
                <ng-template pTemplate="header">
                    <tr>
                        <th>S No.</th>
                        <th>Name</th>
                        <th>Amount Disbursed</th>
                        <th>Last EMI Paid</th>
                        <th style="min-width: 12rem;">
                            <div class="flex justify-between items-center">
                                Date
                                <p-columnFilter type="date" field="date" display="menu" placeholder="Select Date"></p-columnFilter>
                            </div>
                        </th>
                        <th>Mode</th>
                        <th>View</th>
                    </tr>
                </ng-template>

                <!-- Table Body -->
                <ng-template pTemplate="body" let-item let-i="rowIndex">
                    <tr>
                        <td>{{ i + 1 }}</td>
                        <td>{{ item.name }}</td>
                        <td>{{ item.amount | number:'1.0-0' }}</td>
                        <td>{{ item.lastEmiPaid | number:'1.0-0' }}</td>
                        <td>{{ item.date }}</td>
                        <td>{{ item.mode }}</td>
                        <td><a href="#" class="text-blue-500">View</a></td>
                    </tr>
                </ng-template>
            </p-table>
        </div>
    `
})
export class EMICollection implements OnInit {
    @ViewChild('filterInput') filterInput!: ElementRef;  // Correctly reference the input field

    emiData = [
        { name: 'Arihant', amount: 1000000, lastEmiPaid: 28000, date: '2024-06-22', mode: 'Cash' },
        { name: 'Sumit', amount: 1000000, lastEmiPaid: 28000, date: '2024-05-22', mode: 'Cash' },
        { name: 'Aman', amount: 1000000, lastEmiPaid: 28000, date: '2024-03-22', mode: 'Cash' },
        { name: 'Rahul', amount: 1000000, lastEmiPaid: 28000, date: '2024-02-22', mode: 'Cash' },
        { name: 'Harsh', amount: 1000000, lastEmiPaid: 28000, date: '2024-01-22', mode: 'Cash' },
        { name: 'Pallavi', amount: 1000000, lastEmiPaid: 28000, date: '2024-07-22', mode: 'Cash' }
    ];

    ngOnInit() {}

    // Global Filter Function
    onGlobalFilter(table: any, filterValue: string) {
        table.filterGlobal(filterValue, 'contains');
    }

    // Clear Filter Function
    clear(table: any) {
        table.clear();
        if (this.filterInput) {
            this.filterInput.nativeElement.value = '';  // Corrected way to reset input field
        }
    }
}
