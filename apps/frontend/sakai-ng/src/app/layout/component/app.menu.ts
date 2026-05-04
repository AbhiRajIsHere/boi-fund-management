// app.menu.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { AppMenuitem } from './app.menuitem';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [CommonModule, AppMenuitem, RouterModule],
  template: `
    <ul class="layout-menu">
      <ng-container *ngFor="let item of model; let i = index">
        <li app-menuitem *ngIf="!item.separator" [item]="item" [index]="i" [root]="true"></li>
        <li *ngIf="item.separator" class="menu-separator"></li>
      </ng-container>
    </ul>
  `
})
export class AppMenu {
  model: MenuItem[] = [];

  constructor() {
    this.buildModel();

    // (Optional) If the layout persists across login, listen for changes
    window.addEventListener('storage', () => this.buildModel());
  }

  private buildModel() {
    const role = (localStorage.getItem('userRole') || '').toLowerCase();
    const name = localStorage.getItem('userName') || localStorage.getItem('userEmail') || 'User';

    const pages: MenuItem[] = [];
    let roleLabel = 'User';

    if (role === 'maker') {
      roleLabel = 'Maker';
      pages.push(
      //  { label: 'Clf Dashboard', icon: 'pi pi-fw pi-circle-off', routerLink: ['/pages/clf-dashboard'] },
        { label: 'Payment',       icon: 'pi pi-fw pi-circle-off', routerLink: ['/pages/maker-transaction'] },
        { label: 'Receipt',       icon: 'pi pi-fw pi-user',       routerLink: ['/pages/maker-amountCollection'] },
      //  { label: 'Chx',           icon: 'pi pi-fw pi-user',       routerLink: ['/pages/check-transaction'] },
        { label: 'Clf-Vo-Credits',             icon: 'pi pi-fw pi-user', routerLink: ['/pages/clf-vo-credits'] },
        { label: 'vo-clf-credits',             icon: 'pi pi-fw pi-user', routerLink: ['/pages/vo-clf-credits'] },
      );
    } else if (role === 'checker') {
      roleLabel = 'Checker';
      pages.push(
      //  { label: 'Clf Dashboard', icon: 'pi pi-fw pi-circle-off', routerLink: ['/pages/clf-dashboard'] },
        { label: 'Payment',       icon: 'pi pi-fw pi-circle-off', routerLink: ['/pages/checker-transaction'] },
      //  { label: 'Profile Management', icon: 'pi pi-fw pi-user', routerLink: ['/pages/profile-managemen'] },
        { label: 'Receipt',       icon: 'pi pi-fw pi-user',       routerLink: ['/pages/checker-amountCollection'] },
        { label: 'Clf-Vo-Credits',             icon: 'pi pi-fw pi-user', routerLink: ['/pages/clf-vo-credits'] },
        { label: 'vo-clf-credits',             icon: 'pi pi-fw pi-user', routerLink: ['/pages/vo-clf-credits'] },
      );
    } else if (role === 'approver') {
      roleLabel = 'Approver';
      pages.push(
      //  { label: 'Clf Dashboard', icon: 'pi pi-fw pi-circle-off', routerLink: ['/pages/clf-dashboard'] },
        { label: 'Final Approval',icon: 'pi pi-fw pi-circle-off', routerLink: ['/pages/final-approval'] },
      //  { label: 'Profile Management', icon: 'pi pi-fw pi-user',  routerLink: ['/pages/profile-managemen'] },
        { label: 'Receipt',       icon: 'pi pi-fw pi-user',       routerLink: ['/pages/final-approval-amountCollection'] },
        { label: 'Clf-Vo-Credits',             icon: 'pi pi-fw pi-user', routerLink: ['/pages/clf-vo-credits'] },
        { label: 'vo-clf-credits',             icon: 'pi pi-fw pi-user', routerLink: ['/pages/vo-clf-credits'] },
      );
    } else if (role === 'admin') {
      roleLabel = 'Admin';
      pages.push(
        { label: 'Profile Management', icon: 'pi pi-fw pi-user', routerLink: ['/pages/profile-management'] },
        { label: 'Account Category', icon: 'pi pi-fw pi-list', routerLink: ['/pages/account-category-master'] },
        { label: 'Add CLF',            icon: 'pi pi-fw pi-user', routerLink: ['/pages/add-clf'] },
        { label: 'Add CLF User',       icon: 'pi pi-fw pi-user', routerLink: ['/pages/add-clf-user'] },
        { label: 'Add VO',             icon: 'pi pi-fw pi-user', routerLink: ['/pages/add-vo'] },
        { label: 'Clf-Vo-Credits',             icon: 'pi pi-fw pi-user', routerLink: ['/pages/clf-vo-credits'] },
        { label: 'Vo-Clf-credits',             icon: 'pi pi-fw pi-user', routerLink: ['/pages/vo-clf-credits'] },
      );
    }

    // 👇 Role + person’s name
    const sectionLabel = `${roleLabel} — ${name}`;

    this.model = [
      {
        label: sectionLabel,
        icon: 'pi pi-fw pi-briefcase',
        items: pages
      }
    ];
  }
}
