import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { EtudiantRequestDTO } from '../../../shared/models/etudiant.model';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="auth-wrapper">
      <div class="auth-card">
        <div class="auth-header">
          <div class="brand">
            <span class="brand-icon">🌱</span>
            <span class="brand-name">EcoCampus</span>
          </div>
          <h2>Inscription Étudiant</h2>
          <p>Créez votre compte pour participer aux actions éco-responsables</p>
        </div>

        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
          <!-- Inline Error / Warning Alert -->
          <div class="form-alert error" *ngIf="errorMessage()">
            <span class="alert-icon">⚠️</span>
            <div class="alert-text">
              <div>{{ errorMessage() }}</div>
              <div *ngIf="isAlreadyRegistered()" class="alert-action">
                <a routerLink="/login" class="alert-link">Cliquez ici pour vous connecter directement →</a>
              </div>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="prenom">Prénom <span class="required">*</span></label>
              <input
                id="prenom"
                type="text"
                class="form-control"
                [class.is-invalid]="isFieldInvalid('prenom')"
                formControlName="prenom"
                placeholder="ex: Amine"
              />
              <div class="form-error" *ngIf="isFieldInvalid('prenom')">
                Le prénom est obligatoire.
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
                placeholder="ex: Ben Ali"
              />
              <div class="form-error" *ngIf="isFieldInvalid('nom')">
                Le nom est obligatoire.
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
              placeholder="ex: amine.benali@ecocampus.tn"
            />
            <div class="form-error" *ngIf="isFieldInvalid('email')">
              Un format d'email valide est obligatoire.
            </div>
          </div>

          <div class="form-group">
            <label for="motDePasse">Mot de passe <span class="required">*</span></label>
            <input
              id="motDePasse"
              type="password"
              class="form-control"
              [class.is-invalid]="isFieldInvalid('motDePasse')"
              formControlName="motDePasse"
              placeholder="Minimum 6 caractères"
            />
            <div class="form-hint">Le mot de passe sera sécurisé et haché avec BCrypt en base.</div>
            <div class="form-error" *ngIf="isFieldInvalid('motDePasse')">
              Le mot de passe doit comporter au moins 6 caractères.
            </div>
          </div>

          <button type="submit" class="btn btn-primary btn-lg w-full" [disabled]="submitting()">
            {{ submitting() ? 'Création du compte...' : 'Créer mon compte' }}
          </button>
        </form>

        <div class="auth-footer">
          <p>Déjà inscrit ? <a routerLink="/login">Se connecter</a></p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-wrapper {
      min-height: 100vh;
      background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem 1rem;
    }

    .auth-card {
      background: #ffffff;
      border-radius: var(--radius-lg);
      border: 1px solid var(--border-color);
      box-shadow: var(--shadow-xl);
      max-width: 520px;
      width: 100%;
      padding: 2.5rem;
    }

    .auth-header {
      text-align: center;
      margin-bottom: 2rem;

      .brand {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 1.5rem;
        font-weight: 800;
        color: var(--color-primary-800);
        margin-bottom: 0.75rem;
      }

      h2 {
        font-size: 1.375rem;
        margin-bottom: 0.375rem;
      }

      p {
        font-size: 0.875rem;
        color: var(--text-muted);
      }
    }

    .form-alert {
      display: flex;
      align-items: flex-start;
      gap: 0.75rem;
      padding: 0.875rem 1rem;
      border-radius: var(--radius-sm);
      margin-bottom: 1.25rem;
      font-size: 0.875rem;
      line-height: 1.4;

      &.error {
        background-color: #fef2f2;
        border: 1px solid #fecaca;
        color: #991b1b;
      }

      .alert-icon {
        font-size: 1.125rem;
        flex-shrink: 0;
      }

      .alert-action {
        margin-top: 0.375rem;
      }

      .alert-link {
        font-weight: 600;
        color: #b91c1c;
        text-decoration: underline;
        cursor: pointer;
      }
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
      @media (max-width: 500px) {
        grid-template-columns: 1fr;
      }
    }

    .w-full {
      width: 100%;
    }

    .auth-footer {
      text-align: center;
      margin-top: 1.5rem;
      font-size: 0.875rem;
    }
  `]
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  private router = inject(Router);

  submitting = signal<boolean>(false);
  errorMessage = signal<string | null>(null);
  isAlreadyRegistered = signal<boolean>(false);

  registerForm = this.fb.group({
    prenom: ['', [Validators.required, Validators.minLength(2)]],
    nom: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    motDePasse: ['', [Validators.required, Validators.minLength(6)]]
  });

  isFieldInvalid(fieldName: string): boolean {
    const field = this.registerForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onSubmit(): void {
    this.errorMessage.set(null);
    this.isAlreadyRegistered.set(false);

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    const formVal = this.registerForm.value;

    const dto: EtudiantRequestDTO = {
      prenom: formVal.prenom!.trim(),
      nom: formVal.nom!.trim(),
      email: formVal.email!.trim().toLowerCase(),
      motDePasse: formVal.motDePasse!,
      dateInscription: new Date().toISOString().split('T')[0],
      actif: true
    };

    this.auth.register(dto).subscribe({
      next: (created) => {
        this.submitting.set(false);
        this.toast.success('Compte créé !', `Bienvenue sur EcoCampus, ${created.prenom} !`);
      },
      error: (err) => {
        this.submitting.set(false);
        let rawMsg = err.error?.message;
        if (!rawMsg && typeof err.error === 'string') {
          rawMsg = err.error;
        }
        if (!rawMsg) {
          rawMsg = err.message || 'Impossible de créer le compte.';
        }

        // Si le serveur a renvoyé du HTML (ex: Tomcat 400 Bad Request)
        if (typeof rawMsg === 'string' && (rawMsg.includes('<!doctype') || rawMsg.includes('<html') || rawMsg.includes('HTTP Status 400'))) {
          rawMsg = 'La requête a été rejetée par le serveur (en-tête trop volumineux ou format incorrect). Veuillez effacer les cookies du navigateur ou vous connecter directement.';
        }

        if (err.status === 409 || (typeof rawMsg === 'string' && rawMsg.toLowerCase().includes('existe déjà'))) {
          this.isAlreadyRegistered.set(true);
          this.errorMessage.set(`Cet email (${dto.email}) est déjà enregistré sur EcoCampus.`);
          this.toast.warning('Email déjà utilisé', 'Un compte avec cet email existe déjà. Connectez-vous.');
        } else {
          this.errorMessage.set(rawMsg);
          this.toast.error('Échec de l’inscription', rawMsg);
        }
      }
    });
  }
}
