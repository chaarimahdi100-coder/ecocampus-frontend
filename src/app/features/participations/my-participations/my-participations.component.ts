import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { StudentService } from '../../../core/services/student.service';
import { ParticipationService } from '../../../core/services/participation.service';
import { AuthService } from '../../../core/auth/auth.service';
import { Participation } from '../../../shared/models/participation.model';
import { StatusPillComponent } from '../../../shared/components/status-pill/status-pill.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { ToastService } from '../../../core/services/toast.service';
import { TruncatePipe } from '../../../shared/pipes/truncate.pipe';

@Component({
  selector: 'app-my-participations',
  standalone: true,
  imports: [CommonModule, RouterModule, StatusPillComponent, LoadingSpinnerComponent, EmptyStateComponent, TruncatePipe],
  template: `
    <div class="participations-page">
      <div class="page-header">
        <h1>Mes Participations Écologiques</h1>
        <p>Suivez l'historique et le statut de vos engagements sur le campus.</p>
      </div>

      <app-loading-spinner *ngIf="loading()"></app-loading-spinner>

      <div class="card" *ngIf="!loading() && loadError()">
        <div class="card-body">
          ⚠️ {{ loadError() }}
          <button class="btn btn-sm btn-secondary" (click)="loadParticipations()">Réessayer</button>
        </div>
      </div>

      <app-empty-state
        *ngIf="!loading() && !loadError() && participations().length === 0"
        icon="🎯"
        title="Aucune participation enregistrée"
        description="Vous n'avez pas encore rejoint d'action écologique. Découvrez les challenges ouverts dès maintenant !"
        actionLabel="Découvrir les actions"
        (actionClicked)="goToActivities()"
      ></app-empty-state>

      <div class="card" *ngIf="!loading() && !loadError() && participations().length > 0">
        <div class="table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th>Action Écologique</th>
                <th>Catégorie</th>
                <th>Date d'inscription</th>
                <th>Statut</th>
                <th>Points Obtenus</th>
                <th>Commentaire</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let p of participations()">
                <td>
                  <a [routerLink]="['/app/activities', p.actionEcologique.id]">
                    <strong>{{ p.actionEcologique.titre }}</strong>
                  </a>
                  <div class="sub-text">{{ p.actionEcologique.lieu?.nom }}</div>
                </td>
                <td>{{ (p.actionEcologique.categorie?.nom || '-') | uppercase }}</td>
                <td>{{ p.dateParticipation | date:'dd/MM/yyyy' }}</td>
                <td>
                  <app-status-pill [status]="p.statut"></app-status-pill>
                </td>
                <td>
                  <span class="points-tag" [class.earned]="p.statut === 'VALIDEE'">
                    {{ p.pointsObtenus }} pts
                  </span>
                </td>
                <td>
                  <span class="comment-text" [title]="p.commentaire || ''">
                    {{ (p.commentaire || 'Aucun commentaire') | truncate:40 }}
                  </span>
                </td>
                <td>
                  <button
                    *ngIf="p.statut === 'EN_ATTENTE'"
                    class="btn btn-sm btn-secondary delete-btn"
                    (click)="cancelParticipation(p.id)"
                    title="Annuler l'inscription"
                  >
                    Annuler
                  </button>
                  <span *ngIf="p.statut !== 'EN_ATTENTE'" class="immutable-text">-</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .participations-page {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .page-header h1 {
      font-size: 1.625rem;
      margin-bottom: 0.25rem;
    }

    .sub-text {
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    .points-tag {
      font-weight: 700;
      color: var(--text-muted);
      &.earned {
        color: var(--color-primary-700);
        font-weight: 800;
      }
    }

    .comment-text {
      font-size: 0.8125rem;
      color: var(--text-muted);
      max-width: 200px;
      display: block;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .immutable-text {
      color: var(--text-subtle);
    }

    .delete-btn {
      color: var(--color-danger);
      &:hover {
        background-color: var(--color-danger-light);
        border-color: var(--color-danger);
      }
    }
  `]
})
export class MyParticipationsComponent implements OnInit {
  private studentService = inject(StudentService);
  private participationService = inject(ParticipationService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  private router = inject(Router);

  loading = signal<boolean>(true);
  loadError = signal<string | null>(null);
  participations = signal<Participation[]>([]);

  ngOnInit(): void {
    this.loadParticipations();
  }

  loadParticipations(): void {
    const user = this.auth.currentUser();
    if (!user) return;

    this.loading.set(true);
    this.loadError.set(null);
    this.studentService.getParticipations(user.id).subscribe({
      next: (data) => {
        this.participations.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.loadError.set(err.message || 'Impossible de charger vos participations.');
      }
    });
  }

  cancelParticipation(id: number): void {
    if (!confirm('Êtes-vous sûr de vouloir annuler cette inscription ?')) return;

    this.participationService.delete(id).subscribe({
      next: () => {
        this.toast.success('Inscription annulée', 'Votre participation a été supprimée.');
        this.participations.update(list => list.filter(p => p.id !== id));
      },
      error: (err) => {
        this.toast.error('Erreur', err.message);
      }
    });
  }

  goToActivities(): void {
    this.router.navigate(['/app/activities']);
  }
}
