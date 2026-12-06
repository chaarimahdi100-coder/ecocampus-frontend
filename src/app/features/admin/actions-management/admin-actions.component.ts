import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { ActionService } from '../../../core/services/action.service';
import { ActionEcologique, ActionPopulaireDTO } from '../../../shared/models/action.model';
import { StatusPillComponent } from '../../../shared/components/status-pill/status-pill.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-admin-actions',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    StatusPillComponent,
    LoadingSpinnerComponent,
    EmptyStateComponent
  ],
  template: `
    <div class="admin-actions-page">
      <div class="page-header">
        <div class="header-content">
          <div>
            <h1>Gestion des Actions Écologiques 🌱</h1>
            <p>Créez, modifiez, planifiez ou annulez les challenges environnementaux du campus.</p>
          </div>
          <a routerLink="/admin/actions/new" class="btn btn-primary btn-sm">
            + Nouvelle Action
          </a>
        </div>
      </div>

      <!-- Popular Actions Highlight (JPQL #3) -->
      <div class="card mb-6 popular-card" *ngIf="popularActions().length > 0">
        <div class="card-header">
          <h3>🔥 Actions les Plus Populaires (JPQL #3)</h3>
          <span class="sub-text">Classées par nombre total d'inscriptions</span>
        </div>
        <div class="card-body">
          <div class="popular-grid">
            <div class="popular-item" *ngFor="let pop of popularActions().slice(0, 4); let idx = index">
              <div class="pop-rank">#{{ idx + 1 }}</div>
              <div class="pop-details">
                <div class="pop-title">{{ pop.titre }}</div>
                <div class="pop-stats">
                  <span>🎯 {{ pop.nombreParticipations }} inscriptions</span>
                  <span>🌟 {{ pop.points }} pts</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <app-loading-spinner *ngIf="loading()"></app-loading-spinner>

      <div class="card error-banner" *ngIf="!loading() && loadError()">
        <div class="card-body flex justify-between items-center">
          <span>⚠️ {{ loadError() }}</span>
          <button class="btn btn-sm btn-secondary" (click)="loadData()">Réessayer</button>
        </div>
      </div>

      <!-- Actions Table -->
      <div class="card" *ngIf="!loading() && !loadError()">
        <div class="card-header">
          <h3>Catalogue Complet des Actions ({{ actions().length }})</h3>
        </div>
        <div class="card-body p-0">
          <app-empty-state
            *ngIf="actions().length === 0"
            title="Aucune action enregistrée"
            description="Créez votre première action écologique pour mobiliser le campus."
            actionLabel="Créer une action"
            (actionClicked)="goToCreate()"
          ></app-empty-state>

          <div class="table-responsive" *ngIf="actions().length > 0">
            <table class="table">
              <thead>
                <tr>
                  <th>Titre & Catégorie</th>
                  <th>Lieu</th>
                  <th>Points</th>
                  <th>Dates (Début → Fin)</th>
                  <th>Statut</th>
                  <th>Capacité</th>
                  <th>Opérations</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let act of actions()">
                  <td>
                    <a [routerLink]="['/admin/actions', act.id]"><strong>{{ act.titre }}</strong></a>
                    <div class="sub-text">{{ (act.categorie?.nom || 'Sans catégorie') | uppercase }}</div>
                  </td>
                  <td>{{ act.lieu?.nom || 'Campus' }}</td>
                  <td>
                    <span class="badge-pill pill-warning">+{{ act.points }} pts</span>
                  </td>
                  <td>
                    <span class="date-range">{{ act.dateDebut | date:'dd/MM/yyyy' }} → {{ act.dateFin | date:'dd/MM/yyyy' }}</span>
                  </td>
                  <td>
                    <app-status-pill [status]="act.statut"></app-status-pill>
                  </td>
                  <td>{{ act.capaciteMax }} places</td>
                  <td>
                    <div class="btn-group">
                      <a [routerLink]="['/admin/actions', act.id]" class="btn btn-sm btn-secondary" title="Détails">
                        👁️
                      </a>
                      <a [routerLink]="['/admin/actions', act.id, 'edit']" class="btn btn-sm btn-secondary" title="Modifier">
                        ✏️
                      </a>
                      <button
                        *ngIf="act.statut !== 'ANNULEE' && act.statut !== 'TERMINEE'"
                        class="btn btn-sm btn-secondary btn-cancel"
                        (click)="annulerAction(act.id)"
                        title="Annuler l'action"
                      >
                        Annuler
                      </button>
                      <button class="btn btn-sm btn-secondary btn-del" (click)="deleteAction(act.id)" title="Supprimer">
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-actions-page { display: flex; flex-direction: column; gap: 1.5rem; }
    .header-content { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem; }
    .popular-card {
      background: linear-gradient(180deg, #ffffff 0%, #f0fdf4 100%);
      border-color: var(--color-primary-200);
    }
    .popular-grid {
      display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1rem;
      @media (max-width: 900px) { grid-template-columns: 1fr 1fr; }
      @media (max-width: 500px) { grid-template-columns: 1fr; }
    }
    .popular-item {
      background: #ffffff; border: 1px solid var(--border-color); border-radius: var(--radius-sm);
      padding: 0.875rem; display: flex; align-items: center; gap: 0.75rem;
    }
    .pop-rank { font-size: 1.25rem; font-weight: 800; color: var(--color-primary-700); }
    .pop-title {
      font-size: 0.875rem; font-weight: 700; color: var(--text-main);
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 140px;
    }
    .pop-stats { font-size: 0.6875rem; color: var(--text-muted); display: flex; gap: 0.5rem; }
    .sub-text { font-size: 0.75rem; color: var(--text-muted); }
    .date-range { font-size: 0.8125rem; white-space: nowrap; }
    .btn-group { display: flex; align-items: center; gap: 0.25rem; }
    .btn-cancel:hover { background-color: var(--color-accent-amber-light); color: #b45309; }
    .btn-del:hover { background-color: #fee2e2; }
    .mb-6 { margin-bottom: 1.5rem; }
    .p-0 { padding: 0 !important; }
  `]
})
export class AdminActionsComponent implements OnInit {
  private actionService = inject(ActionService);
  private toast = inject(ToastService);
  private router = inject(Router);

  loading = signal<boolean>(true);
  loadError = signal<string | null>(null);
  actions = signal<ActionEcologique[]>([]);
  popularActions = signal<ActionPopulaireDTO[]>([]);

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading.set(true);
    this.loadError.set(null);

    this.actionService.getAll().subscribe({
      next: (acts) => {
        this.actions.set(acts);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.loadError.set(err.message || 'Impossible de charger les actions.');
        this.toast.error('Erreur', this.loadError()!);
      }
    });

    this.actionService.getPopulaires().subscribe({
      next: (pops) => this.popularActions.set(pops)
    });
  }

  goToCreate(): void {
    this.router.navigate(['/admin/actions/new']);
  }

  annulerAction(id: number): void {
    if (!confirm('Voulez-vous vraiment annuler cette action écologique ?')) return;

    this.actionService.annuler(id).subscribe({
      next: (cancelled) => {
        this.toast.info('Action annulée', `"${cancelled.titre}" est désormais marquée comme annulée.`);
        this.actions.update(list => list.map(a => a.id === id ? cancelled : a));
      },
      error: (err) => this.toast.error('Erreur', err.message)
    });
  }

  deleteAction(id: number): void {
    if (!confirm('Supprimer définitivement cette action et toutes ses participations ?')) return;

    this.actionService.delete(id).subscribe({
      next: () => {
        this.toast.success('Supprimée', 'L’action a été retirée du campus.');
        this.actions.update(list => list.filter(a => a.id !== id));
      },
      error: (err) => this.toast.error('Erreur', err.message)
    });
  }
}
