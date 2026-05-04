import { Component, OnInit, inject, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { MessageService, TreeNode } from 'primeng/api';

import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { Table, TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';

import { AppConfigService } from '../../core/services/app-config.service';

@Component({
    selector: 'app-account-category-master',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ButtonModule,
        InputTextModule,
        DropdownModule,
        DialogModule,
        ToastModule,
        TableModule,
        TagModule,
        IconFieldModule,
        InputIconModule,
    ],
    providers: [MessageService],
    template: `
    <!-- ✅ Add Account Category Button -->
    <div class="col-span-12 flex justify-start mb-4">
      <p-button label="Add Account Category" icon="pi pi-plus" class="p-button-success" (click)="showNewDialog()"></p-button>
    </div>

    <!-- ✅ Account Categories Table -->
    <div class="col-span-12">
      <div class="card p-4">
        <div class="font-semibold text-xl mb-4">Account Category Master</div>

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

        <p-table #table [value]="accountCategories" [paginator]="true" [rows]="10" responsiveLayout="scroll"
                 [showGridlines]="true" [globalFilterFields]="['id', 'name', 'is_active']">

          <ng-template pTemplate="header">
            <tr>
              <th>
                <div class="flex justify-between items-center">
                  ID
                  <p-columnFilter field="id" display="menu" placeholder="Search ID"></p-columnFilter>
                </div>
              </th>
              <th>
                <div class="flex justify-between items-center">
                  Name
                  <p-columnFilter field="name" display="menu" placeholder="Search Name"></p-columnFilter>
                </div>
              </th>
              <th>
                <div class="flex justify-between items-center">
                  Status
                  <p-columnFilter field="is_active" display="menu" placeholder="Search Status"></p-columnFilter>
                </div>
              </th>
              <th>Actions</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-category>
            <tr>
              <td>{{ category.id }}</td>
              <td>{{ category.name }}</td>
              <td>
                <p-tag [value]="category.is_active ? 'Active' : 'Inactive'"
                       [severity]="category.is_active ? 'success' : 'warn'"></p-tag>
              </td>
              <td>
                <p-button icon="pi pi-pencil" class="p-button-sm p-button-warning mr-2" (click)="editCategory(category)"></p-button>
                <p-button icon="pi pi-trash" class="p-button-sm p-button-danger" (click)="deleteCategory(category)"></p-button>
              </td>
            </tr>
          </ng-template>

        </p-table>
      </div>
    </div>

    <!-- ✅ Dialog for Add/Edit Account Category -->
    <p-dialog header="Account Category" [(visible)]="categoryDialogVisible" [modal]="true" [style]="{ width: '40vw' }" [breakpoints]="{ '960px': '90vw' }">
      <div class="grid grid-cols-1 gap-4">
        <div class="flex flex-col gap-2">
          <label for="categoryName">Category Name <span class="text-red-500">*</span></label>
          <input pInputText id="categoryName" [(ngModel)]="selectedCategory.name" class="w-full" placeholder="Enter Category Name" required />
        </div>

        <div class="flex flex-col gap-2">
          <label for="isActive">Active</label>
          <p-dropdown id="isActive" [options]="statusOptions" [(ngModel)]="selectedCategory.is_active" class="w-full" placeholder="Select Status"></p-dropdown>
        </div>

        <div class="flex justify-end gap-2 mt-4">
          <p-button label="Cancel" icon="pi pi-times" class="p-button-text" (click)="categoryDialogVisible = false"></p-button>
          <p-button *ngIf="!isEditing" label="Add" icon="pi pi-plus" class="p-button-primary" (click)="saveCategory()"></p-button>
          <p-button *ngIf="isEditing" label="Update" icon="pi pi-check" class="p-button-primary" (click)="saveCategory()"></p-button>
        </div>
      </div>
    </p-dialog>

    <p-toast></p-toast>
    `,
})
export class AccountCategoryMasterComponent implements OnInit {

    accountCategories: any[] = [];
    selectedCategory: any = {};
    categoryDialogVisible: boolean = false;
    isEditing: boolean = false;

    statusOptions = [
        { label: 'Active', value: true },
        { label: 'Inactive', value: false }
    ];

    private apiUrl = AppConfigService.config.apiUrl;

    constructor(private http: HttpClient, private messageService: MessageService) { }

    ngOnInit(): void {
        this.loadAccountCategories();
    }

    loadAccountCategories(): void {
        console.log("Loading Account Categories...");
        this.http.get<any>(`${this.apiUrl}/AccountCategories`).subscribe({
            next: (data) => {
                console.log("Received Account Categories:", data);
                const categoriesArray = data?.$values || [];
                if (Array.isArray(categoriesArray)) {
                    this.accountCategories = categoriesArray;
                    console.log("Successfully loaded Account Categories:", this.accountCategories);
                } else {
                    console.error("Error: Invalid data structure for Account Categories!", data);
                }
            },
            error: (err) => {
                console.error("Error loading Account Categories:", err);
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load account categories.' });
            }
        });
    }

    showNewDialog(): void {
        this.resetForm();
        this.isEditing = false;
        this.categoryDialogVisible = true;
    }

    editCategory(category: any): void {
        this.selectedCategory = { ...category };
        this.isEditing = true;
        this.categoryDialogVisible = true;
    }

    saveCategory(): void {
        if (!this.selectedCategory.name || this.selectedCategory.name.trim() === '') {
            this.messageService.add({
                severity: 'error',
                summary: 'Validation Error',
                detail: 'Category name is required.'
            });
            return;
        }

        const payload = {
            name: this.selectedCategory.name,
            is_active: this.selectedCategory.is_active !== undefined ? this.selectedCategory.is_active : true
        };

        if (this.isEditing) {
            // Update existing
            this.http.put(`${this.apiUrl}/AccountCategories/${this.selectedCategory.id}`, payload).subscribe({
                next: () => {
                    this.messageService.add({
                        severity: 'success',
                        summary: 'Success',
                        detail: 'Account category updated successfully.'
                    });
                    this.categoryDialogVisible = false;
                    this.loadAccountCategories();
                },
                error: (err) => {
                    console.error("Error updating category:", err);
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Error',
                        detail: 'Failed to update account category.'
                    });
                }
            });
        } else {
            // Create new
            this.http.post(`${this.apiUrl}/AccountCategories`, payload).subscribe({
                next: () => {
                    this.messageService.add({
                        severity: 'success',
                        summary: 'Success',
                        detail: 'Account category created successfully.'
                    });
                    this.categoryDialogVisible = false;
                    this.loadAccountCategories();
                },
                error: (err) => {
                    console.error("Error creating category:", err);
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Error',
                        detail: 'Failed to create account category.'
                    });
                }
            });
        }
    }

    deleteCategory(category: any): void {
        if (confirm(`Are you sure you want to delete "${category.name}"?`)) {
            this.http.delete(`${this.apiUrl}/AccountCategories/${category.id}`).subscribe({
                next: () => {
                    this.messageService.add({
                        severity: 'success',
                        summary: 'Success',
                        detail: 'Account category deleted successfully.'
                    });
                    this.loadAccountCategories();
                },
                error: (err) => {
                    console.error("Error deleting category:", err);
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Error',
                        detail: 'Failed to delete account category.'
                    });
                }
            });
        }
    }

    @ViewChild('filterInput') filter!: ElementRef;

    onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }

    clear(table: Table) {
        table.clear();
        this.filter.nativeElement.value = '';
    }

    resetForm(): void {
        this.selectedCategory = {
            name: '',
            is_active: true
        };
    }
}
