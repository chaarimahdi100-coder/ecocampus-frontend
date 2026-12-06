import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { ActionService } from '../../../core/services/action.service';
import { CategorieService } from '../../../core/services/categorie.service';
import { LieuService } from '../../../core/services/lieu.service';
import { ToastService } from '../../../core/services/toast.service';
import { ActionEcologiqueRequestDTO, StatutAction } from '../../../shared/models/action.model';
import { Categorie, Lieu } from '../../../shared/models/referential.model';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

function dateRangeValidator(group: AbstractControl): ValidationErrors | null {
  const start = group.get('dateDebut')?.value;
  const end = group.get('dateFin')?.value;
  if (start && end && end < start) {
    return { dateRangeInvalid: true };
  }
  return null;
}

@Component({
  selector: 'app-action-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, LoadingSpinnerComponent, EmptyStateComponent],
  template: `
    <div class="form-page">
      <div class="nav-back">
        <a routerLink="/admin/actions" class="btn btn-secondary btn-sm">← Retour à la gestion des actions</a>
      </div>

      <app-loading-spinner *ngIf="loading()"></app-loading-spinner>

      <app-empty-state
        *ngIf="!loading() && notFound()"
        icon="🔍"
        title="Action écologique introuvable (404)"
        description="La ressource demandée n'existe pas ou a déjà été supprimée du serveur."
        actionLabel="Retour au catalogue"
        (actionClicked)="goBack()"
      ></app-empty-state>

      <div class="card form-card" *ngIf="!loading() && !notFound()">
        <div class="card-header">
          <h1>{{ isEditMode() ? 'Modifier l’Action Écologique' : 'Nouvelle Action Écologique' }} 🌱</h1>
        </div>
        <div class="card-body">
          <div class="form-alert error" *ngIf="submitError()">
            ⚠️ {{ submitError() }}
          </div>

          <form [formGroup]="actionForm" (ngSubmit)="onSubmit()">
            <div class="form-group">
              <label for="titre">Titre de l'action <span class="required">*</span></label>
              <input
                id="titre"
                type="text"
                class="form-control"
                [class.is-invalid]="isFieldInvalid('titre')"
                formControlName="titre"
                placeholder="Ex: Grande Collecte et Tri du Plastique"
              />
              <div class="form-error" *ngIf="isFieldInvalid('titre')">
                <span *ngIf="actionForm.get('titre')?.hasError('required')">Le titre est obligatoire.</span>
                <span *ngIf="actionForm.get('titre')?.hasError('minlength')">Le titre doit contenir au moins 3 caractères.</span>
                <span *ngIf="actionForm.get('titre')?.hasError('maxlength')">Le titre ne peut pas dépasser 150 caractères.</span>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="categorieId">Catégorie thématique</label>
                <select id="categorieId" class="form-control" formControlName="categorieId">
                  <option [ngValue]="null">Aucune catégorie</option>
                  <option *ngFor="let c of categories()" [ngValue]="c.id">{{ c.nom }}</option>
                </select>
              </div>

              <div class="form-group">
                <label for="lieuId">Lieu du Campus</label>
                <select id="lieuId" class="form-control" formControlName="lieuId">
                  <option [ngValue]="null">Aucun lieu</option>
                  <option *ngFor="let l of lieux()" [ngValue]="l.id">{{ l.nom }} ({{ l.batiment }})</option>
                </select>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="points">Points éco-citoyens <span class="required">*</span></label>
                <input
                  id="points"
                  type="number"
                  min="0"
                  class="form-control"
                  [class.is-invalid]="isFieldInvalid('points')"
                  formControlName="points"
                />
                <div class="form-error" *ngIf="isFieldInvalid('points')">
                  Les points doivent être un nombre positif ou nul.
                </div>
              </div>

              <div class="form-group">
                <label for="capaciteMax">Capacité maximale <span class="required">*</span></label>
                <input
                  id="capaciteMax"
                  type="number"
                  min="1"
                  class="form-control"
                  [class.is-invalid]="isFieldInvalid('capaciteMax')"
                  formControlName="capaciteMax"
                />
                <div class="form-error" *ngIf="isFieldInvalid('capaciteMax')">
                  La capacité maximale doit être d'au moins 1 participant.
                </div>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="dateDebut">Date de début <span class="required">*</span></label>
                <input
                  id="dateDebut"
                  type="date"
                  class="form-control"
                  [class.is-invalid]="isFieldInvalid('dateDebut')"
                  formControlName="dateDebut"
                />
                <div class="form-error" *ngIf="isFieldInvalid('dateDebut')">
                  La date de début est obligatoire.
                </div>
              </div>

              <div class="form-group">
                <label for="dateFin">Date de fin <span class="required">*</span></label>
                <input
                  id="dateFin"
                  type="date"
                  class="form-control"
                  [class.is-invalid]="isFieldInvalid('dateFin') || actionForm.hasError('dateRangeInvalid')"
                  formControlName="dateFin"
                />
                <div class="form-error" *ngIf="isFieldInvalid('dateFin')">
                  La date de fin est obligatoire.
                </div>
                <div class="form-error" *ngIf="actionForm.hasError('dateRangeInvalid') && (actionForm.get('dateFin')?.touched || actionForm.get('dateFin')?.dirty)">
                  La date de fin doit être supérieure ou égale à la date de début.
                </div>
              </div>
            </div>

            <div class="form-group">
              <label for="statut">Statut de l'action</label>
              <select id="statut" class="form-control" formControlName="statut">
                <option value="A_VENIR">À venir</option>
                <option value="EN_COURS">En cours</option>
                <option value="TERMINEE">Terminée</option>
                <option value="ANNULEE">Annulée</option>
              </select>
            </div>

            <div class="form-group">
              <label for="description">Description détaillée</label>
              <textarea id="description" rows="4" class="form-control" formControlName="description"></textarea>
            </div>

            <div class="form-actions">
              <a routerLink="/admin/actions" class="btn btn-secondary">Annuler</a>
              <button type="submit" class="btn btn-primary" [disabled]="submitting()">
                {{ submitting() ? 'Enregistrement...' : (isEditMode() ? 'Mettre à jour l’action' : 'Créer l’action') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .form-page { display: flex; flex-direction: column; gap: 1.25rem; }
    .form-card { max-width: 780px; width: 100%; margin: 0 auto; }
    .form-row {
      display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;
      @media (max-width: 600px) { grid-template-columns: 1fr; }
    }
    .form-actions {
      display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 1.5rem;
    }
    .form-alert.error {
      background: #fef2f2; border: 1px solid #fecaca; color: #991b1b;
      padding: 0.75rem 1rem; border-radius: var(--radius-sm); margin-bottom: 1.25rem; font-size: 0.875rem;
    }
  `]
})
export class ActionFormComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private actionService = inject(ActionService);
  private categorieService = inject(CategorieService);
  private lieuService = inject(LieuService);
  private toast = inject(ToastService);
  private destroy$ = new Subject<void>();

  loading = signal<boolean>(true);
  notFound = signal<boolean>(false);
  submitting = signal<boolean>(false);
  submitError = signal<string | null>(null);
  isEditMode = signal<boolean>(false);
  actionId: number | null = null;

  categories = signal<Categorie[]>([]);
  lieux = signal<Lieu[]>([]);

  actionForm = this.fb.group({
    titre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(150)]],
    description: [''],
    points: [25, [Validators.required, Validators.min(0)]],
    capaciteMax: [30, [Validators.required, Validators.min(1)]],
    dateDebut: ['', [Validators.required]],
    dateFin: ['', [Validators.required]],
    statut: ['EN_COURS' as StatutAction],
    categorieId: [null as number | null],
    lieuId: [null as number | null]
  }, { validators: dateRangeValidator });

  ngOnInit(): void {
    this.categorieService.getAll().pipe(takeUntil(this.destroy$)).subscribe(c => this.categories.set(c));
    this.lieuService.getAll().pipe(takeUntil(this.destroy$)).subscribe(l => this.lieux.set(l));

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
        this.actionId = parsedId;
        this.loadExistingAction(parsedId);
      } else {
        this.isEditMode.set(false);
        this.actionId = null;
        this.notFound.set(false);
        const today = new Date().toISOString().split('T')[0];
        const nextMonth = new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString().split('T')[0];
        this.actionForm.patchValue({ dateDebut: today, dateFin: nextMonth });
        this.loading.set(false);
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadExistingAction(id: number): void {
    this.loading.set(true);
    this.actionService.getById(id).pipe(takeUntil(this.destroy$)).subscribe({
      next: (act) => {
        this.actionForm.patchValue({
          titre: act.titre,
          description: act.description || '',
          points: act.points,
          capaciteMax: act.capaciteMax,
          dateDebut: act.dateDebut,
          dateFin: act.dateFin,
          statut: act.statut,
          categorieId: act.categorie ? act.categorie.id : null,
          lieuId: act.lieu ? act.lieu.id : null
        });
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.notFound.set(true);
        this.toast.error('Ressource introuvable', err.message || `Action #${id} introuvable.`);
      }
    });
  }

  isFieldInvalid(field: string): boolean {
    const c = this.actionForm.get(field);
    return !!(c && c.invalid && (c.dirty || c.touched));
  }

  onSubmit(): void {
    this.submitError.set(null);
    if (this.actionForm.invalid) {
      this.actionForm.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    const fv = this.actionForm.value;
    const dto: ActionEcologiqueRequestDTO = {
      titre: fv.titre!.trim(),
      description: fv.description?.trim() || undefined,
      points: Number(fv.points),
      capaciteMax: Number(fv.capaciteMax),
      dateDebut: fv.dateDebut!,
      dateFin: fv.dateFin!,
      statut: (fv.statut as StatutAction) || 'EN_COURS',
      categorieId: fv.categorieId ? Number(fv.categorieId) : undefined,
      lieuId: fv.lieuId ? Number(fv.lieuId) : undefined
    };

    const request$ = this.isEditMode() && this.actionId
      ? this.actionService.update(this.actionId, dto)
      : this.actionService.create(dto);

    request$.pipe(takeUntil(this.destroy$)).subscribe({
      next: (saved) => {
        this.submitting.set(false);
        this.toast.success(
          this.isEditMode() ? 'Action mise à jour' : 'Action créée',
          `"${saved.titre}" a été enregistrée avec succès.`
        );
        this.router.navigate(['/admin/actions']);
      },
      error: (err) => {
        this.submitting.set(false);
        this.submitError.set(err.message || 'Erreur lors de la sauvegarde.');
        this.toast.error('Échec de l’opération', this.submitError()!);
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/admin/actions']);
  }
}
