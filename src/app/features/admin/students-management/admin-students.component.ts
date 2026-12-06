import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { StudentService } from '../../../core/services/student.service';
import { Etudiant } from '../../../shared/models/etudiant.model';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-admin-students',
  standalone: true,
  imports: [CommonModule, RouterModule, LoadingSpinnerComponent, EmptyStateComponent],
  template: `
    <div class="admin-students-page">
      <div class="page-header">
        <div class="header-content">
          <div>
            <h1>Gestion des Étudiants du Campus 🎓</h1>
            <p>Consultez les étudiants éco-citoyens, inspectez leurs badges/participations ou gérez leurs comptes.</p>
          </div>
          <a routerLink="/admin/students/new" class="btn btn-primary btn-sm">
            + Nouvel Étudiant
          </a>
        </div>
      </div>

      <app-loading-spinner *ngIf="loading()"></app-loading-spinner>

      <div class="card error-banner" *ngIf="!loading() && loadError()">
        <div class="card-body flex justify-between items-center">
          <span>⚠️ {{ loadError() }}</span>
          <button class="btn btn-sm btn-secondary" (click)="loadStudents()">Réessayer</button>
        </div>
      </div>

      <!-- Students Table -->
      <div class="card" *ngIf="!loading() && !loadError()">
        <div class="card-header">
          <h3>Étudiants Inscrits ({{ students().length }})</h3>
        </div>
        <div class="card-body p-0">
          <app-empty-state
            *ngIf="students().length === 0"
            title="Aucun étudiant inscrit"
            description="Ajoutez un étudiant pour démarrer sur le campus."
            actionLabel="Nouvel étudiant"
            (actionClicked)="goToCreate()"
          ></app-empty-state>

          <div class="table-responsive" *ngIf="students().length > 0">
            <table class="table">
              <thead>
                <tr>
                  <th>Étudiant</th>
                  <th>Email</th>
                  <th>Date Inscription</th>
                  <th>Statut Compte</th>
                  <th>Détails & Historique</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let s of students()">
                  <td>
                    <a [routerLink]="['/admin/students', s.id]">
                      <strong>{{ s.prenom }} {{ s.nom }}</strong>
                    </a>
                  </td>
                  <td>{{ s.email | lowercase }}</td>
                  <td>{{ s.dateInscription | date:'dd/MM/yyyy' }}</td>
                  <td>
                    <span class="badge-pill" [ngClass]="s.actif ? 'pill-success' : 'pill-danger'">
                      {{ s.actif ? 'Actif' : 'Inactif' }}
                    </span>
                  </td>
                  <td>
                    <a [routerLink]="['/admin/students', s.id]" class="btn btn-sm btn-secondary">
                      👁️ Profil & Badges
                    </a>
                  </td>
                  <td>
                    <div class="btn-group">
                      <a [routerLink]="['/admin/students', s.id, 'edit']" class="btn btn-sm btn-secondary" title="Modifier">
                        ✏️
                      </a>
                      <button class="btn btn-sm btn-secondary btn-del" (click)="deleteStudent(s.id)" title="Supprimer">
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
    .admin-students-page { display: flex; flex-direction: column; gap: 1.5rem; }
    .header-content { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem; }
    .btn-group { display: flex; align-items: center; gap: 0.25rem; }
    .btn-del:hover { background: #fee2e2; }
    .p-0 { padding: 0 !important; }
  `]
})
export class AdminStudentsComponent implements OnInit {
  private studentService = inject(StudentService);
  private toast = inject(ToastService);
  private router = inject(Router);

  loading = signal<boolean>(true);
  loadError = signal<string | null>(null);
  students = signal<Etudiant[]>([]);

  ngOnInit(): void {
    this.loadStudents();
  }

  loadStudents(): void {
    this.loading.set(true);
    this.loadError.set(null);
    this.studentService.getAll().subscribe({
      next: (data) => {
        this.students.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.loadError.set(err.message || 'Impossible de charger la liste des étudiants.');
        this.toast.error('Erreur', this.loadError()!);
      }
    });
  }

  goToCreate(): void {
    this.router.navigate(['/admin/students/new']);
  }

  deleteStudent(id: number): void {
    if (!confirm('Supprimer définitivement cet étudiant et toutes ses données associées ?')) return;

    this.studentService.delete(id).subscribe({
      next: () => {
        this.toast.success('Supprimé', 'Le compte étudiant a été supprimé.');
        this.students.update(list => list.filter(s => s.id !== id));
      },
      error: (err) => this.toast.error('Erreur', err.message)
    });
  }
}
