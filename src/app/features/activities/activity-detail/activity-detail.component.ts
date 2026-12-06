import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { ActionService } from '../../../core/services/action.service';
import { ParticipationService } from '../../../core/services/participation.service';
import { StudentService } from '../../../core/services/student.service';
import { AuthService } from '../../../core/auth/auth.service';
import { ActionEcologique } from '../../../shared/models/action.model';
import { StatusPillComponent } from '../../../shared/components/status-pill/status-pill.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-activity-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, StatusPillComponent, LoadingSpinnerComponent, EmptyStateComponent, ModalComponent],
  template: `
    <div class="activity-detail-page">
      <div class="nav-back">
        <a [routerLink]="auth.isAdmin() ? '/admin/actions' : '/app/activities'" class="btn btn-secondary btn-sm">
          ← Retour aux actions
        </a>
        <a *ngIf="auth.isAdmin() && action() as act" [routerLink]="['/admin/actions', act.id, 'edit']" class="btn btn-primary btn-sm">
          ✏️ Modifier cette action
        </a>
      </div>

      <app-loading-spinner *ngIf="loading()"></app-loading-spinner>

      <app-empty-state
        *ngIf="!loading() && notFound()"
        icon="🔍"
        title="Action écologique introuvable (404)"
        description="Cette action écologique n'existe pas ou a été supprimée."
        actionLabel="Retour aux actions"
        (actionClicked)="goBack()"
      ></app-empty-state>

      <div class="detail-container" *ngIf="!loading() && !notFound() && action() as act">
        <!-- Main Info Card -->
        <div class="card detail-card">
          <div class="card-header detail-header">
            <div>
              <div class="tags-row">
                <span class="category-pill" *ngIf="act.categorie">{{ act.categorie.nom | uppercase }}</span>
                <app-status-pill [status]="act.statut"></app-status-pill>
              </div>
              <h1 class="action-title">{{ act.titre }}</h1>
            </div>
            <div class="points-badge">
              +{{ act.points }} Points
            </div>
          </div>

          <div class="card-body">
            <div class="section-block">
              <h3>Description de la mission</h3>
              <p class="description-text">
                {{ act.description || 'Aucune description détaillée n’a été fournie pour cette action.' }}
              </p>
            </div>

            <div class="info-grid">
              <div class="info-box">
                <span class="box-icon">📍</span>
                <div>
                  <div class="box-label">Lieu du Campus</div>
                  <div class="box-value">{{ act.lieu?.nom || 'Non spécifié' }}</div>
                  <div class="box-sub" *ngIf="act.lieu?.batiment">Bâtiment : {{ act.lieu?.batiment }}</div>
                </div>
              </div>

              <div class="info-box">
                <span class="box-icon">🗓️</span>
                <div>
                  <div class="box-label">Période d'activité</div>
                  <div class="box-value">{{ act.dateDebut | date:'dd/MM/yyyy' }} au {{ act.dateFin | date:'dd/MM/yyyy' }}</div>
                </div>
              </div>

              <div class="info-box">
                <span class="box-icon">👥</span>
                <div>
                  <div class="box-label">Capacité maximale</div>
                  <div class="box-value">{{ act.capaciteMax }} participants max</div>
                </div>
              </div>
            </div>
          </div>

          <div class="card-footer footer-actions" *ngIf="!auth.isAdmin() && auth.currentUser()">
            <span class="registered-notice" *ngIf="isRegistered()">
              ✓ Vous êtes déjà inscrit à cette action
            </span>
            <button
              class="btn btn-primary btn-lg"
              *ngIf="!isRegistered() && act.statut !== 'ANNULEE' && act.statut !== 'TERMINEE'"
              (click)="openModal = true"
            >
              Participer à cette action
            </button>
          </div>
        </div>
      </div>

      <!-- Join Modal -->
      <app-modal
        [isOpen]="openModal"
        title="Confirmation d'inscription"
        confirmText="Valider l'inscription"
        (close)="openModal = false"
        (confirm)="submitParticipation()"
      >
        <p>Souhaitez-vous confirmer votre engagement pour cette initiative ?</p>
        <div class="form-group mt-4">
          <label for="comment">Un mot pour l'organisateur (optionnel) :</label>
          <input
            id="comment"
            type="text"
            class="form-control"
            [(ngModel)]="comment"
            placeholder="Ex: Je serai présent à l'heure convenue"
          />
        </div>
      </app-modal>
    </div>
  `,
  styles: [`
    .activity-detail-page {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .nav-back {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.75rem;
      margin-bottom: 0.5rem;
    }

    .detail-card {
      max-width: 900px;
      margin: 0 auto;
      width: 100%;
    }

    .detail-header {
      padding: 1.75rem 2rem;
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 1.5rem;
    }

    .tags-row {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 0.5rem;
    }

    .category-pill {
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--color-primary-800);
      background: var(--color-primary-100);
      padding: 2px 8px;
      border-radius: var(--radius-full);
      text-transform: uppercase;
    }

    .action-title {
      font-size: 1.75rem;
      margin-top: 0.25rem;
    }

    .points-badge {
      font-size: 1.125rem;
      font-weight: 800;
      color: #92400e;
      background: #fef3c7;
      padding: 8px 16px;
      border-radius: var(--radius-full);
      white-space: nowrap;
    }

    .section-block {
      margin-bottom: 2rem;
      h3 {
        font-size: 1.125rem;
        margin-bottom: 0.75rem;
      }
      .description-text {
        font-size: 0.9375rem;
        line-height: 1.6;
        color: var(--text-main);
      }
    }

    .info-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 1.25rem;
      margin-bottom: 1.5rem;
      @media (max-width: 768px) {
        grid-template-columns: 1fr;
      }
    }

    .info-box {
      background: #f8fafc;
      border: 1px solid var(--border-color);
      border-radius: var(--radius-sm);
      padding: 1.25rem;
      display: flex;
      align-items: flex-start;
      gap: 0.875rem;

      .box-icon {
        font-size: 1.5rem;
      }

      .box-label {
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--text-muted);
        text-transform: uppercase;
      }

      .box-value {
        font-size: 0.9375rem;
        font-weight: 700;
        color: var(--text-main);
        margin-top: 2px;
      }

      .box-sub {
        font-size: 0.75rem;
        color: var(--text-subtle);
        margin-top: 2px;
      }
    }

    .footer-actions {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      padding: 1.25rem 2rem;
    }

    .registered-notice {
      color: var(--color-primary-700);
      font-weight: 700;
      font-size: 0.9375rem;
    }

    .mt-4 {
      margin-top: 1rem;
    }
  `]
})
export class ActivityDetailComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private actionService = inject(ActionService);
  private participationService = inject(ParticipationService);
  private studentService = inject(StudentService);
  readonly auth = inject(AuthService);
  private toast = inject(ToastService);
  private destroy$ = new Subject<void>();

  loading = signal<boolean>(true);
  notFound = signal<boolean>(false);
  action = signal<ActionEcologique | null>(null);
  isRegistered = signal<boolean>(false);

  openModal: boolean = false;
  comment: string = '';

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe(params => {
      const id = Number(params.get('id'));
      if (Number.isNaN(id) || id <= 0) {
        this.notFound.set(true);
        this.loading.set(false);
        return;
      }
      this.loadAction(id);
      this.checkRegistration(id);
    });
  }

  /**
   * Nettoie l'abonnement à ActivatedRoute lors de la destruction du composant.
   */
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadAction(id: number): void {
    this.loading.set(true);
    this.notFound.set(false);
    this.actionService.getById(id).pipe(takeUntil(this.destroy$)).subscribe({
      next: (data) => {
        this.action.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.notFound.set(true);
        this.toast.error('Ressource introuvable', err.message || `Action écologique #${id} introuvable.`);
      }
    });
  }

  checkRegistration(actionId: number): void {
    const user = this.auth.currentUser();
    if (user) {
      this.studentService.getParticipations(user.id).pipe(takeUntil(this.destroy$)).subscribe({
        next: (parts) => {
          this.isRegistered.set(parts.some(p => p.actionEcologique.id === actionId));
        }
      });
    }
  }

  goBack(): void {
    this.router.navigate([this.auth.isAdmin() ? '/admin/actions' : '/app/activities']);
  }

  submitParticipation(): void {
    const act = this.action();
    const user = this.auth.currentUser();
    if (!act || !user) return;

    this.participationService.demander({
      etudiantId: user.id,
      actionEcologiqueId: act.id,
      commentaire: this.comment.trim() || undefined
    }).subscribe({
      next: () => {
        this.toast.success('Félicitations !', 'Votre inscription a été transmise.');
        this.openModal = false;
        this.isRegistered.set(true);
      },
      error: (err) => {
        this.toast.error('Erreur', err.message);
      }
    });
  }
}
