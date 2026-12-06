import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AuthService } from '../../../core/auth/auth.service';
import { StudentService } from '../../../core/services/student.service';
import { EtudiantRequestDTO } from '../../../shared/models/etudiant.model';
import { AttributionBadge } from '../../../shared/models/badge.model';
import { ToastService } from '../../../core/services/toast.service';
import { StatusPillComponent } from '../../../shared/components/status-pill/status-pill.component';

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, StatusPillComponent],
  template: `
    <div class="profile-page">
      <div class="page-header">
        <h1>Mon Profil Éco-Citoyen</h1>
        <p>Gérez vos informations personnelles et consultez vos récompenses universitaires.</p>
      </div>

      <div class="profile-layout" *ngIf="auth.currentUser() as user">
        <!-- Left: Summary Identity Card -->
        <div class="card summary-card">
          <div class="card-body text-center">
            <div class="big-avatar">
              {{ user.prenom.charAt(0) }}{{ user.nom.charAt(0) }}
            </div>
            <h2 class="user-fullname">{{ user.prenom }} {{ user.nom }}</h2>
            <p class="user-email-text">{{ user.email | lowercase }}</p>
            <div class="status-box">
              <span class="badge-pill pill-success" *ngIf="user.actif">Compte Actif</span>
              <span class="badge-pill pill-danger" *ngIf="!user.actif">Compte Inactif</span>
            </div>

            <div class="profile-details-list">
              <div class="detail-item">
                <span>📅 Date d'inscription :</span>
                <strong>{{ user.dateInscription | date:'dd/MM/yyyy' }}</strong>
              </div>
              <div class="detail-item">
                <span>🎖️ Badges remportés :</span>
                <strong>{{ myBadges().length }}</strong>
              </div>
            </div>
          </div>
        </div>

        <!-- Right: Edit Profile Form & Badges List -->
        <div class="right-column">
          <div class="card mb-6">
            <div class="card-header">
              <h3>Modifier mes coordonnées</h3>
            </div>
            <div class="card-body">
              <form [formGroup]="editForm" (ngSubmit)="onSaveProfile()">
                <div class="form-row">
                  <div class="form-group">
                    <label for="editPrenom">Prénom <span class="required">*</span></label>
                    <input
                      id="editPrenom"
                      type="text"
                      class="form-control"
                      [class.is-invalid]="isFieldInvalid('prenom')"
                      formControlName="prenom"
                    />
                    <div class="form-error" *ngIf="isFieldInvalid('prenom')">
                      Le prénom est obligatoire (minimum 2 caractères).
                    </div>
                  </div>
                  <div class="form-group">
                    <label for="editNom">Nom <span class="required">*</span></label>
                    <input
                      id="editNom"
                      type="text"
                      class="form-control"
                      [class.is-invalid]="isFieldInvalid('nom')"
                      formControlName="nom"
                    />
                    <div class="form-error" *ngIf="isFieldInvalid('nom')">
                      Le nom est obligatoire (minimum 2 caractères).
                    </div>
                  </div>
                </div>

                <div class="form-group">
                  <label for="editEmail">Email Universitaire <span class="required">*</span></label>
                  <input
                    id="editEmail"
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
                  <label for="editPassword">
                    Mot de passe (actuel ou nouveau) <span class="required">*</span>
                  </label>
                  <input
                    id="editPassword"
                    type="password"
                    class="form-control"
                    [class.is-invalid]="isFieldInvalid('motDePasse')"
                    formControlName="motDePasse"
                    placeholder="Minimum 6 caractères pour valider la mise à jour"
                  />
                  <div class="form-hint">Requis par la validation serveur DS1 ; sera chiffré avec BCrypt.</div>
                  <div class="form-error" *ngIf="isFieldInvalid('motDePasse')">
                    Le mot de passe est obligatoire (minimum 6 caractères).
                  </div>
                </div>

                <button type="submit" class="btn btn-primary" [disabled]="saving()">
                  {{ saving() ? 'Enregistrement...' : 'Enregistrer les modifications' }}
                </button>
              </form>
            </div>
          </div>

          <!-- Unlocked Badges Showcase -->
          <div class="card">
            <div class="card-header">
              <h3>Mes Badges Honorifiques</h3>
            </div>
            <div class="card-body">
              <div *ngIf="myBadges().length === 0" class="empty-badges-text">
                Aucun badge débloqué pour le moment. Participez aux actions pour gagner vos premiers insignes !
              </div>

              <div class="badges-grid" *ngIf="myBadges().length > 0">
                <div class="badge-item-card" *ngFor="let b of myBadges()">
                  <div class="badge-icon">🎖️</div>
                  <div class="badge-name">{{ b.badge.nom }}</div>
                  <app-status-pill [status]="b.badge.niveau"></app-status-pill>
                  <div class="badge-sub">Obtenu le {{ b.dateObtention | date:'dd/MM/yyyy' }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .profile-page {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .profile-layout {
      display: grid;
      grid-template-columns: 320px 1fr;
      gap: 1.5rem;
      @media (max-width: 900px) {
        grid-template-columns: 1fr;
      }
    }

    .summary-card {
      height: fit-content;
    }

    .text-center {
      text-align: center;
    }

    .big-avatar {
      width: 72px;
      height: 72px;
      border-radius: 50%;
      background: var(--color-primary-700);
      color: #ffffff;
      font-size: 1.75rem;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 1rem auto;
    }

    .user-fullname {
      font-size: 1.25rem;
      margin-bottom: 0.25rem;
    }

    .user-email-text {
      font-size: 0.8125rem;
      color: var(--text-muted);
      margin-bottom: 0.75rem;
    }

    .status-box {
      margin-bottom: 1.5rem;
    }

    .profile-details-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      border-top: 1px solid var(--border-color);
      padding-top: 1.25rem;
      text-align: left;
      font-size: 0.8125rem;
    }

    .detail-item {
      display: flex;
      justify-content: space-between;
      color: var(--text-muted);
      strong { color: var(--text-main); }
    }

    .right-column {
      display: flex;
      flex-direction: column;
    }

    .mb-6 {
      margin-bottom: 1.5rem;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
      @media (max-width: 500px) {
        grid-template-columns: 1fr;
      }
    }

    .empty-badges-text {
      color: var(--text-muted);
      font-size: 0.875rem;
      text-align: center;
      padding: 1.5rem;
    }

    .badges-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 1rem;
      @media (max-width: 640px) {
        grid-template-columns: 1fr 1fr;
      }
    }

    .badge-item-card {
      background: #f8fafc;
      border: 1px solid var(--border-color);
      border-radius: var(--radius-sm);
      padding: 1rem;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.375rem;

      .badge-icon {
        font-size: 1.75rem;
      }

      .badge-name {
        font-size: 0.875rem;
        font-weight: 700;
        color: var(--text-main);
      }

      .badge-sub {
        font-size: 0.6875rem;
        color: var(--text-subtle);
      }
    }
  `]
})
export class StudentProfileComponent implements OnInit {
  readonly auth = inject(AuthService);
  private studentService = inject(StudentService);
  private toast = inject(ToastService);
  private fb = inject(FormBuilder);

  myBadges = signal<AttributionBadge[]>([]);
  saving = signal<boolean>(false);

  editForm = this.fb.group({
    prenom: ['', [Validators.required, Validators.minLength(2)]],
    nom: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    motDePasse: ['', [Validators.required, Validators.minLength(6)]]
  });

  ngOnInit(): void {
    const user = this.auth.currentUser();
    if (user) {
      this.editForm.patchValue({
        prenom: user.prenom,
        nom: user.nom,
        email: user.email
      });

      this.studentService.getBadges(user.id).subscribe({
        next: (b) => this.myBadges.set(b)
      });
    }
  }

  isFieldInvalid(field: string): boolean {
    const c = this.editForm.get(field);
    return !!(c && c.invalid && (c.dirty || c.touched));
  }

  onSaveProfile(): void {
    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }

    const user = this.auth.currentUser();
    if (!user) return;

    this.saving.set(true);
    const fv = this.editForm.value;

    const dto: EtudiantRequestDTO = {
      prenom: fv.prenom!.trim(),
      nom: fv.nom!.trim(),
      email: fv.email!.trim().toLowerCase(),
      motDePasse: fv.motDePasse!.trim(),
      actif: user.actif,
      dateInscription: user.dateInscription
    };

    this.studentService.update(user.id, dto).subscribe({
      next: (updated) => {
        this.saving.set(false);
        this.auth.updateActiveUser(updated);
        this.toast.success('Profil mis à jour', 'Vos informations ont été enregistrées avec succès.');
        this.editForm.get('motDePasse')?.reset();
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error('Erreur', err.message);
      }
    });
  }
}
