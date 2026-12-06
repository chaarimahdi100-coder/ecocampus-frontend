import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { StudentService } from '../../../core/services/student.service';
import { Etudiant } from '../../../shared/models/etudiant.model';
import { AttributionBadge } from '../../../shared/models/badge.model';
import { Participation } from '../../../shared/models/participation.model';
import { StatusPillComponent } from '../../../shared/components/status-pill/status-pill.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-student-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, StatusPillComponent, LoadingSpinnerComponent, EmptyStateComponent],
  template: `
    <div class="detail-page">
      <div class="nav-back">
        <a routerLink="/admin/students" class="btn btn-secondary btn-sm">← Retour à la liste</a>
        <a *ngIf="student() as st" [routerLink]="['/admin/students', st.id, 'edit']" class="btn btn-primary btn-sm">
          ✏️ Modifier cet étudiant
        </a>
      </div>

      <app-loading-spinner *ngIf="loading()"></app-loading-spinner>

      <app-empty-state
        *ngIf="!loading() && notFound()"
        icon="🔍"
        title="Étudiant introuvable (404)"
        description="Cet étudiant n'existe pas dans la base de données."
        actionLabel="Retour aux étudiants"
        (actionClicked)="goBack()"
      ></app-empty-state>

      <ng-container *ngIf="!loading() && student() as s">
        <div class="card mb-6">
          <div class="card-body profile-header">
            <div class="avatar">{{ s.prenom.charAt(0) }}{{ s.nom.charAt(0) }}</div>
            <div class="info">
              <h1>{{ s.prenom }} {{ s.nom }}</h1>
              <p class="email">{{ s.email | lowercase }}</p>
              <div class="meta-tags">
                <span class="badge-pill" [ngClass]="s.actif ? 'pill-success' : 'pill-danger'">
                  {{ s.actif ? 'Compte Actif' : 'Compte Inactif' }}
                </span>
                <span class="date-tag">Inscrit le {{ s.dateInscription | date:'dd/MM/yyyy' }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="card mb-6">
          <div class="card-header">
            <h3>🎖️ Badges obtenus ({{ badges().length }})</h3>
          </div>
          <div class="card-body">
            <p *ngIf="badges().length === 0" class="muted">Aucun badge débloqué pour le moment.</p>
            <div class="badges-grid" *ngIf="badges().length > 0">
              <div class="badge-box" *ngFor="let attr of badges()">
                <strong>🏆 {{ attr.badge.nom }}</strong>
                <app-status-pill [status]="attr.badge.niveau"></app-status-pill>
                <small>Obtenu le {{ attr.dateObtention | date:'dd/MM/yyyy' }} ({{ attr.pointsAuMomentObtention }} pts)</small>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3>🎯 Historique des Participations ({{ participations().length }})</h3>
          </div>
          <div class="card-body p-0">
            <p *ngIf="participations().length === 0" class="muted p-4">Aucune participation enregistrée.</p>
            <div class="table-responsive" *ngIf="participations().length > 0">
              <table class="table">
                <thead>
                  <tr>
                    <th>Action</th>
                    <th>Date</th>
                    <th>Statut</th>
                    <th>Points</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let p of participations()">
                    <td><strong>{{ p.actionEcologique.titre }}</strong></td>
                    <td>{{ p.dateParticipation | date:'dd/MM/yyyy' }}</td>
                    <td><app-status-pill [status]="p.statut"></app-status-pill></td>
                    <td>+{{ p.pointsObtenus }} pts</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </ng-container>
    </div>
  `,
  styles: [`
    .detail-page { display: flex; flex-direction: column; gap: 1.25rem; }
    .nav-back { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem; }
    .profile-header { display: flex; align-items: center; gap: 1.5rem; flex-wrap: wrap; }
    .avatar {
      width: 64px; height: 64px; border-radius: 50%; background: var(--color-primary-700);
      color: #fff; font-weight: 800; font-size: 1.5rem; display: flex; align-items: center; justify-content: center;
    }
    .email { color: var(--text-muted); margin-bottom: 0.5rem; }
    .meta-tags { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; }
    .date-tag { font-size: 0.8125rem; color: var(--text-muted); }
    .badges-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 1rem; }
    .badge-box {
      padding: 1rem; border: 1px solid var(--border-color); border-radius: var(--radius-sm);
      display: flex; flex-direction: column; gap: 0.5rem; background: #f8fafc;
    }
    .muted { color: var(--text-muted); font-size: 0.875rem; }
    .p-4 { padding: 1.25rem; }
    .p-0 { padding: 0 !important; }
    .mb-6 { margin-bottom: 1.5rem; }
  `]
})
export class StudentDetailComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private studentService = inject(StudentService);
  private toast = inject(ToastService);
  private destroy$ = new Subject<void>();

  loading = signal<boolean>(true);
  notFound = signal<boolean>(false);
  student = signal<Etudiant | null>(null);
  badges = signal<AttributionBadge[]>([]);
  participations = signal<Participation[]>([]);

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe(params => {
      const id = Number(params.get('id'));
      if (Number.isNaN(id) || id <= 0) {
        this.notFound.set(true);
        this.loading.set(false);
        return;
      }
      this.loadStudentDetails(id);
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadStudentDetails(id: number): void {
    this.loading.set(true);
    this.notFound.set(false);

    this.studentService.getById(id).pipe(takeUntil(this.destroy$)).subscribe({
      next: (s) => {
        this.student.set(s);
        this.loading.set(false);
        this.studentService.getBadges(id).pipe(takeUntil(this.destroy$)).subscribe(b => this.badges.set(b));
        this.studentService.getParticipations(id).pipe(takeUntil(this.destroy$)).subscribe(p => this.participations.set(p));
      },
      error: (err) => {
        this.loading.set(false);
        this.notFound.set(true);
        this.toast.error('Ressource introuvable', err.message || `Étudiant #${id} introuvable.`);
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/admin/students']);
  }
}
