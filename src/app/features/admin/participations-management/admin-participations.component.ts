import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ParticipationService } from '../../../core/services/participation.service';
import { Participation } from '../../../shared/models/participation.model';
import { StatusPillComponent } from '../../../shared/components/status-pill/status-pill.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { ToastService } from '../../../core/services/toast.service';
import { TruncatePipe } from '../../../shared/pipes/truncate.pipe';

@Component({
  selector: 'app-admin-participations',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    StatusPillComponent,
    LoadingSpinnerComponent,
    EmptyStateComponent,
    ModalComponent,
    TruncatePipe
  ],
  template: `
    <div class="admin-participations-page">
      <div class="page-header">
        <h1>Validation des Participations Étudiantes ✅</h1>
        <p>Validez les participations pour créditer les points éco-citoyens et débloquer les badges mérités.</p>
      </div>

      <!-- Filter Controls Toolbar -->
      <div class="toolbar-card card">
        <div class="card-body">
          <div class="toolbar-row">
            <div class="filter-tabs">
              <button
                class="tab-btn"
                [class.active]="filterStatus() === 'EN_ATTENTE'"
                (click)="filterStatus.set('EN_ATTENTE')"
              >
                ⏳ En Attente ({{ countByStatus('EN_ATTENTE') }})
              </button>
              <button
                class="tab-btn"
                [class.active]="filterStatus() === 'VALIDEE'"
                (click)="filterStatus.set('VALIDEE')"
              >
                ✓ Validées ({{ countByStatus('VALIDEE') }})
              </button>
              <button
                class="tab-btn"
                [class.active]="filterStatus() === 'REFUSEE'"
                (click)="filterStatus.set('REFUSEE')"
              >
                ✕ Refusées ({{ countByStatus('REFUSEE') }})
              </button>
              <button
                class="tab-btn"
                [class.active]="filterStatus() === 'ALL'"
                (click)="filterStatus.set('ALL')"
              >
                📋 Toutes ({{ participations().length }})
              </button>
            </div>

            <div class="search-box">
              <input
                type="text"
                class="form-control"
                placeholder="Rechercher étudiant ou action..."
                [(ngModel)]="searchQuery"
              />
            </div>
          </div>
        </div>
      </div>

      <app-loading-spinner *ngIf="loading()"></app-loading-spinner>

      <div class="card error-banner" *ngIf="!loading() && loadError()">
        <div class="card-body flex justify-between items-center">
          <span>⚠️ {{ loadError() }}</span>
          <button class="btn btn-sm btn-secondary" (click)="loadParticipations()">Réessayer</button>
        </div>
      </div>

      <app-empty-state
        *ngIf="!loading() && !loadError() && filteredParticipations().length === 0"
        title="Aucune participation dans cette catégorie"
        description="Toutes les demandes de cette catégorie ont été traitées ou aucune inscription n'a été trouvée."
      ></app-empty-state>

      <!-- Participations Table -->
      <div class="card" *ngIf="!loading() && !loadError() && filteredParticipations().length > 0">
        <div class="table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th>Étudiant</th>
                <th>Action Écologique</th>
                <th>Date</th>
                <th>Statut</th>
                <th>Points Action</th>
                <th>Points Attribués</th>
                <th>Commentaire</th>
                <th>Actions Arbitrage</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let p of filteredParticipations()">
                <td>
                  <strong>{{ p.etudiant.prenom }} {{ p.etudiant.nom }}</strong>
                  <div class="sub-text">{{ p.etudiant.email | lowercase }}</div>
                </td>
                <td>
                  <strong>{{ p.actionEcologique.titre }}</strong>
                  <div class="sub-text">{{ p.actionEcologique.lieu?.nom }}</div>
                </td>
                <td>{{ p.dateParticipation | date:'dd/MM/yyyy' }}</td>
                <td>
                  <app-status-pill [status]="p.statut"></app-status-pill>
                </td>
                <td>+{{ p.actionEcologique.points }} pts</td>
                <td>
                  <span class="points-val" [class.earned]="p.statut === 'VALIDEE'">
                    {{ p.pointsObtenus }} pts
                  </span>
                </td>
                <td>
                  <span class="comment-cell" [title]="p.commentaire || ''">
                    {{ (p.commentaire || '-') | truncate:40 }}
                  </span>
                </td>
                <td>
                  <div class="action-buttons-cell">
                    <!-- Validate Button -->
                    <button
                      *ngIf="p.statut !== 'VALIDEE'"
                      class="btn btn-sm btn-primary"
                      (click)="validerParticipation(p)"
                      title="Valider et attribuer les points"
                    >
                      Valider ✓
                    </button>

                    <!-- Refuse Button -->
                    <button
                      *ngIf="p.statut !== 'VALIDEE' && p.statut !== 'REFUSEE'"
                      class="btn btn-sm btn-secondary btn-refuse"
                      (click)="openRefuseModal(p)"
                      title="Refuser la participation"
                    >
                      Refuser ✕
                    </button>

                    <!-- Delete Button -->
                    <button
                      class="btn btn-sm btn-secondary btn-delete"
                      (click)="deleteParticipation(p.id)"
                      title="Supprimer définitivement"
                    >
                      🗑️
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Refusal Reason Modal -->
      <app-modal
        [isOpen]="participationToRefuse() !== null"
        title="Refuser la participation"
        confirmText="Confirmer le refus"
        confirmButtonClass="btn-danger"
        (close)="participationToRefuse.set(null)"
        (confirm)="confirmRefusal()"
      >
        <div *ngIf="participationToRefuse() as part">
          <p>
            Vous êtes sur le point de refuser la participation de
            <strong>{{ part.etudiant.prenom }} {{ part.etudiant.nom }}</strong> à l'action
            <em>"{{ part.actionEcologique.titre }}"</em>.
          </p>
          <div class="form-group mt-4">
            <label for="refuseComment">Motif du refus (optionnel) :</label>
            <textarea
              id="refuseComment"
              rows="3"
              class="form-control"
              [(ngModel)]="refusalReason"
              placeholder="Ex: Action non effectuée sur place..."
            ></textarea>
          </div>
        </div>
      </app-modal>
    </div>
  `,
  styles: [`
    .admin-participations-page {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .toolbar-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .filter-tabs {
      display: flex;
      background: #f1f5f9;
      border-radius: var(--radius-sm);
      padding: 3px;
      flex-wrap: wrap;
    }

    .tab-btn {
      border: none;
      background: transparent;
      padding: 6px 14px;
      font-size: 0.8125rem;
      font-weight: 600;
      color: var(--text-muted);
      border-radius: 4px;
      cursor: pointer;
      transition: all var(--transition-fast);

      &.active {
        background: #ffffff;
        color: var(--color-primary-800);
        box-shadow: var(--shadow-sm);
      }
    }

    .search-box {
      max-width: 280px;
      width: 100%;
    }

    .sub-text {
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    .points-val {
      font-weight: 700;
      color: var(--text-subtle);
      &.earned {
        color: var(--color-primary-700);
        font-weight: 800;
      }
    }

    .comment-cell {
      font-size: 0.8125rem;
      color: var(--text-muted);
      max-width: 150px;
      display: block;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .action-buttons-cell {
      display: flex;
      align-items: center;
      gap: 0.375rem;
    }

    .btn-refuse:hover {
      background-color: var(--color-danger-light);
      color: var(--color-danger);
      border-color: var(--color-danger);
    }

    .btn-delete:hover {
      background-color: #fee2e2;
    }

    .mt-4 {
      margin-top: 1rem;
    }
  `]
})
export class AdminParticipationsComponent implements OnInit {
  private participationService = inject(ParticipationService);
  private toast = inject(ToastService);

  loading = signal<boolean>(true);
  loadError = signal<string | null>(null);
  participations = signal<Participation[]>([]);
  filterStatus = signal<'ALL' | 'EN_ATTENTE' | 'VALIDEE' | 'REFUSEE'>('EN_ATTENTE');
  private searchQuerySignal = signal<string>('');

  get searchQuery(): string {
    return this.searchQuerySignal();
  }
  set searchQuery(val: string) {
    this.searchQuerySignal.set(val);
  }

  participationToRefuse = signal<Participation | null>(null);
  refusalReason: string = '';

  filteredParticipations = computed(() => {
    let list = this.participations();
    const st = this.filterStatus();
    if (st !== 'ALL') {
      list = list.filter(p => p.statut === st);
    }

    const q = this.searchQuerySignal().trim().toLowerCase();
    if (q) {
      list = list.filter(p =>
        p.etudiant.nom.toLowerCase().includes(q) ||
        p.etudiant.prenom.toLowerCase().includes(q) ||
        p.etudiant.email.toLowerCase().includes(q) ||
        p.actionEcologique.titre.toLowerCase().includes(q)
      );
    }

    return list;
  });

  ngOnInit(): void {
    this.loadParticipations();
  }

  loadParticipations(): void {
    this.loading.set(true);
    this.loadError.set(null);
    this.participationService.getAll().subscribe({
      next: (data) => {
        this.participations.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.loadError.set(err.message || 'Impossible de charger les participations.');
        this.toast.error('Erreur', this.loadError()!);
      }
    });
  }

  countByStatus(status: string): number {
    return this.participations().filter(p => p.statut === status).length;
  }

  validerParticipation(part: Participation): void {
    this.participationService.valider(part.id).subscribe({
      next: (validated) => {
        this.toast.success(
          'Participation validée !',
          `+${validated.pointsObtenus} points crédités à ${validated.etudiant.prenom} ${validated.etudiant.nom}. Évaluation automatique des badges déclenchée.`
        );
        this.participations.update(list => list.map(p => p.id === part.id ? validated : p));
      },
      error: (err) => {
        this.toast.error('Erreur', err.message);
      }
    });
  }

  openRefuseModal(part: Participation): void {
    this.participationToRefuse.set(part);
    this.refusalReason = '';
  }

  confirmRefusal(): void {
    const part = this.participationToRefuse();
    if (!part) return;

    this.participationService.refuser(part.id, this.refusalReason.trim() || undefined).subscribe({
      next: (refused) => {
        this.toast.info('Participation refusée', 'Le statut a été mis à jour.');
        this.participationToRefuse.set(null);
        this.participations.update(list => list.map(p => p.id === part.id ? refused : p));
      },
      error: (err) => {
        this.toast.error('Erreur', err.message);
      }
    });
  }

  deleteParticipation(id: number): void {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet enregistrement ?')) return;

    this.participationService.delete(id).subscribe({
      next: () => {
        this.toast.success('Supprimé', 'La participation a été supprimée.');
        this.participations.update(list => list.filter(p => p.id !== id));
      },
      error: (err) => {
        this.toast.error('Erreur', err.message);
      }
    });
  }
}
