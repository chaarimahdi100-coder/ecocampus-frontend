import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { ReportService } from '../../../core/services/report.service';
import { Signalement } from '../../../shared/models/signalement.model';
import { StatusPillComponent } from '../../../shared/components/status-pill/status-pill.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { ToastService } from '../../../core/services/toast.service';
import { TruncatePipe } from '../../../shared/pipes/truncate.pipe';

@Component({
  selector: 'app-report-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    StatusPillComponent,
    LoadingSpinnerComponent,
    EmptyStateComponent,
    TruncatePipe
  ],
  template: `
    <div class="reports-page">
      <div class="page-header">
        <div class="header-content">
          <div>
            <h1>Signalement d'Anomalies Écologiques</h1>
            <p>Alertez la communauté sur les fuites d'eau, gaspillages d'énergie et déchets sur le campus.</p>
          </div>
          <a routerLink="/app/reports/new" class="btn btn-primary btn-sm">
            ⚠️ Déclarer un incident
          </a>
        </div>
      </div>

      <app-loading-spinner *ngIf="loading()"></app-loading-spinner>

      <div class="card error-banner" *ngIf="!loading() && loadError()">
        <div class="card-body flex justify-between items-center">
          <span>⚠️ {{ loadError() }}</span>
          <button class="btn btn-sm btn-secondary" (click)="loadData()">Réessayer</button>
        </div>
      </div>

      <app-empty-state
        *ngIf="!loading() && !loadError() && reports().length === 0"
        icon="🕊️"
        title="Aucun incident signalé"
        description="Le campus est en ordre ! Si vous remarquez une anomalie écologique, n'hésitez pas à la signaler."
        actionLabel="Faire un signalement"
        (actionClicked)="goToCreate()"
      ></app-empty-state>

      <!-- Grid of Incident Reports -->
      <div class="grid-cols-3" *ngIf="!loading() && !loadError() && reports().length > 0">
        <div class="card card-hoverable report-card" *ngFor="let rep of reports()">
          <div class="report-header">
            <app-status-pill [status]="rep.typeProbleme"></app-status-pill>
            <app-status-pill [status]="rep.statut"></app-status-pill>
          </div>

          <div class="card-body">
            <h3 class="report-title">{{ rep.titre }}</h3>
            <p class="report-desc">{{ rep.description | truncate:115 }}</p>

            <div class="report-meta">
              <div class="meta-row">
                <span>📍</span>
                <span><strong>Lieu :</strong> {{ rep.lieu?.nom }} ({{ rep.lieu?.batiment }})</span>
              </div>
              <div class="meta-row">
                <span>🗓️</span>
                <span><strong>Signalé le :</strong> {{ rep.dateSignalement | date:'dd/MM/yyyy' }}</span>
              </div>
              <div class="meta-row">
                <span>👤</span>
                <span><strong>Émetteur :</strong> {{ rep.etudiant?.prenom }} {{ rep.etudiant?.nom }}</span>
              </div>
            </div>
          </div>

          <div class="card-footer">
            <a [routerLink]="['/app/reports', rep.id]" class="btn btn-secondary btn-sm w-full">
              Consulter les détails →
            </a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .reports-page { display: flex; flex-direction: column; gap: 1.5rem; }
    .header-content { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem; }
    .report-card { display: flex; flex-direction: column; justify-content: space-between; }
    .report-header {
      padding: 1rem 1.25rem; background: #f8fafc; border-bottom: 1px solid var(--border-color);
      display: flex; align-items: center; justify-content: space-between; gap: 0.5rem;
    }
    .report-title { font-size: 1.0625rem; margin-bottom: 0.5rem; }
    .report-desc { font-size: 0.8125rem; color: var(--text-muted); line-height: 1.5; margin-bottom: 1.25rem; }
    .report-meta {
      display: flex; flex-direction: column; gap: 0.375rem; font-size: 0.75rem;
      color: var(--text-muted); border-top: 1px solid var(--border-color); padding-top: 0.75rem;
    }
    .meta-row { display: flex; align-items: center; gap: 0.5rem; }
    .w-full { width: 100%; }
  `]
})
export class ReportListComponent implements OnInit {
  private reportService = inject(ReportService);
  private toast = inject(ToastService);
  private router = inject(Router);

  loading = signal<boolean>(true);
  loadError = signal<string | null>(null);
  reports = signal<Signalement[]>([]);

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading.set(true);
    this.loadError.set(null);

    this.reportService.getAll().subscribe({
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

  goToCreate(): void {
    this.router.navigate(['/app/reports/new']);
  }
}
