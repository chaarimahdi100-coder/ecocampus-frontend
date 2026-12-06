import { Component, EventEmitter, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <header class="app-header">
      <div class="header-left">
        <button class="mobile-toggle-btn" (click)="toggleSidebar.emit()" aria-label="Menu">
          ☰
        </button>
        <div class="brand">
          <span class="brand-icon">🌱</span>
          <span class="brand-title">EcoCampus</span>
        </div>
      </div>

      <div class="header-right">
        <!-- Role Indicator & Quick Switcher -->
        <div class="role-switcher-container">
          <span class="role-badge" [ngClass]="auth.isAdmin() ? 'role-admin' : 'role-student'">
            {{ auth.isAdmin() ? '🛡️ Administration' : '🎓 Étudiant' }}
          </span>
          <button
            class="switch-btn"
            (click)="toggleRole()"
            [title]="auth.isAdmin() ? 'Passer en mode Étudiant' : 'Passer en mode Gestionnaire Admin'"
          >
            {{ auth.isAdmin() ? 'Basculer Étudiant' : 'Basculer Admin' }}
          </button>
        </div>

        <!-- User Profile Pill -->
        <div class="user-pill" *ngIf="auth.currentUser() as user">
          <div class="user-avatar">
            {{ user.prenom.charAt(0) }}{{ user.nom.charAt(0) }}
          </div>
          <div class="user-info">
            <span class="user-name">{{ user.prenom }} {{ user.nom }}</span>
            <span class="user-email">{{ user.email }}</span>
          </div>
        </div>

        <!-- Logout button -->
        <button class="btn btn-sm btn-secondary logout-btn" (click)="auth.logout()" title="Déconnexion">
          <span>Déconnexion</span>
          <span class="logout-icon">↪</span>
        </button>
      </div>
    </header>
  `,
  styles: [`
    .app-header {
      height: var(--header-height);
      background-color: #ffffff;
      border-bottom: 1px solid var(--border-color);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 1.5rem;
      position: sticky;
      top: 0;
      z-index: 1000;
      box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.05);
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .mobile-toggle-btn {
      display: none;
      background: none;
      border: 1px solid var(--border-color);
      padding: 6px 10px;
      border-radius: var(--radius-sm);
      font-size: 1.25rem;
      cursor: pointer;
      color: var(--text-main);
      @media (max-width: 900px) {
        display: block;
      }
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-weight: 800;
      font-size: 1.25rem;
      color: var(--color-primary-800);
      letter-spacing: -0.02em;
    }

    .brand-icon {
      font-size: 1.5rem;
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .role-switcher-container {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background: #f8fafc;
      padding: 4px 8px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border-color);
    }

    .role-badge {
      font-size: 0.75rem;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: var(--radius-full);
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }

    .role-student {
      background-color: var(--color-primary-100);
      color: var(--color-primary-800);
    }

    .role-admin {
      background-color: var(--color-accent-purple-light);
      color: #6b21a8;
    }

    .switch-btn {
      background: #ffffff;
      border: 1px solid var(--border-color);
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--text-muted);
      padding: 3px 8px;
      border-radius: 4px;
      cursor: pointer;
      transition: all var(--transition-fast);
      &:hover {
        background: #f1f5f9;
        color: var(--text-main);
      }
    }

    .user-pill {
      display: flex;
      align-items: center;
      gap: 0.625rem;
      padding-left: 0.5rem;
      border-left: 1px solid var(--border-color);
      @media (max-width: 640px) {
        display: none;
      }
    }

    .user-avatar {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      background: var(--color-primary-700);
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 0.8125rem;
    }

    .user-info {
      display: flex;
      flex-direction: column;
      line-height: 1.2;
    }

    .user-name {
      font-size: 0.8125rem;
      font-weight: 700;
      color: var(--text-main);
    }

    .user-email {
      font-size: 0.6875rem;
      color: var(--text-muted);
    }

    .logout-btn {
      gap: 0.25rem;
    }
  `]
})
export class HeaderComponent {
  readonly auth = inject(AuthService);
  @Output() toggleSidebar = new EventEmitter<void>();

  toggleRole(): void {
    if (this.auth.isAdmin()) {
      this.auth.switchToRole('STUDENT');
    } else {
      this.auth.switchToRole('ADMIN');
    }
  }
}
