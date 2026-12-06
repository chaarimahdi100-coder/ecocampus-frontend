import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ActionService } from '../../../core/services/action.service';
import { ParticipationService } from '../../../core/services/participation.service';
import { ReportService } from '../../../core/services/report.service';
import { StudentService } from '../../../core/services/student.service';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { StatusPillComponent } from '../../../shared/components/status-pill/status-pill.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, StatCardComponent, LoadingSpinnerComponent, StatusPillComponent],
  template: `
    <div class="admin-dashboard-page">
      <div class="page-header">
        <div>
          <h1>Console d'Administration ÉcoCampus 🛡️</h1>
          <p>Supervisez l'impact environnemental, validez les participations et traitez les signalements du campus.</p>
        </div>
      </div>

      <app-loading-spinner *ngIf="loading()"></app-loading-spinner>

      <ng-container *ngIf="!loading()">
        <!-- 4 KPI Stat Cards -->
        <div class="grid-cols-4 kpi-row">
          <app-stat-card
            label="Participations en attente"
            [value]="pendingParticipations().length"
            subtext="Nécessitent validation"
            theme="amber"
          >
            <span icon>⏳</span>
          </app-stat-card>

          <app-stat-card
            label="Signalements urgents"
            [value]="pendingReports().length"
            subtext="Incidents non résolus"
            theme="danger"
          >
            <span icon>🚨</span>
          </app-stat-card>

          <app-stat-card
            label="Actions Écologiques"
            [value]="totalActions()"
            subtext="Challenges sur le campus"
            theme="emerald"
          >
            <span icon>🌿</span>
          </app-stat-card>

          <app-stat-card
            label="Étudiants Inscrits"
            [value]="totalStudents()"
            subtext="Comptes éco-citoyens"
            theme="purple"
          >
            <span icon>🎓</span>
          </app-stat-card>
        </div>

        <!-- Quick Access Navigation Grid -->
        <div class="grid-cols-3 action-shortcuts">
          <a routerLink="/admin/participations" class="card card-hoverable shortcut-card">
            <div class="card-body">
              <div class="shortcut-icon icon-amber">✅</div>
              <h3>Valider les Participations</h3>
              <p>Attribuez les points et déclenchez l'attribution automatique des badges aux étudiants.</p>
              <div class="shortcut-badge" *ngIf="pendingParticipations().length > 0">
                {{ pendingParticipations().length }} en attente
              </div>
            </div>
          </a>

          <a routerLink="/admin/reports" class="card card-hoverable shortcut-card">
            <div class="card-body">
              <div class="shortcut-icon icon-danger">⚠️</div>
              <h3>Traiter les Signalements</h3>
              <p>Prenez en charge les fuites d'eau, anomalies énergétiques et dépôts sauvages.</p>
              <div class="shortcut-badge badge-danger" *ngIf="pendingReports().length > 0">
                {{ pendingReports().length }} en attente (FIFO)
              </div>
            </div>
          </a>

          <a routerLink="/admin/actions" class="card card-hoverable shortcut-card">
            <div class="card-body">
              <div class="shortcut-icon icon-emerald">🌱</div>
              <h3>Gérer les Actions</h3>
              <p>Créez de nouveaux challenges écologiques, fixez les seuils et suivez la popularité.</p>
            </div>
          </a>
        </div>

        <!-- Two Columns: Urgent Queues -->
        <div class="dashboard-columns">
          <!-- Pending Participations Queue -->
          <div class="card">
            <div class="card-header">
              <h3>Participations en attente d'arbitrage</h3>
              <a routerLink="/admin/participations" class="btn btn-sm btn-secondary">Tout gérer</a>
            </div>
            <div class="card-body p-0">
              <div class="empty-notice" *ngIf="pendingParticipations().length === 0">
                ✓ Aucune participation en attente. Toutes les demandes ont été traitées !
              </div>

              <div class="table-responsive" *ngIf="pendingParticipations().length > 0">
                <table class="table">
                  <thead>
                    <tr>
                      <th>Étudiant</th>
                      <th>Action</th>
                      <th>Points</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let p of pendingParticipations().slice(0, 5)">
                      <td>
                        <strong>{{ p.etudiant.prenom }} {{ p.etudiant.nom }}</strong>
                        <div class="sub-text">{{ p.etudiant.email | lowercase }}</div>
                      </td>
                      <td>{{ p.actionEcologique.titre }}</td>
                      <td>+{{ p.actionEcologique.points }} pts</td>
                      <td>{{ p.dateParticipation | date:'dd/MM/yyyy' }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- Urgent Reports Queue -->
          <div class="card">
            <div class="card-header">
              <h3>Signalements en attente (Ordre FIFO)</h3>
              <a routerLink="/admin/reports" class="btn btn-sm btn-secondary">Traiter</a>
            </div>
            <div class="card-body p-0">
              <div class="empty-notice" *ngIf="pendingReports().length === 0">
                ✓ Aucun signalement d'incident en attente.
              </div>

              <div class="table-responsive" *ngIf="pendingReports().length > 0">
                <table class="table">
                  <thead>
                    <tr>
                      <th>Incident</th>
                      <th>Type</th>
                      <th>Lieu</th>
                      <th>Signalé le</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let r of pendingReports().slice(0, 5)">
                      <td>
                        <strong>{{ r.titre }}</strong>
                        <div class="sub-text">{{ r.etudiant?.prenom }} {{ r.etudiant?.nom }}</div>
                      </td>
                      <td>
                        <app-status-pill [status]="r.typeProbleme"></app-status-pill>
                      </td>
                      <td>{{ r.lieu?.nom }}</td>
                      <td>{{ r.dateSignalement | date:'dd/MM/yyyy' }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </ng-container>
    </div>
  `,
  styles: [`
    .admin-dashboard-page {
      display: flex;
      flex-direction: column;
      gap: 1.75rem;
    }

    .kpi-row {
      margin-bottom: 0.5rem;
    }

    .action-shortcuts {
      margin-bottom: 0.5rem;
    }

    .shortcut-card {
      text-decoration: none;
      color: inherit;
      .shortcut-icon {
        width: 48px;
        height: 48px;
        border-radius: var(--radius-sm);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.5rem;
        margin-bottom: 1rem;

        &.icon-amber { background: var(--color-accent-amber-light); }
        &.icon-danger { background: var(--color-danger-light); }
        &.icon-emerald { background: var(--color-primary-100); }
      }

      h3 {
        font-size: 1.125rem;
        margin-bottom: 0.375rem;
      }

      p {
        font-size: 0.8125rem;
        color: var(--text-muted);
        line-height: 1.4;
      }
    }

    .shortcut-badge {
      display: inline-block;
      margin-top: 0.875rem;
      font-size: 0.6875rem;
      font-weight: 700;
      color: #92400e;
      background: var(--color-accent-amber-light);
      padding: 2px 8px;
      border-radius: var(--radius-full);
      &.badge-danger {
        color: #991b1b;
        background: var(--color-danger-light);
      }
    }

    .dashboard-columns {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.5rem;
      @media (max-width: 1024px) {
        grid-template-columns: 1fr;
      }
    }

    .p-0 {
      padding: 0 !important;
    }

    .sub-text {
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    .empty-notice {
      padding: 2rem;
      text-align: center;
      color: var(--color-primary-700);
      font-weight: 600;
      font-size: 0.875rem;
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  private participationService = inject(ParticipationService);
  private reportService = inject(ReportService);
  private actionService = inject(ActionService);
  private studentService = inject(StudentService);

  loading = signal<boolean>(true);
  pendingParticipations = signal<any[]>([]);
  pendingReports = signal<any[]>([]);
  totalActions = signal<number>(0);
  totalStudents = signal<number>(0);

  ngOnInit(): void {
    this.loadAdminKPIs();
  }

  loadAdminKPIs(): void {
    this.loading.set(true);

    this.participationService.getAll().subscribe({
      next: (parts) => {
        this.pendingParticipations.set(parts.filter(p => p.statut === 'EN_ATTENTE'));
      }
    });

    this.reportService.getEnAttente().subscribe({
      next: (reps) => {
        this.pendingReports.set(reps);
      }
    });

    this.actionService.getAll().subscribe({
      next: (acts) => {
        this.totalActions.set(acts.length);
      }
    });

    this.studentService.getAll().subscribe({
      next: (students) => {
        this.totalStudents.set(students.length);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
