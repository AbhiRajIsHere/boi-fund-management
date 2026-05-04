import { Component, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputMaskModule } from 'primeng/inputmask';
import { PasswordModule } from 'primeng/password';
import { DropdownModule } from 'primeng/dropdown';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { MessageService, TreeNode } from 'primeng/api';
import { FluidModule } from 'primeng/fluid';
import { DatePickerModule } from 'primeng/datepicker';
import { HttpClient } from '@angular/common/http';
import { Table, TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { TabPanel, TabPanels, TabsModule } from 'primeng/tabs';
import { Panel } from 'primeng/panel';
import { TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { NodeService } from '../service/node.service';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';

import { environment } from '../../../environments/environment';
import { AppConfigService } from '../../core/services/app-config.service';
 // Import InputTextareaModule
interface DropdownOption {
    label: string;
    value: any;
}

@Component({
    selector: 'app-add-clf',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ButtonModule,
        InputTextModule,
        InputMaskModule,
        PasswordModule,
        DropdownModule,
        DialogModule,
        ToastModule,
        FluidModule,
        DatePickerModule,
        TableModule,
        TagModule,
        TabPanels,
        TabPanel,
        Panel,
        TabsModule,
        TreeModule,
        TreeTableModule,
        IconFieldModule,
        InputIconModule,
         // Add InputTextareaModule here
    ],
    providers: [MessageService],
    template: `
        <!-- ✅ New CLF Button + Dialog -->
<div class="col-span-12 flex justify-start mb-4">
  <p-button label="New CLF" icon="pi pi-plus" class="p-button-success" (click)="showNewClfDialog()"></p-button>
</div>

<!-- ✅ CLF Table -->
<div class="col-span-12">
  <div class="card p-4">
  <div class="font-semibold text-xl mb-4">CLF Details </div>

  <!-- 🔍 Global Search & Clear -->
  <div class="flex justify-between items-center mb-3">
    <button pButton label="Clear" icon="pi pi-filter-slash" class="p-button-outlined" (click)="clear(table)"></button>
    <p-iconfield iconPosition="left" class="ml-auto">
      <p-inputicon>
        <i class="pi pi-search"></i>
      </p-inputicon>
      <input #filterInput pInputText type="text" (input)="onGlobalFilter(table, $event)" placeholder="Search keyword" />
    </p-iconfield>
  </div>

  <p-table #table [value]="clfs" [paginator]="true" [rows]="5" responsiveLayout="scroll"
           [showGridlines]="true" [globalFilterFields]="['clf_name', 'clf_code', 'contact_person_name', 'bank_name', 'branch_name', 'bank_account_number', 'account_category', 'account_type', 'activation_status']">

    <ng-template pTemplate="header">
      <tr>
        <th>
          <div class="flex justify-between items-center">
            CLF Name
            <p-columnFilter field="clf_name" display="menu" placeholder="Search Name"></p-columnFilter>
          </div>
        </th>
        <th>
            <div class="flex justify-between items-center">
              CLF Code
              <p-columnFilter field="clf_code" display="menu" placeholder="Search Code"></p-columnFilter>
            </div>
          </th>
          
        <th>
          <div class="flex justify-between items-center">
            Contact Person
            <p-columnFilter field="contact_person_name" display="menu" placeholder="Search Person"></p-columnFilter>
          </div>
        </th>
        <th>
          <div class="flex justify-between items-center">
            Contact No
            <p-columnFilter field="contact_number" display="menu" placeholder="Search Contact"></p-columnFilter>
          </div>
        </th>
        <th>
          <div class="flex justify-between items-center">
            Email
            <p-columnFilter field="email" display="menu" placeholder="Search Email"></p-columnFilter></div
          >
        </th>
        <th>
          <div class="flex justify-between items-center">
            Bank
            <p-columnFilter field="bank_name" display="menu" placeholder="Search Bank"></p-columnFilter>
          </div>
        </th>
        <th>
            <div class="flex justify-between items-center">
              Branch
              <p-columnFilter field="branch_name" display="menu" placeholder="Search Branch"></p-columnFilter>
            </div>
          </th>
        <th>
          <div class="flex justify-between items-center">
            Account
            <p-columnFilter field="bank_account_number" display="menu" placeholder="Search Account"></p-columnFilter>
          </div>
        </th>
        <th>
          <div class="flex justify-between items-center">
            IFSC
            <p-columnFilter field="ifsc_code" display="menu" placeholder="Search IFSC"></p-columnFilter>
          </div>
        </th>
         <th>
            <div class="flex justify-between items-center">
              Account Category
              <p-columnFilter field="account_category" display="menu" placeholder="Search Category"></p-columnFilter>
            </div>
          </th>
        <th>
          <div class="flex justify-between items-center">
            Account Type
            <p-columnFilter field="account_type" display="menu" placeholder="Search Type"></p-columnFilter>
            </div>
          </th>
        <th>
          <div class="flex justify-between items-center">
            Status
            <p-columnFilter field="activation_status" display="menu" placeholder="Status"></p-columnFilter>
          </div>
        </th>
        <th>Actions</th>
      </tr>
    </ng-template>

    <ng-template pTemplate="body" let-clf>
      <tr>
        <td>{{ clf.clf_name }}</td>
          <td>{{ clf.clf_code }}</td> <!-- ADDED   -->
          <td>{{ clf.contact_person_name }}</td>
          <td>{{ clf.contact_number }}</td>
          <td>{{ clf.email }}</td>
          

          <td>{{ clf.bank_name }}</td>
          <td>{{ clf.branch_name }}</td> <!-- ADDED -->
          <td>{{ clf.bank_account_number }}</td>
          <td>{{ clf.ifsc_code }}</td>
          <td>{{ clf.account_category }}</td> <!-- CHANGED from account_type -->
          <td>{{ clf.account_type }}</td> <!-- NEW -->
          <td>
          <p-tag [value]="clf.activation_status" [severity]="clf.activation_status === 'Active' ? 'success' : 'warn'"></p-tag>
        </td>
        <td>
          <p-button icon="pi pi-eye" class="p-button-sm" (click)="viewClfDetails(clf)"></p-button>
        </td>
      </tr>
    </ng-template>

  </p-table>
</div>


<!-- 📋 VO Details Dialog -->
<p-dialog 
  header="CLF Details" 
  [(visible)]="voDialogVisible" 
  [modal]="true" 
  [style]="{ width: '50vw' }" 
  [breakpoints]="{ '960px': '90vw' }"
>
  <div class="card">
    <p-tabs [(value)]="activeTab">
      <p-tablist>
        <p-tab value="0">Mapped VOs</p-tab>
        <p-tab value="1">CLF-VO Tree</p-tab>
      </p-tablist>
      <p-tabpanels>
        <p-tabpanel value="0">
          <div *ngIf="mappedVoNames.length > 0; else noVos">
            <ng-container *ngFor="let voName of mappedVoNames; index as i">
              <p-panel [header]="'VO ' + (i + 1)" [toggleable]="true" class="mb-3">
                <p><strong>VO Name:</strong> {{ voName }}</p>
              </p-panel>
            </ng-container>
          </div>
          <ng-template #noVos>
            <p>No VOs mapped to this CLF.</p>
          </ng-template>
        </p-tabpanel>
        <p-tabpanel value="1">
    <p-treetable [value]="clfTree" [columns]="cols" dataKey="key" [tableStyle]="{ 'min-width': '50rem' }">
      <ng-template pTemplate="header" let-columns>
        <tr>
          <th *ngFor="let col of columns">{{ col.header }}</th>
        </tr>
      </ng-template>
      <ng-template pTemplate="body" let-rowNode let-rowData="rowData" let-columns="columns">
        <tr [ttRow]="rowNode">
          <td *ngFor="let col of columns; let i = index">
            <p-treeTableToggler [rowNode]="rowNode" *ngIf="i === 0" />
            {{ rowData[col.field] }}
          </td>
        </tr>
      </ng-template>
    </p-treetable>
  </p-tabpanel>
      </p-tabpanels>
    </p-tabs>
  </div>
</p-dialog>



<!-- ✅ Dialog for Add New CLF -->
<p-dialog header="Add New CLF" [(visible)]="clfDialogVisible" [modal]="true" [style]="{ width: '50vw' }" [breakpoints]="{ '960px': '90vw' }">
  <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
  <!-- CLF Details Form Column -->
  <div class="card flex flex-col gap-4 p-4">
    <div class="font-semibold text-xl">Add New CLF</div>
    
    <!-- Name of CLF -->
    <div class="flex flex-col gap-2">
      <label for="clfName">Name of CLF</label>
      <input pInputText id="clfName" [(ngModel)]="clf.name" class="w-full" required />
    </div>

    <!-- CLF Code -->
      <div class="flex flex-col gap-2">
        <label for="clfCode">CLF Code</label>
        <input pInputText id="clfCode" [(ngModel)]="clf.clfCode" class="w-full" 
               required minlength="12" maxlength="12" pattern="[0-9]*" 
               title="CLF Code must be exactly 12 digits and numeric." />
      </div>
    
    <!-- Date of Creation -->
    <div class="flex flex-col gap-2">
      <label for="creationDate">Date of Creation</label>
      <p-datepicker [showIcon]="true" [showButtonBar]="true" id="creationDate" [(ngModel)]="clf.creationDate" class="w-full" dateFormat="yy-mm-dd" required></p-datepicker>
    </div>
    
    <!-- Address -->
<div class="flex flex-col gap-4">
                    <div class="flex flex-col gap-2">
                        <label for="address_line1">Address Line 1</label>
                        <input pInputText id="address_line1" [(ngModel)]="clf.address_line1" />
                    </div>
                    <div class="flex flex-col gap-2">
                        <label for="address_line2">Address Line 2</label>
                        <input pInputText id="address_line2" [(ngModel)]="clf.address_line2" />
                    </div>
                    <div class="flex flex-col gap-2">
                        <label for="state_id">State <span class="text-red-500">*</span></label>
                        <p-dropdown id="state_id" [options]="states" [(ngModel)]="clf.state_id" placeholder="Select a State"
                                    (onChange)="onStateChange($event)" filter="true" filterBy="label" [showClear]="true"></p-dropdown>
                    </div>
                    <div class="flex flex-col gap-2">
                        <label for="city_id">City <span class="text-red-500">*</span></label>
                        <p-dropdown id="city_id" [options]="cities" [(ngModel)]="clf.city_id" placeholder="Select a City"
                                    [disabled]="!clf.state_id" filter="true" filterBy="label" [showClear]="true"></p-dropdown>
                    </div>
                    <div class="flex flex-col gap-2">
                        <label for="pincode">Pincode <span class="text-red-500">*</span></label>
                        <input pInputText id="pincode" [(ngModel)]="clf.pincode" maxlength="6" pattern="[0-9]*" />
                    </div>
                </div>



    
    
    
    <!-- POC: Person Name -->
    <div class="flex flex-col gap-2">
      <label for="pocName">POC: Person Name</label>
      <input pInputText id="pocName" [(ngModel)]="clf.pocName" class="w-full" required />
    </div>
    
    <!-- Contact No -->
    <div class="flex flex-col gap-2">
      <label for="contactNo">Contact No</label>
      <p-inputMask id="contactNo" mask="9999999999" [(ngModel)]="clf.contactNo" class="w-full" required></p-inputMask>
    </div>
    
    <!-- Email ID -->
    <div class="flex flex-col gap-2">
      <label for="email">Email ID</label>
      <input pInputText id="email" [(ngModel)]="clf.email" class="w-full" required />
    </div>
    
    <!-- Bank Name -->
    <div class="flex flex-col gap-2">
      <label for="bankName">Bank Name</label>
      <input pInputText id="bankName" [(ngModel)]="clf.bankName" class="w-full" readonly required />
    </div>

    <!-- Branch Name -->
      <div class="flex flex-col gap-2">
        <label for="branchName">Branch Name</label>
        <input pInputText id="branchName" [(ngModel)]="clf.branchName" class="w-full" required />
      </div>
    
    <!-- Bank Account Number -->
    <div class="flex flex-col gap-2">
      <label for="bankAccountNumber">Bank Account Number</label>
      <input pInputText id="bankAccountNumber" [(ngModel)]="clf.bankAccountNumber" class="w-full" required />
    </div>
    
    <!-- Account Category -->
      <div class="flex flex-col gap-2">
        <label for="accountCategory">Account Category</label>
        <p-dropdown id="accountCategory" [options]="accountCategoryOptions" optionLabel="name" optionValue="id" [(ngModel)]="clf.accountCategory" class="w-full" placeholder="Select Account Category"></p-dropdown>
      </div>

    <!-- Account Type -->
      <div class="flex flex-col gap-2">
        <label for="accountType">Account Type</label>
        <p-dropdown id="accountType" [options]="accountTypeOptions" [(ngModel)]="clf.accountType" class="w-full" placeholder="Select Account Type"></p-dropdown>
      </div>

    <!-- IFSC Code -->
    <div class="flex flex-col gap-2">
      <label for="ifscCode">IFSC Code</label>
      <input pInputText id="ifscCode" [(ngModel)]="clf.ifscCode" class="w-full" required />
    </div>
    
    <!-- Activation Status REMOVED FROM FORM -->
    
    <!-- Action Buttons -->
    <div class="flex justify-end mt-4">
      <p-button *ngIf="!isEditing" label="Add CLF" icon="pi pi-plus" class="p-button-primary" (click)="saveClf()"></p-button>
      <p-button *ngIf="isEditing" label="Save" icon="pi pi-check" class="p-button-primary ml-2" (click)="saveClf()"></p-button>
      <p-button *ngIf="isEditing" label="Cancel" icon="pi pi-times" class="p-button-text ml-2" (click)="cancelEdit()"></p-button>
    </div>
  </div>
</div>

</p-dialog>
    `,
})
export class AddClfComponent implements OnInit {

    activeTab: string = '0';

    accountCategoryOptions: any[] = [];

    accountTypeOptions = [
        { label: 'Savings', value: 'Savings' },
        { label: 'Current', value: 'Current' }
    ];



     states: DropdownOption[] = [];
    cities: DropdownOption[] = [];

    private apiUrl = AppConfigService.config.apiUrl;

    isEditing: boolean = false;

    ngOnInit(): void {
      this.loadAccountCategories();
      this.loadStates();
        this.loadClfDetails();
        this.resetForm(); // Initialize form with default values including fixed bank name
    }

    // Model for CLF details
    clf: any = {
        name: '', // Changed from clf_name to name for consistency with form binding
        clfCode: '',
        creationDate: new Date(), // Initialize with a date
        address: '',
        pocName: '', // Changed from contact_person_name to pocName
        contactNo: '', // Changed from contact_number to contactNo
        email: '',
        bankName: 'Bank Of India', // Fixed value
        branchName: '',
        bankAccountNumber: '',
        accountCategory: null, // NEW - renamed from accountType
        accountType: null, // NEW - for Savings/Current
        ifscCode: '',
        // activationStatus is removed from the form model
    };

     loadAccountCategories(): void {
    console.log("Starting to load Account Categories...");

    this.http.get<any>(`${this.apiUrl}/AccountCategories`).subscribe({
        next: (data) => {
            console.log("Received RAW data for Account Categories:", data);

            const categoriesArray = data?.$values || [];

            if (Array.isArray(categoriesArray)) {
                this.accountCategoryOptions = categoriesArray;
                console.log("Successfully loaded Account Categories:", this.accountCategoryOptions);
            } else {
                console.error("Error: The '$values' property for Account Categories was not an array!", data);
            }
        },
        error: (err) => this.handleError('Failed to load account categories.', err)
    });
}

     loadStates(): void {
    console.log("Starting to load States...");

    this.http.get<any>(`${this.apiUrl}/States`).subscribe({
        next: (data) => {
            console.log("Received RAW data for States from API:", data); // You will see the {$id, $values} structure here

            // ✅ THE FIX: Extract the array from the '$values' property.
            // Use optional chaining (?.) and provide a default empty array (|| []) for safety.
            const statesArray = data?.$values || [];

            if (Array.isArray(statesArray)) {
                this.states = statesArray.map((state: any) => ({ 
                    label: state.state_name, 
                    value: state.state_id 
                }));
                console.log("Successfully mapped States for dropdown:", this.states);
            } else {
                console.error("Error: The '$values' property for States was not an array!", data);
            }
        },
        error: (err) => this.handleError('Failed to load states.', err)
    });
}

loadCities(stateId: number): void {
    console.log(`Starting to load Cities for State ID: ${stateId}`);

    this.http.get<any>(`${this.apiUrl}/Cities/byState/${stateId}`).subscribe({
        next: (data) => {
            console.log("Received RAW data for Cities from API:", data);

            // ✅ THE FIX: Also apply the logic here for the cities call.
            const citiesArray = data?.$values || [];
            
            if (Array.isArray(citiesArray)) {
                this.cities = citiesArray.map((city: any) => ({ 
                    label: city.city_name, 
                    value: city.city_id 
                }));
                console.log("Successfully mapped Cities for dropdown:", this.cities);
            } else {
                console.error("Error: The '$values' property for Cities was not an array!", data);
            }
        },
        error: (err) => this.handleError('Failed to load cities.', err)
    });
}

    clfDialogVisible: boolean = false; // Controls visibility of the dialog
    clfs: any[] = [];                  // Stores list of CLF records

    loadClfDetails(): void {
    console.log("Starting to load CLF Details..."); // DEBUG

    this.http.get<any>(`${this.apiUrl}/ClfDetails`).subscribe({ // Changed to <any> for flexibility
        next: (data) => {
            // Log the raw response from the server. This is the most important step!
            console.log("Received RAW data from /ClfDetails API:", data); // DEBUG
            
            // ✅ THE FIX:
            // Check the console. The actual array is inside the '$values' property.
            // We must access data.$values before we can map it.
            const clfArray = data.$values; 

            if (Array.isArray(clfArray)) {
                this.clfs = clfArray.map(clf => ({
                    ...clf,
                    fullAddress: this.formatAddress(clf),
                }));
                console.log("Successfully mapped CLF data for the table:", this.clfs); // DEBUG
            } else {
                console.error("Error: The '$values' property is not an array!", data);
                this.handleError("Failed to parse CLF details.", { message: "Invalid data structure from server." });
            }
        },
        error: (err) => {
            this.handleError('Failed to load CLF details.', err);
        }
    });
}

    constructor(private http: HttpClient, private messageService: MessageService) { }

    activationStatusOptions = [ // Still needed for the table filter
        { label: 'Active', value: 'Active' },
        { label: 'Inactive', value: 'Inactive' }
    ];

    voDialogVisible: boolean = false;
    mappedVoNames: string[] = [];

    // put this inside your component (top of class) or in a small util file
private asArray<T = any>(res: any): T[] {
  return Array.isArray(res) ? res : (res?.$values ?? []);
}


    viewClfDetails(clf: any): void {
  this.activeTab = '0';
  const clfId = clf.clf_id;

  this.http.get<any>(`${this.apiUrl}/ClfVoMappings`).subscribe({
    next: (rawMappings) => {
      const mappings = this.asArray<any>(rawMappings);

      const voIds = mappings
        .filter(m => m.clf_id === clfId && !m.is_deleted)
        .map(m => m.vo_id);

      this.http.get<any>(`${this.apiUrl}/VoDetails`).subscribe({
        next: (rawVos) => {
          const voDetails = this.asArray<any>(rawVos);

          this.mappedVoNames = voDetails
            .filter(vo => voIds.includes(vo.vo_id) && !vo.is_deleted)
            .map(vo => vo.vo_name);

          this.loadClfVoTree(clfId);
          this.voDialogVisible = true;
        },
        error: () => {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load VO details.' });
        }
      });
    },
    error: () => {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load CLF-VO mappings.' });
    }
  });
}


    showNewClfDialog(): void {
      this.resetForm(); // Ensure form is clear and bank name is set
      this.isEditing = false;
      this.clfDialogVisible = true;
    }


    saveClf(): void {
        // Simple client-side validation for CLF Code (length and numeric)
        if (this.clf.clfCode.length !== 12 || !/^[0-9]*$/.test(this.clf.clfCode)) {
            this.messageService.add({
                severity: 'error',
                summary: 'Validation Error',
                detail: 'CLF Code must be exactly 12 digits and numeric.'
            });
            return; // Stop the save process
        }

        const payload = {
            clf_name: this.clf.name,
            clf_code: this.clf.clfCode,
            address_line1: this.clf.address_line1,
            address_line2: this.clf.address_line2,
            state_id: this.clf.state_id,
            city_id: this.clf.city_id,
            pincode: this.clf.pincode,
            contact_person_name: this.clf.pocName,
            contact_number: this.clf.contactNo,
            email: this.clf.email,
            bank_name: this.clf.bankName,
            branch_name: this.clf.branchName,
            bank_account_number: this.clf.bankAccountNumber,
            account_category: this.clf.accountCategory,
            account_type: this.clf.accountType,
            ifsc_code: this.clf.ifscCode,
            activation_status: 'Active', // Default to 'Active' as per requirement
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            is_deleted: false
        };

        this.http.post(`${this.apiUrl}/ClfDetails`, payload).subscribe({
            next: () => {
                this.messageService.add({
                    severity: 'success',
                    summary: 'Success',
                    detail: 'CLF added successfully.'
                });
                this.resetForm();
                this.clfDialogVisible = false;      // ✅ Close the dialog
                this.loadClfDetails();              // ✅ Reload CLF table/grid
            },
            error: (err) => {
                if (err.error instanceof ProgressEvent) {
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Error',
                        detail: 'Backend server might be down or returned non-JSON.'
                    });
                } else if (err.error?.errors) {
                    const backendErrors = err.error.errors;
                    const firstKey = Object.keys(backendErrors)[0];
                    const firstErrorMessage = backendErrors[firstKey][0];
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Validation Error',
                        detail: firstErrorMessage
                    });
                } else {
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Unknown Error',
                        detail: err.message || 'Failed to add CLF details.'
                    });
                }
            }
        });
    }

    @ViewChild('filterInput') filter!: ElementRef;

    onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }

    clear(table: Table) {
        table.clear();
        this.filter.nativeElement.value = '';
    }

    clfTree: TreeNode[] = [];
    cols = [
        { field: 'name', header: 'Name' },
        { field: 'type', header: 'Type' }
    ];

    loadClfVoTree(clfId: number): void {
  Promise.all([
    this.http.get<any>(`${this.apiUrl}/ClfDetails`).toPromise(),
    this.http.get<any>(`${this.apiUrl}/VoDetails`).toPromise(),
    this.http.get<any>(`${this.apiUrl}/ClfVoMappings`).toPromise(),
    this.http.get<any>(`${this.apiUrl}/Transactions`).toPromise()
  ])
  .then(([rawClfs, rawVos, rawMappings, rawTrx]) => {
    const clfs       = this.asArray<any>(rawClfs);
    const vos        = this.asArray<any>(rawVos);
    const mappings   = this.asArray<any>(rawMappings);
    const transactions = this.asArray<any>(rawTrx);

    const clf = clfs.find(c => c.clf_id === clfId);
    if (!clf) { console.error('CLF not found'); return; }

    const clfVos = mappings
      .filter(m => m.clf_id === clfId)
      .map(m => vos.find(v => v.vo_id === m.vo_id))
      .filter((v): v is any => !!v);

    const clfNode: TreeNode = {
      key: `clf-${clf.clf_id}`,
      data: { name: clf.clf_name, type: 'CLF' },
      children: clfVos.map(vo => {
        const voTransactions = transactions.filter(t => t.vo_id === vo.vo_id);
        const grantTotal = voTransactions
          .filter(t => t.component === 'Grant')
          .reduce((sum, t) => sum + (t.amount || 0), 0);
        const loanTotal = voTransactions
          .filter(t => t.component === 'Loan')
          .reduce((sum, t) => sum + (t.amount || 0), 0);

        return {
          key: `vo-${vo.vo_id}`,
          data: { name: vo.vo_name, type: 'VO' },
          children: [
            { key: `grant-${vo.vo_id}`, data: { name: ` ₹${grantTotal}`, type: 'Grant' } },
            { key: `loan-${vo.vo_id}`,  data: { name: ` ₹${loanTotal}`,  type: 'Loan'  } }
          ]
        };
      })
    };

    this.clfTree = [clfNode];
  })
  .catch(err => console.error('❌ Error loading CLF-VO-Transaction Tree:', err));
}


    // Cancel editing and reset the form
    cancelEdit(): void {
        console.log('Edit canceled');
        this.resetForm();
        this.isEditing = false;
        this.clfDialogVisible = false; // Close dialog on cancel
    }

    // Reset form fields to default values
    resetForm(): void {
        this.clf = {
            name: '',
            clfCode: '',
            creationDate: new Date(),
            address_line1: '',
            address_line2: '',
            state_id: null,
            city_id: null,
            pincode: '',
            pocName: '',
            contactNo: '',
            email: '',
            bankName: 'Bank Of India', // Fixed value
            branchName: '',
            bankAccountNumber: '',
            accountCategory: null,
            accountType: null,
            ifscCode: '',
            // activationStatus is implicitly 'Active' for new records
        };
    }

     onStateChange(event: any): void {
        const stateId = event.value;
        this.clf.city_id = null;
        this.cities = [];
        if (stateId) {
            this.loadCities(stateId);
        }
    }

    

    

    // --- Helpers & Other Methods ---

    private validateForm(): boolean {
        if (!this.clf.name || !this.clf.clfCode || !this.clf.state_id || !this.clf.city_id || !this.clf.pincode) {
            this.messageService.add({ severity: 'error', summary: 'Validation Error', detail: 'Please fill all required (*) fields.' });
            return false;
        }
        if (this.clf.clfCode.length !== 12 || !/^[0-9]*$/.test(this.clf.clfCode)) {
            this.messageService.add({ severity: 'error', summary: 'Validation Error', detail: 'CLF Code must be exactly 12 numeric digits.' });
            return false;
        }
        if (this.clf.pincode.length !== 6 || !/^[0-9]*$/.test(this.clf.pincode)) {
            this.messageService.add({ severity: 'error', summary: 'Validation Error', detail: 'Pincode must be exactly 6 numeric digits.' });
            return false;
        }
        return true;
    }

    private formatAddress(clf: any): string {
        const parts = [
            clf.address_line1,
            clf.address_line2,
            clf.city?.city_name,
            clf.state?.state_name,
            clf.pincode
        ];
        return parts.filter(part => !!part).join(', ');
    }

    private handleError(summary: string, error: any): void {
        console.error(summary, error);
        const detail = error.error?.message || error.message || 'An unknown server error occurred.';
        this.messageService.add({ severity: 'error', summary: summary, detail: detail });
    }
}