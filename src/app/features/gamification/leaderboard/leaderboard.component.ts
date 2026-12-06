import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StudentService } from '../../../core/services/student.service';
import { BadgeService } from '../../../core/services/badge.service';
import { AuthService } from '../../../core/auth/auth.service';
import { ClassementEtudiantDTO } from '../../../shared/models/etudiant.model';
import { Badge, AttributionBadge } from '../../../shared/models/badge.model';
import { StatusPillComponent } from '../../../shared/components/status-pill/status-pill.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-leaderboard',
  standalone: true,
  imports: [CommonModule, StatusPillComponent, LoadingSpinnerComponent],
  template: `
    <div class="leaderboard-page">
      <div class="page-header">
        <div class="header-content">
          <div>
            <h1>Classement & Trophées Éco-Citoyens</h1>
            <p>Découvrez les étudiants les plus engagés du campus et la collection des badges honorifiques.</p>
          </div>
          <button
            class="btn btn-primary btn-sm"
            (click)="checkAndClaimBadges()"
            [disabled]="checkingBadges()"
          >
            {{ checkingBadges() ? 'Vérification...' : '🔄 Actualiser mes Badges' }}
          </button>
        </div>
      </div>

      <!-- Navigation tabs: Leaderboard vs Badges Catalog -->
      <div class="nav-tabs-wrapper">
        <div class="tabs-container">
          <button
            class="tab-button"
            [class.active]="activeTab() === 'ranking'"
            (click)="activeTab.set('ranking')"
          >
            🏆 Classement des Étudiants (JPQL)
          </button>
          <button
            class="tab-button"
            [class.active]="activeTab() === 'badges'"
            (click)="activeTab.set('badges')"
          >
            🎖️ Galerie des Badges ({{ myBadgeIds().size }}/{{ allBadges().length }})
          </button>
        </div>
      </div>

      <app-loading-spinner *ngIf="loading()"></app-loading-spinner>

      <!-- TAB 1: Ranking -->
      <div *ngIf="!loading() && activeTab() === 'ranking'" class="ranking-tab">
        <!-- Top 3 Podium (if 3+ entries) -->
        <div class="podium-section" *ngIf="leaderboard().length >= 3">
          <!-- 2nd Place -->
          <div class="podium-card rank-2">
            <div class="medal-icon">🥈</div>
            <div class="podium-name">{{ leaderboard()[1].prenom }} {{ leaderboard()[1].nom }}</div>
            <div class="podium-points">{{ leaderboard()[1].totalPoints }} pts</div>
            <div class="podium-pedestal p-2">2ème Place</div>
          </div>
          <!-- 1st Place -->
          <div class="podium-card rank-1">
            <div class="crown-icon">👑</div>
            <div class="medal-icon">🥇</div>
            <div class="podium-name">{{ leaderboard()[0].prenom }} {{ leaderboard()[0].nom }}</div>
            <div class="podium-points">{{ leaderboard()[0].totalPoints }} pts</div>
            <div class="podium-pedestal p-1">1ère Place</div>
          </div>
          <!-- 3rd Place -->
          <div class="podium-card rank-3">
            <div class="medal-icon">🥉</div>
            <div class="podium-name">{{ leaderboard()[2].prenom }} {{ leaderboard()[2].nom }}</div>
            <div class="podium-points">{{ leaderboard()[2].totalPoints }} pts</div>
            <div class="podium-pedestal p-3">3ème Place</div>
          </div>
        </div>

        <!-- Full Table -->
        <div class="card">
          <div class="table-responsive">
            <table class="table">
              <thead>
                <tr>
                  <th>Rang</th>
                  <th>Étudiant</th>
                  <th>Email</th>
                  <th>Points Validés</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  *ngFor="let item of leaderboard()"
                  [class.current-user-row]="isCurrentUser(item.etudiantId)"
                >
                  <td>
                    <span class="rank-badge" [ngClass]="getRankClass(item.rang)">
                      {{ item.rang === 1 ? '🥇 1' : item.rang === 2 ? '🥈 2' : item.rang === 3 ? '🥉 3' : '#' + item.rang }}
                    </span>
                  </td>
                  <td>
                    <strong>{{ item.prenom }} {{ item.nom }}</strong>
                    <span class="you-badge" *ngIf="isCurrentUser(item.etudiantId)">(Vous)</span>
                  </td>
                  <td>{{ item.email | lowercase }}</td>
                  <td>
                    <span class="total-points-cell">{{ item.totalPoints }} points</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- TAB 2: Badges Catalog -->
      <div *ngIf="!loading() && activeTab() === 'badges'" class="badges-tab">
        <div class="grid-cols-4">
          <div
            class="card badge-card"
            *ngFor="let badge of allBadges()"
            [class.badge-unlocked]="myBadgeIds().has(badge.id)"
          >
            <div class="badge-card-top">
              <div class="badge-emblem">
                {{ myBadgeIds().has(badge.id) ? '🏆' : '🔒' }}
              </div>
              <app-status-pill [status]="badge.niveau"></app-status-pill>
            </div>

            <div class="badge-card-body">
              <h3 class="badge-title">{{ badge.nom }}</h3>
              <p class="badge-desc">{{ badge.description }}</p>
            </div>

            <div class="badge-card-footer">
              <div class="threshold-label">Seuil requis :</div>
              <div class="threshold-value">{{ badge.seuilPoints }} points</div>
              <div class="badge-status-text">
                <span *ngIf="myBadgeIds().has(badge.id)" class="status-earned">✓ Débloqué</span>
                <span *ngIf="!myBadgeIds().has(badge.id)" class="status-locked">Verrouillé</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .leaderboard-page {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .header-content {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .nav-tabs-wrapper {
      display: flex;
      border-bottom: 2px solid var(--border-color);
    }

    .tabs-container {
      display: flex;
      gap: 1rem;
    }

    .tab-button {
      border: none;
      background: none;
      padding: 0.75rem 1rem;
      font-size: 0.9375rem;
      font-weight: 700;
      color: var(--text-muted);
      cursor: pointer;
      position: relative;
      transition: color var(--transition-fast);

      &.active {
        color: var(--color-primary-700);
        &::after {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 0;
          right: 0;
          height: 3px;
          background-color: var(--color-primary-600);
          border-radius: var(--radius-full);
        }
      }
    }

    /* Podium Styles */
    .podium-section {
      display: flex;
      align-items: flex-end;
      justify-content: center;
      gap: 1.5rem;
      margin: 1.5rem 0 2.5rem 0;
      @media (max-width: 640px) {
        display: none;
      }
    }

    .podium-card {
      background: #ffffff;
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      padding: 1.5rem 1rem 0 1rem;
      text-align: center;
      width: 180px;
      box-shadow: var(--shadow-md);
      display: flex;
      flex-direction: column;
      align-items: center;

      &.rank-1 {
        border-color: #fbbf24;
        background: linear-gradient(180deg, #fffbeb 0%, #ffffff 100%);
      }
    }

    .crown-icon {
      font-size: 1.5rem;
      margin-bottom: -0.5rem;
    }

    .medal-icon {
      font-size: 2.5rem;
      margin-bottom: 0.5rem;
    }

    .podium-name {
      font-weight: 700;
      font-size: 0.9375rem;
      color: var(--text-main);
      margin-bottom: 0.25rem;
    }

    .podium-points {
      font-weight: 800;
      font-size: 1.125rem;
      color: var(--color-primary-700);
      margin-bottom: 1rem;
    }

    .podium-pedestal {
      width: 100%;
      color: #ffffff;
      font-weight: 800;
      font-size: 0.75rem;
      padding: 0.5rem;
      border-radius: 4px 4px 0 0;
      &.p-1 { background-color: #d97706; height: 60px; }
      &.p-2 { background-color: #64748b; height: 45px; }
      &.p-3 { background-color: #b45309; height: 30px; }
    }

    .rank-badge {
      font-weight: 800;
      font-size: 0.875rem;
      padding: 2px 8px;
      border-radius: 4px;
      &.top-1 { color: #b45309; background: #fef3c7; }
      &.top-2 { color: #334155; background: #e2e8f0; }
      &.top-3 { color: #78350f; background: #ffedd5; }
    }

    .current-user-row {
      background-color: var(--color-primary-50) !important;
      font-weight: 600;
    }

    .you-badge {
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--color-primary-700);
      margin-left: 0.375rem;
    }

    .total-points-cell {
      font-weight: 800;
      color: var(--color-primary-700);
    }

    /* Badges Tab */
    .badge-card {
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      text-align: center;
      transition: all var(--transition-fast);
      opacity: 0.8;

      &.badge-unlocked {
        opacity: 1;
        border-color: var(--color-primary-300);
        box-shadow: 0 4px 12px rgba(16, 185, 129, 0.15);
        background: linear-gradient(180deg, #ffffff 0%, #f0fdf4 100%);
      }
    }

    .badge-card-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 1rem;
    }

    .badge-emblem {
      font-size: 2rem;
    }

    .badge-title {
      font-size: 1.125rem;
      margin-bottom: 0.375rem;
    }

    .badge-desc {
      font-size: 0.8125rem;
      color: var(--text-muted);
      line-height: 1.4;
      margin-bottom: 1rem;
    }

    .badge-card-footer {
      border-top: 1px solid var(--border-color);
      padding-top: 0.875rem;
    }

    .threshold-label {
      font-size: 0.6875rem;
      color: var(--text-subtle);
      text-transform: uppercase;
    }

    .threshold-value {
      font-size: 0.9375rem;
      font-weight: 800;
      color: var(--text-main);
      margin-bottom: 0.375rem;
    }

    .status-earned {
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--color-primary-700);
    }

    .status-locked {
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--text-subtle);
    }
  `]
})
export class LeaderboardComponent implements OnInit {
  private studentService = inject(StudentService);
  private badgeService = inject(BadgeService);
  readonly auth = inject(AuthService);
  private toast = inject(ToastService);

  loading = signal<boolean>(true);
  checkingBadges = signal<boolean>(false);
  activeTab = signal<'ranking' | 'badges'>('ranking');

  leaderboard = signal<ClassementEtudiantDTO[]>([]);
  allBadges = signal<Badge[]>([]);
  myBadges = signal<AttributionBadge[]>([]);

  myBadgeIds = computed(() => new Set(this.myBadges().map(b => b.badge.id)));

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading.set(true);

    this.studentService.getClassement().subscribe({
      next: (data) => {
        this.leaderboard.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });

    this.badgeService.getAllBadges().subscribe({
      next: (badges) => this.allBadges.set(badges)
    });

    const user = this.auth.currentUser();
    if (user) {
      this.studentService.getBadges(user.id).subscribe({
        next: (b) => this.myBadges.set(b)
      });
    }
  }

  isCurrentUser(studentId: number): boolean {
    const user = this.auth.currentUser();
    return !!user && user.id === studentId;
  }

  getRankClass(rank: number): string {
    if (rank === 1) return 'top-1';
    if (rank === 2) return 'top-2';
    if (rank === 3) return 'top-3';
    return '';
  }

  checkAndClaimBadges(): void {
    const user = this.auth.currentUser();
    if (!user) return;

    this.checkingBadges.set(true);
    this.badgeService.verifierEtAttribuerBadges(user.id).subscribe({
      next: (newlyAttributed) => {
        this.checkingBadges.set(false);
        if (newlyAttributed.length > 0) {
          this.toast.success(
            'Félicitations !',
            `Vous avez décroché ${newlyAttributed.length} nouveau(x) badge(s) !`
          );
          this.studentService.getBadges(user.id).subscribe(b => this.myBadges.set(b));
        } else {
          this.toast.info('Vérification terminée', 'Vos badges sont à jour selon vos points validés.');
        }
      },
      error: (err) => {
        this.checkingBadges.set(false);
        this.toast.error('Erreur', err.message);
      }
    });
  }
}
