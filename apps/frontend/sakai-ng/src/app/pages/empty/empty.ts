import { Component, OnInit } from '@angular/core';
import { StatsWidget } from '../dashboard/components/statswidget';
import { RecentSalesWidget } from '../dashboard/components/recentsaleswidget';

@Component({
    selector: 'app-empty',
    standalone: true,
    imports: [StatsWidget,RecentSalesWidget],
    template: ` <div class="grid grid-cols-12 gap-8">
            <app-stats-widget class="contents" />
            <div class="col-span-12 xl:col-span-6">
                <app-recent-sales-widget 
                    title="Money Distributed"
                    amountHeader="Amount Distributed"
                    [tableData]="moneyDistributedData" />
            </div>
            <div class="col-span-12 xl:col-span-6">
                <app-recent-sales-widget 
                    title="Money Received"
                    amountHeader="Amount Received"
                    [tableData]="moneyReceivedData" />
            </div>
        </div>`
})
export class Empty implements OnInit {
    moneyDistributedData = [
        { name: 'Arihant', amount: 102000 },
        { name: 'Rajesh', amount: 102000 },
        { name: 'Sumit', amount: 102000 },
        { name: 'Rakesh', amount: 102000 },
        { name: 'Hari OM', amount: 102000 },
        { name: 'Pankaj', amount: 102000 }
    ];

    moneyReceivedData = [
        { name: 'Arihant', amount: 10000 },
        { name: 'Rajesh', amount: 12000 },
        { name: 'Sumit', amount: 50000 },
        { name: 'Rakesh', amount: 10000 },
        { name: 'Hari OM', amount: 15637 },
        { name: 'Pankaj', amount: 98762 }
    ];

    ngOnInit() {
        // Simulating an API call with setTimeout
        setTimeout(() => {
            this.moneyDistributedData = [
                { name: 'Arihant', amount: 102000 },
                { name: 'Rajesh', amount: 102000 },
                { name: 'Sumit', amount: 102000 },
                { name: 'Rakesh', amount: 102000 },
                { name: 'Hari OM', amount: 102000 },
                { name: 'Pankaj', amount: 102000 }
            ];

            this.moneyReceivedData = [
                { name: 'Arihant', amount: 10000 },
                { name: 'Rajesh', amount: 12000 },
                { name: 'Sumit', amount: 50000 },
                { name: 'Rakesh', amount: 10000 },
                { name: 'Hari OM', amount: 15637 },
                { name: 'Pankaj', amount: 98762 } 
            ];
        }, 1000);
    }
}
