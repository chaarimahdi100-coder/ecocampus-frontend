import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { ReportService } from '../../../core/services/report.service';
import { AuthService } from '../../../core/auth/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { Signalement, StatutSignalement } from '../../../shared/models/signalement.model';
import { StatusPillComponent } from '../../../shared/components/status-pill/status-pill.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { StatutLabelPipe } from '../../../shared/pipes/statut-label.pipe';

@Component({
  selector: 'app-report-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, StatusPillComponent, LoadingSpinnerComponent, EmptyStateComponent, StatutLabelPipe],
  template: `
    <div class="detail-page">
      <div class="nav-back">
        <a [routerLink]="auth.isAdmin() ? '/admin/reports' : '/app/reports'" class="btn btn-secondary btn-sm">
          ← Retour aux signalements
        </a>
      </div>

      <app-loading-spinner *ngIf="loading()"></app-loading-spinner>

      <app-empty-state
        *ngIf="!loading() && notFound()"
        icon="🔍"
        title="Signalement introuvable (404)"
        description="Ce signalement n'existe pas ou a été supprimé."
        actionLabel="Retour aux signalements"
        (actionClicked)="goBack()"
      ></app-empty-state>

      <div class="card detail-card" *ngIf="!loading() && report() as rep">
        <div class="card-header detail-header">
          <div>
            <div class="tags-row">
              <app-status-pill [status]="rep.typeProbleme"></app-status-pill>
              <app-status-pill [status]="rep.statut"></app-status-pill>
            </div>
            <h1>{{ rep.titre }}</h1>
          </div>
          <span class="type-text">{{ rep.typeProbleme | statutLabel }}</span>
        </div>

        <div class="card-body">
          <h3>Description de l'incident</h3>
          <p class="desc-text">{{ rep.description }}</p>

          <div class="info-grid">
            <div class="info-box">
              <div class="box-label">📍 Lieu</div>
              <div class="box-val">{{ rep.lieu.nom }} ({{ rep.lieu.batiment }})</div>
            </div>
            <div class="info-box">
              <div class="box-label">🗓️ Date de signalement</div>
              <div class="box-val">{{ rep.dateSignalement | date:'dd/MM/yyyy' }}</div>
            </div>
            <div class="info-box">
              <div class="box-label">👤 Émetteur</div>
              <div class="box-val">{{ rep.etudiant.prenom }} {{ rep.etudiant.nom }}</div>
              <div class="box-sub">{{ rep.etudiant.email | lowercase }}</div>
            </div>
          </div>
        </div>

        <div class="card-footer admin-actions" *ngIf="auth.isAdmin()">
          <span class="muted">Traiter ce signalement :</span>
          <div class="btn-row">
            <button *ngIf="rep.statut !== 'EN_COURS'" class="btn btn-sm btn-secondary" (click)="updateStatus('EN_COURS')">
              Passer En cours
            </button>
            <button *ngIf="rep.statut !== 'RESOLU'" class="btn btn-sm btn-primary" (click)="updateStatus('RESOLU')">
              Marquer Résolu ✓
            </button>
            <button *ngIf="rep.statut !== 'REJETE'" class="btn btn-sm btn-danger" (click)="updateStatus('REJETE')">
              Rejeter ✕
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .detail-page { display: flex; flex-direction: column; gap: 1.25rem; }
    .detail-card { max-width: 840px; width: 100%; margin: 0 auto; }
    .detail-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; flex-wrap: wrap; }
    .tags-row { display: flex; gap: 0.5rem; margin-bottom: 0.5rem; }
    .type-text { font-size: 0.8125rem; font-weight: 700; color: var(--text-muted); }
    .desc-text { font-size: 0.9375rem; line-height: 1.6; margin: 0.75rem 0 1.5rem 0; }
    .info-grid {
      display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem;
      @media (max-width: 700px) { grid-template-columns: 1fr; }
    }
    .info-box {
      padding: 1rem; background: #f8fafc; border: 1px solid var(--border-color); border-radius: var(--radius-sm);
    }
    .box-label { font-size: 0.75rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase; }
    .box-val { font-size: 0.9375rem; font-weight: 700; margin-top: 0.25rem; }
    .box-sub { font-size: 0.75rem; color: var(--text-muted); }
    .admin-actions { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem; }
    .btn-row { display: flex; gap: 0.5rem; flex-wrap: wrap; }
    .muted { font-size: 0.875rem; color: var(--text-muted); font-weight: 600; }
  `]
})
export class ReportDetailComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private reportService = inject(ReportService);
  readonly auth = inject(AuthService);
  private toast = inject(ToastService);
  private destroy$ = new Subject<void>();

  loading = signal<boolean>(true);
  notFound = signal<boolean>(false);
  report = signal<Signalement | null>(null);

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe(params => {
      const id = Number(params.get('id'));
      if (Number.isNaN(id) || id <= 0) {
        this.notFound.set(true);
        this.loading.set(false);
        return;
      }
      this.loadReport(id);
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadReport(id: number): void {
    this.loading.set(true);
    this.notFound.set(false);
    this.reportService.getById(id).pipe(takeUntil(this.destroy$)).subscribe({
      next: (data) => {
        this.report.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.notFound.set(true);
        this.toast.error('Ressource introuvable', err.message || `Signalement #${id} introuvable.`);
      }
    });
  }

  updateStatus(nouveauStatut: StatutSignalement): void {
    const rep = this.report();
    if (!rep) return;

    this.reportService.updateStatut(rep.id, { statut: nouveauStatut }).pipe(takeUntil(this.destroy$)).subscribe({
      next: (updated) => {
        this.report.set(updated);
        this.toast.success('Statut mis à jour', `Le signalement est désormais "${updated.statut}".`);
      },
      error: (err) => this.toast.error('Erreur', err.message)
    });
  }

  goBack(): void {
    this.router.navigate([this.auth.isAdmin() ? '/admin/reports' : '/app/reports']);
  }
}
