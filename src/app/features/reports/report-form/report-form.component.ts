import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { ReportService } from '../../../core/services/report.service';
import { LieuService } from '../../../core/services/lieu.service';
import { AuthService } from '../../../core/auth/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { SignalementRequestDTO, TypeProbleme } from '../../../shared/models/signalement.model';
import { Lieu } from '../../../shared/models/referential.model';

@Component({
  selector: 'app-report-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="form-page">
      <div class="nav-back">
        <a routerLink="/app/reports" class="btn btn-secondary btn-sm">← Retour aux signalements</a>
      </div>

      <div class="card form-card">
        <div class="card-header">
          <h1>Déclarer un Incident Écologique ⚠️</h1>
        </div>
        <div class="card-body">
          <div class="form-alert error" *ngIf="submitError()">
            ⚠️ {{ submitError() }}
          </div>

          <form [formGroup]="reportForm" (ngSubmit)="onSubmit()">
            <div class="form-group">
              <label for="repTitre">Titre de l'incident <span class="required">*</span></label>
              <input
                id="repTitre"
                type="text"
                class="form-control"
                [class.is-invalid]="isFieldInvalid('titre')"
                formControlName="titre"
                placeholder="Ex: Fuite d'eau au robinet extérieur"
              />
              <div class="form-error" *ngIf="isFieldInvalid('titre')">
                <span *ngIf="reportForm.get('titre')?.hasError('required')">Le titre est obligatoire.</span>
                <span *ngIf="reportForm.get('titre')?.hasError('minlength')">Le titre doit contenir au moins 3 caractères.</span>
                <span *ngIf="reportForm.get('titre')?.hasError('maxlength')">Maximum 150 caractères.</span>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="repType">Type de problème <span class="required">*</span></label>
                <select
                  id="repType"
                  class="form-control"
                  [class.is-invalid]="isFieldInvalid('typeProbleme')"
                  formControlName="typeProbleme"
                >
                  <option value="FUITE_EAU">Fuite d'eau</option>
                  <option value="GASPILLAGE_ENERGIE">Gaspillage d'énergie</option>
                  <option value="DECHETS">Déchets & Dépôts</option>
                  <option value="EQUIPEMENT_ENDOMMAGE">Équipement endommagé</option>
                  <option value="AUTRE">Autre incident</option>
                </select>
              </div>

              <div class="form-group">
                <label for="repLieu">Lieu du Campus <span class="required">*</span></label>
                <select
                  id="repLieu"
                  class="form-control"
                  [class.is-invalid]="isFieldInvalid('lieuId')"
                  formControlName="lieuId"
                >
                  <option value="">Sélectionnez un lieu...</option>
                  <option *ngFor="let l of lieux()" [value]="l.id">{{ l.nom }} ({{ l.batiment }})</option>
                </select>
                <div class="form-error" *ngIf="isFieldInvalid('lieuId')">
                  Le lieu du campus est obligatoire.
                </div>
              </div>
            </div>

            <div class="form-group">
              <label for="repDesc">Description détaillée <span class="required">*</span></label>
              <textarea
                id="repDesc"
                rows="4"
                class="form-control"
                [class.is-invalid]="isFieldInvalid('description')"
                formControlName="description"
                placeholder="Décrivez précisément la localisation et la gravité du problème..."
              ></textarea>
              <div class="form-error" *ngIf="isFieldInvalid('description')">
                <span *ngIf="reportForm.get('description')?.hasError('required')">La description est obligatoire.</span>
                <span *ngIf="reportForm.get('description')?.hasError('minlength')">Veuillez saisir au moins 5 caractères.</span>
              </div>
            </div>

            <div class="form-actions">
              <a routerLink="/app/reports" class="btn btn-secondary">Annuler</a>
              <button type="submit" class="btn btn-primary" [disabled]="submitting()">
                {{ submitting() ? 'Envoi en cours...' : 'Envoyer le signalement' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .form-page { display: flex; flex-direction: column; gap: 1.25rem; }
    .form-card { max-width: 720px; width: 100%; margin: 0 auto; }
    .form-row {
      display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;
      @media (max-width: 550px) { grid-template-columns: 1fr; }
    }
    .form-actions { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 1.5rem; }
    .form-alert.error {
      background: #fef2f2; border: 1px solid #fecaca; color: #991b1b;
      padding: 0.75rem 1rem; border-radius: var(--radius-sm); margin-bottom: 1.25rem; font-size: 0.875rem;
    }
  `]
})
export class ReportFormComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private reportService = inject(ReportService);
  private lieuService = inject(LieuService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  private destroy$ = new Subject<void>();

  lieux = signal<Lieu[]>([]);
  submitting = signal<boolean>(false);
  submitError = signal<string | null>(null);

  reportForm = this.fb.group({
    titre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(150)]],
    typeProbleme: ['FUITE_EAU' as TypeProbleme, [Validators.required]],
    lieuId: ['', [Validators.required]],
    description: ['', [Validators.required, Validators.minLength(5)]]
  });

  ngOnInit(): void {
    this.lieuService.getAll().pipe(takeUntil(this.destroy$)).subscribe({
      next: (data) => this.lieux.set(data)
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  isFieldInvalid(field: string): boolean {
    const c = this.reportForm.get(field);
    return !!(c && c.invalid && (c.dirty || c.touched));
  }

  onSubmit(): void {
    this.submitError.set(null);
    if (this.reportForm.invalid) {
      this.reportForm.markAllAsTouched();
      return;
    }

    const user = this.auth.currentUser();
    if (!user) {
      this.toast.error('Authentification requise', 'Veuillez vous connecter avec un compte étudiant.');
      return;
    }

    this.submitting.set(true);
    const fv = this.reportForm.value;
    const dto: SignalementRequestDTO = {
      titre: fv.titre!.trim(),
      description: fv.description!.trim(),
      typeProbleme: fv.typeProbleme as TypeProbleme,
      etudiantId: user.id,
      lieuId: Number(fv.lieuId)
    };

    this.reportService.create(dto).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.submitting.set(false);
        this.toast.success('Incident signalé !', 'Votre signalement a été enregistré.');
        this.router.navigate(['/app/reports']);
      },
      error: (err) => {
        this.submitting.set(false);
        this.submitError.set(err.message || 'Impossible de soumettre le signalement.');
        this.toast.error('Erreur', this.submitError()!);
      }
    });
  }
}
