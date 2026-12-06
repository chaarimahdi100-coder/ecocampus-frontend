import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HeaderComponent } from './header/header.component';
import { SidebarComponent } from './sidebar/sidebar.component';
import { ToastContainerComponent } from '../../shared/components/toast-container/toast-container.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, HeaderComponent, SidebarComponent, ToastContainerComponent],
  template: `
    <div class="layout-container">
      <app-toast-container></app-toast-container>
      <app-header (toggleSidebar)="toggleSidebar()"></app-header>
      
      <div class="layout-body">
        <app-sidebar [isOpen]="isSidebarOpen()" (linkClicked)="closeSidebarOnMobile()"></app-sidebar>
        
        <!-- Mobile backdrop -->
        <div class="sidebar-backdrop" *ngIf="isSidebarOpen()" (click)="closeSidebarOnMobile()"></div>

        <main class="layout-content">
          <div class="content-inner">
            <router-outlet></router-outlet>
          </div>
        </main>
      </div>
    </div>
  `,
  styles: [`
    .layout-container {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }

    .layout-body {
      display: flex;
      flex: 1;
      position: relative;
    }

    .layout-content {
      flex: 1;
      min-width: 0;
      background-color: var(--bg-body);
      overflow-y: auto;
      padding: 2rem;

      @media (max-width: 768px) {
        padding: 1rem;
      }
    }

    .content-inner {
      max-width: 1280px;
      margin: 0 auto;
    }

    .sidebar-backdrop {
      display: none;
      @media (max-width: 900px) {
        display: block;
        position: fixed;
        top: var(--header-height);
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(15, 23, 42, 0.5);
        z-index: 1030;
      }
    }
  `]
})
export class MainLayoutComponent {
  isSidebarOpen = signal<boolean>(false);

  toggleSidebar(): void {
    this.isSidebarOpen.update(open => !open);
  }

  closeSidebarOnMobile(): void {
    this.isSidebarOpen.set(false);
  }
}
