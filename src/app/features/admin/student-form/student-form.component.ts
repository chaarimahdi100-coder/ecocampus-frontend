import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { StudentService } from '../../../core/services/student.service';
import { ToastService } from '../../../core/services/toast.service';
import { EtudiantRequestDTO } from '../../../shared/models/etudiant.model';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-student-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, LoadingSpinnerComponent, EmptyStateComponent],
  template: `
    <div class="form-page">
      <div class="nav-back">
        <a routerLink="/admin/students" class="btn btn-secondary btn-sm">← Retour à la gestion des étudiants</a>
      </div>

      <app-loading-spinner *ngIf="loading()"></app-loading-spinner>

      <app-empty-state
        *ngIf="!loading() && notFound()"
        icon="🔍"
        title="Étudiant introuvable (404)"
        description="Le compte étudiant demandé n'existe pas ou a été supprimé."
        actionLabel="Retour à la liste"
        (actionClicked)="goBack()"
      ></app-empty-state>

      <div class="card form-card" *ngIf="!loading() && !notFound()">
        <div class="card-header">
          <h1>{{ isEditMode() ? 'Modifier le Profil Étudiant' : 'Nouvel Étudiant' }} 🎓</h1>
        </div>
        <div class="card-body">
          <div class="form-alert error" *ngIf="submitError()">
            ⚠️ {{ submitError() }}
          </div>

          <form [formGroup]="studentForm" (ngSubmit)="onSubmit()">
            <div class="form-row">
              <div class="form-group">
                <label for="prenom">Prénom <span class="required">*</span></label>
                <input
                  id="prenom"
                  type="text"
                  class="form-control"
                  [class.is-invalid]="isFieldInvalid('prenom')"
                  formControlName="prenom"
                />
                <div class="form-error" *ngIf="isFieldInvalid('prenom')">
                  <span *ngIf="studentForm.get('prenom')?.hasError('required')">Le prénom est obligatoire.</span>
                  <span *ngIf="studentForm.get('prenom')?.hasError('minlength')">Minimum 2 caractères requis.</span>
                </div>
              </div>

              <div class="form-group">
                <label for="nom">Nom <span class="required">*</span></label>
                <input
                  id="nom"
                  type="text"
                  class="form-control"
                  [class.is-invalid]="isFieldInvalid('nom')"
                  formControlName="nom"
                />
                <div class="form-error" *ngIf="isFieldInvalid('nom')">
                  <span *ngIf="studentForm.get('nom')?.hasError('required')">Le nom est obligatoire.</span>
                  <span *ngIf="studentForm.get('nom')?.hasError('minlength')">Minimum 2 caractères requis.</span>
                </div>
              </div>
            </div>

            <div class="form-group">
              <label for="email">Email Universitaire <span class="required">*</span></label>
              <input
                id="email"
                type="email"
                class="form-control"
                [class.is-invalid]="isFieldInvalid('email')"
                formControlName="email"
              />
              <div class="form-error" *ngIf="isFieldInvalid('email')">
                Veuillez saisir une adresse email valide.
              </div>
            </div>

            <div class="form-group">
              <label for="motDePasse">
                Mot de passe {{ isEditMode() ? '(confirmation ou nouveau mot de passe requis)' : '' }}
                <span class="required">*</span>
              </label>
              <input
                id="motDePasse"
                type="password"
                class="form-control"
                [class.is-invalid]="isFieldInvalid('motDePasse')"
                formControlName="motDePasse"
                placeholder="Minimum 6 caractères"
              />
              <div class="form-hint">
                Requis par la validation serveur DS1 (@NotBlank) et chiffré via BCrypt.
              </div>
              <div class="form-error" *ngIf="isFieldInvalid('motDePasse')">
                Le mot de passe est obligatoire (minimum 6 caractères).
              </div>
            </div>

            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" formControlName="actif" />
                <span>Compte étudiant actif</span>
              </label>
            </div>

            <div class="form-actions">
              <a routerLink="/admin/students" class="btn btn-secondary">Annuler</a>
              <button type="submit" class="btn btn-primary" [disabled]="submitting()">
                {{ submitting() ? 'Enregistrement...' : (isEditMode() ? 'Mettre à jour' : 'Créer l’étudiant') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .form-page { display: flex; flex-direction: column; gap: 1.25rem; }
    .form-card { max-width: 680px; width: 100%; margin: 0 auto; }
    .form-row {
      display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;
      @media (max-width: 500px) { grid-template-columns: 1fr; }
    }
    .checkbox-label { display: inline-flex; align-items: center; gap: 0.5rem; cursor: pointer; }
    .form-actions { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 1.5rem; }
    .form-alert.error {
      background: #fef2f2; border: 1px solid #fecaca; color: #991b1b;
      padding: 0.75rem 1rem; border-radius: var(--radius-sm); margin-bottom: 1.25rem; font-size: 0.875rem;
    }
  `]
})
export class StudentFormComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private studentService = inject(StudentService);
  private toast = inject(ToastService);
  private destroy$ = new Subject<void>();

  loading = signal<boolean>(true);
  notFound = signal<boolean>(false);
  submitting = signal<boolean>(false);
  submitError = signal<string | null>(null);
  isEditMode = signal<boolean>(false);
  studentId: number | null = null;
  existingDateInscription: string | undefined;

  studentForm = this.fb.group({
    prenom: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    nom: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    motDePasse: ['', [Validators.required, Validators.minLength(6)]],
    actif: [true]
  });

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe(params => {
      const idParam = params.get('id');
      if (idParam) {
        const parsedId = Number(idParam);
        if (Number.isNaN(parsedId) || parsedId <= 0) {
          this.notFound.set(true);
          this.loading.set(false);
          return;
        }
        this.isEditMode.set(true);
        this.studentId = parsedId;
        this.loadStudent(parsedId);
      } else {
        this.isEditMode.set(false);
        this.studentId = null;
        this.notFound.set(false);
        this.loading.set(false);
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadStudent(id: number): void {
    this.loading.set(true);
    this.studentService.getById(id).pipe(takeUntil(this.destroy$)).subscribe({
      next: (s) => {
        this.existingDateInscription = s.dateInscription;
        this.studentForm.patchValue({
          prenom: s.prenom,
          nom: s.nom,
          email: s.email,
          motDePasse: '',
          actif: s.actif
        });
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.notFound.set(true);
        this.toast.error('Ressource introuvable', err.message || `Étudiant #${id} introuvable.`);
      }
    });
  }

  isFieldInvalid(field: string): boolean {
    const c = this.studentForm.get(field);
    return !!(c && c.invalid && (c.dirty || c.touched));
  }

  onSubmit(): void {
    this.submitError.set(null);
    if (this.studentForm.invalid) {
      this.studentForm.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    const fv = this.studentForm.value;
    const dto: EtudiantRequestDTO = {
      prenom: fv.prenom!.trim(),
      nom: fv.nom!.trim(),
      email: fv.email!.trim().toLowerCase(),
      motDePasse: fv.motDePasse!.trim(),
      actif: fv.actif ?? true,
      dateInscription: this.existingDateInscription || new Date().toISOString().split('T')[0]
    };

    const request$ = this.isEditMode() && this.studentId
      ? this.studentService.update(this.studentId, dto)
      : this.studentService.create(dto);

    request$.pipe(takeUntil(this.destroy$)).subscribe({
      next: (saved) => {
        this.submitting.set(false);
        this.toast.success(
          this.isEditMode() ? 'Étudiant modifié' : 'Étudiant créé',
          `${saved.prenom} ${saved.nom} enregistré avec succès.`
        );
        this.router.navigate(['/admin/students']);
      },
      error: (err) => {
        this.submitting.set(false);
        this.submitError.set(err.message || 'Erreur lors de la sauvegarde.');
        this.toast.error('Échec de l’opération', this.submitError()!);
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/admin/students']);
  }
}
