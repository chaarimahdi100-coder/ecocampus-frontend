import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { StudentService } from '../../../core/services/student.service';
import { Etudiant } from '../../../shared/models/etudiant.model';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule, LoadingSpinnerComponent],
  template: `
    <div class="auth-wrapper">
      <div class="auth-card">
        <div class="auth-header">
          <div class="brand">
            <span class="brand-icon">🌱</span>
            <span class="brand-name">EcoCampus</span>
          </div>
          <h2>Connexion à la Plateforme</h2>
          <p>Accédez à votre espace étudiant ou à la console d'administration</p>
        </div>

        <!-- Role Mode Switch Tabs -->
        <div class="auth-tabs">
          <button
            class="tab-btn"
            [class.active]="selectedTab() === 'student'"
            (click)="selectedTab.set('student')"
          >
            🎓 Espace Étudiant
          </button>
          <button
            class="tab-btn"
            [class.active]="selectedTab() === 'admin'"
            (click)="selectedTab.set('admin')"
          >
            🛡️ Espace Administration
          </button>
        </div>

        <!-- TAB 1: Student Login -->
        <div *ngIf="selectedTab() === 'student'" class="tab-content">
          <!-- Inline Error Alert -->
          <div class="form-alert error" *ngIf="errorMessage()">
            <span class="alert-icon">⚠️</span>
            <div class="alert-text">
              <div>{{ errorMessage() }}</div>
              <div *ngIf="isUserNotFound()" class="alert-action">
                <a routerLink="/register" class="alert-link">Créer un compte maintenant →</a>
              </div>
            </div>
          </div>

          <!-- Standard Email Login Form -->
          <form [formGroup]="loginForm" (ngSubmit)="onSubmitStudentLogin()">
            <div class="form-group">
              <label for="email">Adresse Email Universitaire <span class="required">*</span></label>
              <input
                id="email"
                type="email"
                class="form-control"
                [class.is-invalid]="isFieldInvalid('email')"
                formControlName="email"
                placeholder="ex: amine.benali@ecocampus.tn"
              />
              <div class="form-error" *ngIf="isFieldInvalid('email')">
                Veuillez renseigner un email valide.
              </div>
            </div>

            <div class="form-group">
              <label for="password">Mot de passe <span class="required">*</span></label>
              <input
                id="password"
                type="password"
                class="form-control"
                [class.is-invalid]="isFieldInvalid('password')"
                formControlName="password"
                placeholder="Votre mot de passe"
              />
              <div class="form-error" *ngIf="isFieldInvalid('password')">
                Le mot de passe est obligatoire.
              </div>
            </div>

            <button type="submit" class="btn btn-primary btn-lg w-full" [disabled]="submitting()">
              {{ submitting() ? 'Connexion en cours...' : 'Se connecter' }}
            </button>
          </form>

          <!-- Quick Select from Live Backend Students -->
          <div class="quick-pick-section">
            <div class="divider">
              <span>OU CHOISIR UN ÉTUDIANT DU CAMPUS</span>
            </div>

            <app-loading-spinner *ngIf="loadingStudents()" [size]="24" message="Chargement des profils..."></app-loading-spinner>

            <div class="students-list" *ngIf="!loadingStudents() && students().length > 0">
              <div
                class="student-item"
                *ngFor="let s of students()"
                (click)="selectStudent(s)"
              >
                <div class="avatar">{{ s.prenom.charAt(0) }}{{ s.nom.charAt(0) }}</div>
                <div class="details">
                  <div class="name">{{ s.prenom }} {{ s.nom }}</div>
                  <div class="email">{{ s.email }}</div>
                </div>
                <button class="btn btn-sm btn-outline-primary">Choisir</button>
              </div>
            </div>
          </div>

          <div class="auth-footer">
            <p>Pas encore inscrit ? <a routerLink="/register">Créer un compte étudiant</a></p>
          </div>
        </div>

        <!-- TAB 2: Administrator Login -->
        <div *ngIf="selectedTab() === 'admin'" class="tab-content admin-tab-content">
          <div class="admin-notice">
            <div class="notice-icon">🛡️</div>
            <h3>Portail des Gestionnaires ÉcoCampus</h3>
            <p>
              Ce portail est réservé aux référents écologiques et administrateurs du campus
              universitaire pour valider les participations, gérer les challenges et traiter les signalements.
            </p>
          </div>

          <div class="admin-actions">
            <button class="btn btn-primary btn-lg w-full" (click)="loginAsAdmin()">
              Entrer dans la console Administration →
            </button>
          </div>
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
      max-width: 500px;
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

    .auth-tabs {
      display: flex;
      border-radius: var(--radius-sm);
      background: #f1f5f9;
      padding: 4px;
      margin-bottom: 1.75rem;
    }

    .tab-btn {
      flex: 1;
      border: none;
      background: transparent;
      padding: 8px 12px;
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--text-muted);
      border-radius: 4px;
      cursor: pointer;
      transition: all var(--transition-fast);

      &.active {
        background: #ffffff;
        color: var(--color-primary-800);
        box-shadow: var(--shadow-sm);
      }
    }

    .w-full {
      width: 100%;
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

    .divider {
      text-align: center;
      position: relative;
      margin: 1.75rem 0 1.25rem 0;

      &::before {
        content: '';
        position: absolute;
        top: 50%;
        left: 0;
        right: 0;
        height: 1px;
        background: var(--border-color);
      }

      span {
        position: relative;
        background: #ffffff;
        padding: 0 10px;
        font-size: 0.6875rem;
        font-weight: 700;
        color: var(--text-subtle);
        letter-spacing: 0.05em;
      }
    }

    .students-list {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      max-height: 200px;
      overflow-y: auto;
      margin-bottom: 1.5rem;
    }

    .student-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.625rem;
      border: 1px solid var(--border-color);
      border-radius: var(--radius-sm);
      cursor: pointer;
      transition: background-color var(--transition-fast);

      &:hover {
        background-color: var(--color-primary-50);
        border-color: var(--color-primary-300);
      }

      .avatar {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: var(--color-primary-600);
        color: #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        font-size: 0.75rem;
      }

      .details {
        flex: 1;
        min-width: 0;
        line-height: 1.2;

        .name {
          font-size: 0.8125rem;
          font-weight: 700;
          color: var(--text-main);
        }

        .email {
          font-size: 0.6875rem;
          color: var(--text-muted);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }
    }

    .auth-footer {
      text-align: center;
      margin-top: 1.5rem;
      font-size: 0.875rem;
    }

    .admin-notice {
      text-align: center;
      padding: 1.5rem;
      background: #faf5ff;
      border: 1px solid #e9d5ff;
      border-radius: var(--radius-md);
      margin-bottom: 1.5rem;

      .notice-icon {
        font-size: 2.25rem;
        margin-bottom: 0.5rem;
      }

      h3 {
        color: #581c87;
        font-size: 1.125rem;
        margin-bottom: 0.5rem;
      }

      p {
        font-size: 0.8125rem;
        color: #6b21a8;
        line-height: 1.5;
      }
    }
  `]
})
export class LoginComponent implements OnInit {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private studentService = inject(StudentService);
  private toast = inject(ToastService);
  private router = inject(Router);

  selectedTab = signal<'student' | 'admin'>('student');
  students = signal<Etudiant[]>([]);
  loadingStudents = signal<boolean>(true);
  submitting = signal<boolean>(false);
  errorMessage = signal<string | null>(null);
  isUserNotFound = signal<boolean>(false);

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });

  ngOnInit(): void {
    this.loadCampusStudents();
  }

  loadCampusStudents(): void {
    this.studentService.getAll().subscribe({
      next: (data) => {
        this.students.set(data);
        this.loadingStudents.set(false);
      },
      error: () => {
        this.loadingStudents.set(false);
      }
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.loginForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onSubmitStudentLogin(): void {
    this.errorMessage.set(null);
    this.isUserNotFound.set(false);

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    const email = this.loginForm.value.email?.trim().toLowerCase();

    // Check if student exists in backend
    const match = this.students().find(s => s.email.toLowerCase() === email);
    if (match) {
      this.submitting.set(false);
      this.auth.loginAsStudent(match);
    } else {
      // Refresh list in case student was recently added
      this.studentService.getAll().subscribe({
        next: (all) => {
          this.students.set(all);
          const found = all.find(s => s.email.toLowerCase() === email);
          this.submitting.set(false);
          if (found) {
            this.auth.loginAsStudent(found);
          } else {
            this.isUserNotFound.set(true);
            this.errorMessage.set(`Aucun étudiant enregistré avec l'email "${email}".`);
            this.toast.error('Étudiant introuvable', `Aucun étudiant enregistré avec l'email "${email}". Veuillez vérifier ou vous inscrire.`);
          }
        },
        error: () => {
          this.submitting.set(false);
          this.errorMessage.set('Impossible de vérifier vos identifiants auprès du serveur.');
          this.toast.error('Erreur', 'Impossible de vérifier vos identifiants auprès du serveur.');
        }
      });
    }
  }

  selectStudent(etudiant: Etudiant): void {
    this.auth.loginAsStudent(etudiant);
  }

  loginAsAdmin(): void {
    this.auth.loginAsAdmin();
  }
}
