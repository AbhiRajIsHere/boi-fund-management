import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { PaginatorModule } from 'primeng/paginator';

@Component({
    standalone: true,
    selector: 'app-recent-sales-widget',
    imports: [CommonModule, TableModule, PaginatorModule],
    template: `
        <div class="card !mb-8">
            <div class="font-semibold text-xl mb-4">{{ title }}</div>
            <p-table 
                [value]="tableData" 
                [paginator]="true" 
                [rows]="5" 
                [rowsPerPageOptions]="[5, 10, 15]" 
                responsiveLayout="scroll">
                
                <ng-template pTemplate="header">
                    <tr>
                        <th pSortableColumn="name">Name <p-sortIcon field="name"></p-sortIcon></th>
                        <th pSortableColumn="amount">{{ amountHeader }} <p-sortIcon field="amount"></p-sortIcon></th>
                    </tr>
                </ng-template>

                <ng-template pTemplate="body" let-item>
                    <tr>
                        <td>{{ item.name }}</td>
                        <td>Rs {{ item.amount }}</td>
                    </tr>
                </ng-template>
            </p-table>
        </div>
    `
})
export class RecentSalesWidget implements OnInit {
    @Input() title: string = 'Recent Sales';
    @Input() amountHeader: string = 'Amount';
    @Input() tableData: { name: string; amount: number }[] = [];

    ngOnInit() {}
}
