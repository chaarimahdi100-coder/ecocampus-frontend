import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <aside class="app-sidebar" [class.mobile-open]="isOpen">
      <div class="sidebar-top">
        <div class="nav-section-title">
          {{ auth.isAdmin() ? 'MENU ADMINISTRATION' : 'MENU ÉTUDIANT' }}
        </div>

        <nav class="sidebar-nav">
          <!-- Student Navigation -->
          <ng-container *ngIf="!auth.isAdmin()">
            <a
              routerLink="/app/dashboard"
              routerLinkActive="active"
              class="nav-link"
              (click)="linkClicked.emit()"
            >
              <span class="nav-icon">📊</span>
              <span class="nav-text">Tableau de bord</span>
            </a>
            <a
              routerLink="/app/activities"
              routerLinkActive="active"
              class="nav-link"
              (click)="linkClicked.emit()"
            >
              <span class="nav-icon">🌿</span>
              <span class="nav-text">Actions Écologiques</span>
            </a>
            <a
              routerLink="/app/my-participations"
              routerLinkActive="active"
              class="nav-link"
              (click)="linkClicked.emit()"
            >
              <span class="nav-icon">🎯</span>
              <span class="nav-text">Mes Participations</span>
            </a>
            <a
              routerLink="/app/leaderboard"
              routerLinkActive="active"
              class="nav-link"
              (click)="linkClicked.emit()"
            >
              <span class="nav-icon">🏆</span>
              <span class="nav-text">Classement & Badges</span>
            </a>
            <a
              routerLink="/app/reports"
              routerLinkActive="active"
              class="nav-link"
              (click)="linkClicked.emit()"
            >
              <span class="nav-icon">⚠️</span>
              <span class="nav-text">Signaler un Incident</span>
            </a>
            <a
              routerLink="/app/profile"
              routerLinkActive="active"
              class="nav-link"
              (click)="linkClicked.emit()"
            >
              <span class="nav-icon">👤</span>
              <span class="nav-text">Mon Profil</span>
            </a>
          </ng-container>

          <!-- Administrator Navigation -->
          <ng-container *ngIf="auth.isAdmin()">
            <a
              routerLink="/admin/dashboard"
              routerLinkActive="active"
              class="nav-link"
              (click)="linkClicked.emit()"
            >
              <span class="nav-icon">📈</span>
              <span class="nav-text">Vue d'ensemble</span>
            </a>
            <a
              routerLink="/admin/participations"
              routerLinkActive="active"
              class="nav-link"
              (click)="linkClicked.emit()"
            >
              <span class="nav-icon">✅</span>
              <span class="nav-text">Valider Participations</span>
            </a>
            <a
              routerLink="/admin/actions"
              routerLinkActive="active"
              class="nav-link"
              (click)="linkClicked.emit()"
            >
              <span class="nav-icon">🌱</span>
              <span class="nav-text">Gérer les Actions</span>
            </a>
            <a
              routerLink="/admin/reports"
              routerLinkActive="active"
              class="nav-link"
              (click)="linkClicked.emit()"
            >
              <span class="nav-icon">🚨</span>
              <span class="nav-text">Traiter Signalements</span>
            </a>
            <a
              routerLink="/admin/students"
              routerLinkActive="active"
              class="nav-link"
              (click)="linkClicked.emit()"
            >
              <span class="nav-icon">👥</span>
              <span class="nav-text">Gestion Étudiants</span>
            </a>
            <a
              routerLink="/admin/referentials"
              routerLinkActive="active"
              class="nav-link"
              (click)="linkClicked.emit()"
            >
              <span class="nav-icon">🏷️</span>
              <span class="nav-text">Lieux, Catégories, Badges</span>
            </a>
          </ng-container>
        </nav>
      </div>

      <div class="sidebar-bottom">
        <div class="campus-impact-card">
          <div class="impact-title">🍃 Campus Durable</div>
          <div class="impact-text">Chaque geste compte pour la transition écologique.</div>
        </div>
      </div>
    </aside>
  `,
  styles: [`
    .app-sidebar {
      width: var(--sidebar-width);
      background-color: var(--bg-sidebar);
      color: #f1f5f9;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      height: calc(100vh - var(--header-height));
      position: sticky;
      top: var(--header-height);
      overflow-y: auto;
      transition: transform var(--transition-normal);
      border-right: 1px solid #1e293b;

      @media (max-width: 900px) {
        position: fixed;
        top: var(--header-height);
        left: 0;
        bottom: 0;
        z-index: 1040;
        transform: translateX(-100%);
        &.mobile-open {
          transform: translateX(0);
        }
      }
    }

    .sidebar-top {
      padding: 1.5rem 1rem;
    }

    .nav-section-title {
      font-size: 0.6875rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: #94a3b8;
      padding: 0 0.75rem 0.75rem 0.75rem;
    }

    .sidebar-nav {
      display: flex;
      flex-direction: column;
      gap: 0.375rem;
    }

    .nav-link {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.75rem 0.875rem;
      border-radius: var(--radius-sm);
      color: #cbd5e1;
      font-weight: 500;
      font-size: 0.875rem;
      transition: all var(--transition-fast);

      &:hover {
        background-color: #1e293b;
        color: #ffffff;
      }

      &.active {
        background-color: var(--color-primary-600);
        color: #ffffff;
        font-weight: 700;
      }
    }

    .nav-icon {
      font-size: 1.125rem;
    }

    .sidebar-bottom {
      padding: 1.25rem 1rem;
      border-top: 1px solid #1e293b;
    }

    .campus-impact-card {
      background: rgba(16, 185, 129, 0.1);
      border: 1px solid rgba(16, 185, 129, 0.25);
      border-radius: var(--radius-sm);
      padding: 0.875rem;
      font-size: 0.75rem;
    }

    .impact-title {
      font-weight: 700;
      color: var(--color-primary-400);
      margin-bottom: 0.25rem;
    }

    .impact-text {
      color: #94a3b8;
      line-height: 1.4;
    }
  `]
})
export class SidebarComponent {
  readonly auth = inject(AuthService);
  @Input() isOpen: boolean = false;
  @Output() linkClicked = new EventEmitter<void>();
}
