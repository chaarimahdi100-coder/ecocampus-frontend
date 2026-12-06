import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/auth/auth.service';
import { StudentService } from '../../../core/services/student.service';
import { ActionService } from '../../../core/services/action.service';
import { BadgeService } from '../../../core/services/badge.service';
import { ParticipationService } from '../../../core/services/participation.service';
import { ActionEcologique } from '../../../shared/models/action.model';
import { Participation } from '../../../shared/models/participation.model';
import { AttributionBadge, Badge } from '../../../shared/models/badge.model';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { StatusPillComponent } from '../../../shared/components/status-pill/status-pill.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    StatCardComponent,
    StatusPillComponent,
    LoadingSpinnerComponent,
    EmptyStateComponent,
    ModalComponent
  ],
  template: `
    <div class="dashboard-page">
      <!-- Welcome Header -->
      <div class="dashboard-header" *ngIf="auth.currentUser() as user">
        <div>
          <h1 class="welcome-title">Bonjour, {{ user.prenom }} ! 👋</h1>
          <p class="welcome-subtitle">
            Voici votre tableau de bord d'impact écologique sur le campus.
          </p>
        </div>
        <div class="header-actions">
          <a routerLink="/app/activities" class="btn btn-primary btn-sm">Explorer les actions 🌿</a>
          <a routerLink="/app/reports" class="btn btn-secondary btn-sm">Signaler un incident ⚠️</a>
        </div>
      </div>

      <app-loading-spinner *ngIf="loading()"></app-loading-spinner>

      <ng-container *ngIf="!loading()">
        <!-- 4 KPI Stat Cards -->
        <div class="grid-cols-4 kpi-row">
          <app-stat-card
            label="Points Écologiques"
            [value]="totalPoints()"
            subtext="Points validés par le campus"
            theme="emerald"
          >
            <span icon>🌟</span>
          </app-stat-card>

          <app-stat-card
            label="Badges Débloqués"
            [value]="badges().length"
            subtext="Trophées d’engagement"
            theme="purple"
          >
            <span icon>🎖️</span>
          </app-stat-card>

          <app-stat-card
            label="Participations"
            [value]="participations().length"
            [subtext]="pendingCount() + ' en attente de validation'"
            theme="blue"
          >
            <span icon>🎯</span>
          </app-stat-card>

          <app-stat-card
            label="Rang sur le Campus"
            [value]="studentRank() ? '#' + studentRank() : '-'"
            subtext="Classement général"
            theme="amber"
          >
            <span icon>🏆</span>
          </app-stat-card>
        </div>

        <!-- Next Badge Progress Bar Section -->
        <div class="card next-badge-card" *ngIf="nextBadge()">
          <div class="card-body">
            <div class="badge-progress-header">
              <div class="badge-target-info">
                <span class="badge-icon">🎖️</span>
                <div>
                  <div class="badge-label">Prochain badge à débloquer : <strong>{{ nextBadge()?.nom }}</strong></div>
                  <div class="badge-desc">{{ nextBadge()?.description }} (Seuil : {{ nextBadge()?.seuilPoints }} pts)</div>
                </div>
              </div>
              <div class="badge-points-needed">
                <span>{{ pointsToNextBadge() }} points restants</span>
              </div>
            </div>
            <div class="progress-bar-container">
              <div
                class="progress-bar-fill"
                [ngStyle]="{
                  width: progressPercentage() + '%',
                  background: progressPercentage() >= 80 ? 'linear-gradient(90deg, #059669, #047857)' : 'linear-gradient(90deg, #10b981, #059669)'
                }"
              ></div>
            </div>
          </div>
        </div>

        <div class="dashboard-grid">
          <!-- Left Column: Recommended Open Actions -->
          <div class="grid-col-main">
            <div class="card">
              <div class="card-header">
                <h3>Actions Ouvertes Recommandées</h3>
                <a routerLink="/app/activities" class="btn btn-sm btn-secondary">Voir tout</a>
              </div>
              <div class="card-body p-0">
                <app-empty-state
                  *ngIf="availableActions().length === 0"
                  icon="🌱"
                  title="Aucune action disponible pour le moment"
                  description="Les nouvelles actions apparaîtront ici dès leur publication par les gestionnaires."
                ></app-empty-state>

                <div class="table-responsive" *ngIf="availableActions().length > 0">
                  <table class="table">
                    <thead>
                      <tr>
                        <th>Action</th>
                        <th>Lieu</th>
                        <th>Points</th>
                        <th>Fin</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr *ngFor="let act of availableActions().slice(0, 5)">
                        <td>
                          <strong>{{ act.titre }}</strong>
                          <div class="sub-text">{{ act.categorie?.nom }}</div>
                        </td>
                        <td>{{ act.lieu?.nom || 'Campus' }}</td>
                        <td>
                          <span class="badge-pill pill-warning">+{{ act.points }} pts</span>
                        </td>
                        <td>{{ act.dateFin | date:'dd/MM/yyyy' }}</td>
                        <td>
                          <button
                            class="btn btn-sm btn-primary"
                            [disabled]="isAlreadyParticipating(act.id)"
                            (click)="openJoinModal(act)"
                          >
                            {{ isAlreadyParticipating(act.id) ? 'Déjà inscrit' : 'Rejoindre' }}
                          </button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <!-- Right Column: Recent Participations & Badges -->
          <div class="grid-col-side">
            <!-- Badges Unlocked Preview -->
            <div class="card mb-6">
              <div class="card-header">
                <h3>Mes Derniers Badges</h3>
                <a routerLink="/app/leaderboard" class="btn btn-sm btn-secondary">Galerie</a>
              </div>
              <div class="card-body">
                <app-empty-state
                  *ngIf="badges().length === 0"
                  icon="🎖️"
                  title="Pas encore de badge"
                  description="Participez à des actions validées pour cumuler vos premiers points !"
                ></app-empty-state>

                <div class="badges-row" *ngIf="badges().length > 0">
                  <div class="badge-pill-item" *ngFor="let b of badges().slice(0, 4)">
                    <span class="badge-pill pill-purple">
                      🏆 {{ b.badge.nom }}
                    </span>
                    <span class="obtained-date">{{ b.dateObtention | date:'dd/MM/yyyy' }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Recent Participations -->
            <div class="card">
              <div class="card-header">
                <h3>Mes Inscriptions Récentes</h3>
                <a routerLink="/app/my-participations" class="btn btn-sm btn-secondary">Historique</a>
              </div>
              <div class="card-body p-0">
                <app-empty-state
                  *ngIf="participations().length === 0"
                  icon="🎯"
                  title="Aucune participation"
                  description="Inscrivez-vous à une action écologique pour démarrer."
                ></app-empty-state>

                <div class="recent-participations-list" *ngIf="participations().length > 0">
                  <div class="recent-item" *ngFor="let p of participations().slice(0, 5)">
                    <div class="item-title">{{ p.actionEcologique.titre }}</div>
                    <div class="item-meta">
                      <app-status-pill [status]="p.statut"></app-status-pill>
                      <span class="item-points" *ngIf="p.statut === 'VALIDEE'">+{{ p.pointsObtenus }} pts</span>
                      <span class="item-date">{{ p.dateParticipation | date:'dd/MM/yyyy' }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </ng-container>

      <!-- Join Action Modal -->
      <app-modal
        [isOpen]="selectedActionToJoin() !== null"
        [title]="'Participer à : ' + (selectedActionToJoin()?.titre || '')"
        confirmText="Confirmer mon inscription"
        (close)="selectedActionToJoin.set(null)"
        (confirm)="confirmJoinAction()"
      >
        <div *ngIf="selectedActionToJoin() as act">
          <p class="modal-info-text">
            {{ act.description || 'Prenez part à ce défi environnemental pour faire bouger les choses.' }}
          </p>
          <div class="action-info-box">
            <div>📍 <strong>Lieu :</strong> {{ act.lieu?.nom }} ({{ act.lieu?.batiment }})</div>
            <div>🌟 <strong>Points à gagner :</strong> {{ act.points }} pts</div>
            <div>👥 <strong>Places maximales :</strong> {{ act.capaciteMax }} participants</div>
          </div>

          <div class="form-group mt-4">
            <label for="joinComment">Commentaire ou motivation (optionnel) :</label>
            <input
              id="joinComment"
              type="text"
              class="form-control"
              [(ngModel)]="joinComment"
              placeholder="Ex: Je viendrai avec du matériel..."
            />
          </div>
        </div>
      </app-modal>
    </div>
  `,
  styles: [`
    .dashboard-page {
      display: flex;
      flex-direction: column;
      gap: 1.75rem;
    }

    .dashboard-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .welcome-title {
      font-size: 1.625rem;
      margin-bottom: 0.25rem;
    }

    .welcome-subtitle {
      font-size: 0.875rem;
    }

    .header-actions {
      display: flex;
      gap: 0.75rem;
    }

    .kpi-row {
      margin-bottom: 0.5rem;
    }

    .next-badge-card {
      background: linear-gradient(135deg, #ffffff 0%, #f0fdf4 100%);
      border: 1px solid var(--color-primary-200);

      .badge-progress-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 0.875rem;
        flex-wrap: wrap;
        gap: 0.5rem;
      }

      .badge-target-info {
        display: flex;
        align-items: center;
        gap: 0.75rem;
      }

      .badge-icon {
        font-size: 1.75rem;
      }

      .badge-label {
        font-size: 0.9375rem;
        color: var(--text-main);
      }

      .badge-desc {
        font-size: 0.75rem;
        color: var(--text-muted);
      }

      .badge-points-needed {
        font-size: 0.8125rem;
        font-weight: 700;
        color: var(--color-primary-700);
      }
    }

    .progress-bar-container {
      height: 10px;
      background-color: #e2e8f0;
      border-radius: var(--radius-full);
      overflow: hidden;
    }

    .progress-bar-fill {
      height: 100%;
      background: linear-gradient(90deg, #10b981, #059669);
      border-radius: var(--radius-full);
      transition: width 0.4s ease-out;
    }

    .dashboard-grid {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 1.5rem;
      @media (max-width: 1024px) {
        grid-template-columns: 1fr;
      }
    }

    .sub-text {
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    .p-0 {
      padding: 0 !important;
    }

    .mb-6 {
      margin-bottom: 1.5rem;
    }

    .mt-4 {
      margin-top: 1rem;
    }

    .badges-row {
      display: flex;
      flex-direction: column;
      gap: 0.625rem;
    }

    .badge-pill-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .obtained-date {
      font-size: 0.6875rem;
      color: var(--text-subtle);
    }

    .recent-participations-list {
      display: flex;
      flex-direction: column;
    }

    .recent-item {
      padding: 0.875rem 1.25rem;
      border-bottom: 1px solid var(--border-color);
      display: flex;
      flex-direction: column;
      gap: 0.375rem;

      &:last-child {
        border-bottom: none;
      }
    }

    .item-title {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--text-main);
    }

    .item-meta {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      font-size: 0.75rem;
    }

    .item-points {
      font-weight: 700;
      color: var(--color-primary-700);
    }

    .item-date {
      color: var(--text-muted);
      margin-left: auto;
    }

    .action-info-box {
      background: #f8fafc;
      border: 1px solid var(--border-color);
      border-radius: var(--radius-sm);
      padding: 0.875rem;
      font-size: 0.8125rem;
      display: flex;
      flex-direction: column;
      gap: 0.375rem;
      margin-top: 0.75rem;
    }

    .modal-info-text {
      font-size: 0.875rem;
      color: var(--text-muted);
      line-height: 1.5;
    }
  `]
})
export class StudentDashboardComponent implements OnInit {
  readonly auth = inject(AuthService);
  private studentService = inject(StudentService);
  private actionService = inject(ActionService);
  private badgeService = inject(BadgeService);
  private participationService = inject(ParticipationService);
  private toast = inject(ToastService);

  loading = signal<boolean>(true);
  participations = signal<Participation[]>([]);
  badges = signal<AttributionBadge[]>([]);
  allBadges = signal<Badge[]>([]);
  availableActions = signal<ActionEcologique[]>([]);
  studentRank = signal<number | null>(null);

  selectedActionToJoin = signal<ActionEcologique | null>(null);
  joinComment: string = '';

  // Computed values
  totalPoints = computed(() => {
    return this.participations()
      .filter(p => p.statut === 'VALIDEE')
      .reduce((sum, p) => sum + (p.pointsObtenus || 0), 0);
  });

  pendingCount = computed(() => {
    return this.participations().filter(p => p.statut === 'EN_ATTENTE').length;
  });

  nextBadge = computed(() => {
    const pts = this.totalPoints();
    const myBadgeIds = new Set(this.badges().map(b => b.badge.id));
    const unearned = this.allBadges()
      .filter(b => !myBadgeIds.has(b.id) && b.seuilPoints > pts)
      .sort((a, b) => a.seuilPoints - b.seuilPoints);
    return unearned.length > 0 ? unearned[0] : null;
  });

  pointsToNextBadge = computed(() => {
    const next = this.nextBadge();
    return next ? next.seuilPoints - this.totalPoints() : 0;
  });

  progressPercentage = computed(() => {
    const next = this.nextBadge();
    if (!next) return 100;
    const pts = this.totalPoints();
    const pct = Math.round((pts / next.seuilPoints) * 100);
    return Math.min(100, Math.max(5, pct));
  });

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    const user = this.auth.currentUser();
    if (!user) return;

    this.loading.set(true);

    // Fetch participations, badges, available actions, and leaderboard rank in parallel
    this.studentService.getParticipations(user.id).subscribe({
      next: (parts) => {
        this.participations.set(parts);
      }
    });

    this.studentService.getBadges(user.id).subscribe({
      next: (b) => {
        this.badges.set(b);
      }
    });

    this.badgeService.getAllBadges().subscribe({
      next: (allB) => {
        this.allBadges.set(allB);
      }
    });

    this.actionService.getDisponibles().subscribe({
      next: (acts) => {
        this.availableActions.set(acts);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });

    this.studentService.getClassement().subscribe({
      next: (classement) => {
        const found = classement.find(c => c.etudiantId === user.id);
        if (found) {
          this.studentRank.set(found.rang);
        }
      }
    });
  }

  isAlreadyParticipating(actionId: number): boolean {
    return this.participations().some(p => p.actionEcologique.id === actionId);
  }

  openJoinModal(action: ActionEcologique): void {
    this.selectedActionToJoin.set(action);
    this.joinComment = '';
  }

  confirmJoinAction(): void {
    const action = this.selectedActionToJoin();
    const user = this.auth.currentUser();
    if (!action || !user) return;

    this.participationService.demander({
      etudiantId: user.id,
      actionEcologiqueId: action.id,
      commentaire: this.joinComment.trim() || undefined
    }).subscribe({
      next: (created) => {
        this.toast.success('Inscription enregistrée !', `Vous êtes inscrit à "${action.titre}". Votre demande est en attente de validation.`);
        this.selectedActionToJoin.set(null);
        this.participations.update(list => [created, ...list]);
      },
      error: (err) => {
        this.toast.error('Erreur d’inscription', err.message || 'Impossible de vous inscrire à cette action.');
      }
    });
  }
}
