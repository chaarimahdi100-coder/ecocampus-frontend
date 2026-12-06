import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ReportService } from '../../../core/services/report.service';
import { Signalement, StatutSignalement } from '../../../shared/models/signalement.model';
import { StatusPillComponent } from '../../../shared/components/status-pill/status-pill.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { ToastService } from '../../../core/services/toast.service';
import { TruncatePipe } from '../../../shared/pipes/truncate.pipe';

@Component({
  selector: 'app-admin-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, StatusPillComponent, LoadingSpinnerComponent, EmptyStateComponent, TruncatePipe],
  template: `
    <div class="admin-reports-page">
      <div class="page-header">
        <h1>Traitement des Signalements d'Incidents 🚨</h1>
        <p>Gérez les anomalies signalées par les étudiants et suivez les interventions sur le campus.</p>
      </div>

      <!-- Filter Tabs -->
      <div class="toolbar-card card">
        <div class="card-body">
          <div class="toolbar-row">
            <div class="filter-tabs">
              <button
                class="tab-btn"
                [class.active]="filterMode() === 'en-attente'"
                (click)="switchFilter('en-attente')"
              >
                ⏳ En Attente (FIFO JPQL #4)
              </button>
              <button
                class="tab-btn"
                [class.active]="filterMode() === 'all'"
                (click)="switchFilter('all')"
              >
                📋 Tous les Signalements
              </button>
            </div>
          </div>
        </div>
      </div>

      <app-loading-spinner *ngIf="loading()"></app-loading-spinner>

      <div class="card error-banner" *ngIf="!loading() && loadError()">
        <div class="card-body flex justify-between items-center">
          <span>⚠️ {{ loadError() }}</span>
          <button class="btn btn-sm btn-secondary" (click)="loadReports()">Réessayer</button>
        </div>
      </div>

      <app-empty-state
        *ngIf="!loading() && !loadError() && reports().length === 0"
        title="Aucun signalement trouvé"
        description="Il n'y a aucun incident à traiter dans cette file."
      ></app-empty-state>

      <!-- Reports Table -->
      <div class="card" *ngIf="!loading() && !loadError() && reports().length > 0">
        <div class="table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th>Incident & Description</th>
                <th>Type d'anomalie</th>
                <th>Lieu</th>
                <th>Émetteur</th>
                <th>Date</th>
                <th>Statut</th>
                <th>Faire Évoluer Statut</th>
                <th>Supprimer</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let rep of reports()">
                <td>
                  <a [routerLink]="['/admin/reports', rep.id]"><strong>{{ rep.titre }}</strong></a>
                  <div class="desc-text">{{ rep.description | truncate:90 }}</div>
                </td>
                <td>
                  <app-status-pill [status]="rep.typeProbleme"></app-status-pill>
                </td>
                <td>
                  <strong>{{ rep.lieu?.nom }}</strong>
                  <div class="sub-text">{{ rep.lieu?.batiment }}</div>
                </td>
                <td>
                  {{ rep.etudiant?.prenom }} {{ rep.etudiant?.nom }}
                  <div class="sub-text">{{ rep.etudiant?.email | lowercase }}</div>
                </td>
                <td>{{ rep.dateSignalement | date:'dd/MM/yyyy' }}</td>
                <td>
                  <app-status-pill [status]="rep.statut"></app-status-pill>
                </td>
                <td>
                  <div class="status-actions">
                    <button
                      *ngIf="rep.statut !== 'EN_COURS'"
                      class="btn btn-sm btn-secondary"
                      (click)="changeStatut(rep.id, 'EN_COURS')"
                    >
                      En cours
                    </button>
                    <button
                      *ngIf="rep.statut !== 'RESOLU'"
                      class="btn btn-sm btn-primary"
                      (click)="changeStatut(rep.id, 'RESOLU')"
                    >
                      Résolu ✓
                    </button>
                    <button
                      *ngIf="rep.statut !== 'REJETE'"
                      class="btn btn-sm btn-secondary btn-reject"
                      (click)="changeStatut(rep.id, 'REJETE')"
                    >
                      Rejeter ✕
                    </button>
                  </div>
                </td>
                <td>
                  <button class="btn btn-sm btn-secondary btn-del" (click)="deleteReport(rep.id)" title="Supprimer">
                    🗑️
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-reports-page {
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

    .sub-text {
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    .desc-text {
      font-size: 0.8125rem;
      color: var(--text-muted);
      max-width: 260px;
      margin-top: 2px;
      line-height: 1.4;
    }

    .status-actions {
      display: flex;
      align-items: center;
      gap: 0.375rem;
      flex-wrap: wrap;
    }

    .btn-reject:hover {
      background: var(--color-danger-light);
      color: var(--color-danger);
    }

    .btn-del:hover {
      background: #fee2e2;
    }
  `]
})
export class AdminReportsComponent implements OnInit {
  private reportService = inject(ReportService);
  private toast = inject(ToastService);

  loading = signal<boolean>(true);
  loadError = signal<string | null>(null);
  filterMode = signal<'en-attente' | 'all'>('en-attente');
  reports = signal<Signalement[]>([]);

  ngOnInit(): void {
    this.loadReports();
  }

  switchFilter(mode: 'en-attente' | 'all'): void {
    this.filterMode.set(mode);
    this.loadReports();
  }

  loadReports(): void {
    this.loading.set(true);
    this.loadError.set(null);
    const obs = this.filterMode() === 'en-attente'
      ? this.reportService.getEnAttente()
      : this.reportService.getAll();

    obs.subscribe({
      next: (data) => {
        this.reports.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.loadError.set(err.message || 'Impossible de charger les signalements.');
        this.toast.error('Erreur', this.loadError()!);
      }
    });
  }

  changeStatut(id: number, nouveauStatut: StatutSignalement): void {
    this.reportService.updateStatut(id, { statut: nouveauStatut }).subscribe({
      next: (updated) => {
        this.toast.success('Statut mis à jour', `Le signalement est maintenant "${updated.statut}".`);
        if (this.filterMode() === 'en-attente' && nouveauStatut !== 'EN_ATTENTE') {
          this.reports.update(list => list.filter(r => r.id !== id));
        } else {
          this.reports.update(list => list.map(r => r.id === id ? updated : r));
        }
      },
      error: (err) => {
        this.toast.error('Erreur', err.message);
      }
    });
  }

  deleteReport(id: number): void {
    if (!confirm('Voulez-vous supprimer ce signalement ?')) return;

    this.reportService.delete(id).subscribe({
      next: () => {
        this.toast.success('Supprimé', 'Le signalement a été supprimé.');
        this.reports.update(list => list.filter(r => r.id !== id));
      },
      error: (err) => {
        this.toast.error('Erreur', err.message);
      }
    });
  }
}
