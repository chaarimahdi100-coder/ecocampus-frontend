import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ActionService } from '../../core/services/action.service';
import { ActionEcologique } from '../../shared/models/action.model';
import { AuthService } from '../../core/auth/auth.service';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { TruncatePipe } from '../../shared/pipes/truncate.pipe';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, LoadingSpinnerComponent, EmptyStateComponent, TruncatePipe],
  template: `
    <div class="landing-page">
      <!-- Public Navbar -->
      <nav class="public-nav">
        <div class="nav-container">
          <div class="brand">
            <span class="brand-icon">🌱</span>
            <span class="brand-name">EcoCampus</span>
          </div>
          <div class="nav-actions">
            <ng-container *ngIf="auth.isAuthenticated(); else unauthenticatedNav">
              <a [routerLink]="auth.isAdmin() ? '/admin/dashboard' : '/app/dashboard'" class="btn btn-primary btn-sm">
                Accéder à mon espace →
              </a>
            </ng-container>
            <ng-template #unauthenticatedNav>
              <a routerLink="/login" class="btn btn-secondary btn-sm">Connexion</a>
              <a routerLink="/register" class="btn btn-primary btn-sm">Créer un compte</a>
            </ng-template>
          </div>
        </div>
      </nav>

      <!-- Hero Header -->
      <header class="hero-section">
        <div class="hero-content">
          <div class="hero-tag">TRANSITION ÉCOLOGIQUE UNIVERSITAIRE</div>
          <h1 class="hero-title">Engagez-vous pour un campus plus vert et durable</h1>
          <p class="hero-subtitle">
            Rejoignez des challenges environnementaux concrets, gagnez des points éco-citoyens,
            débloquez des badges honorifiques et signalez les anomalies sur votre campus.
          </p>
          <div class="hero-cta">
            <a routerLink="/register" class="btn btn-primary btn-lg">Rejoindre l'initiative</a>
            <a routerLink="/login" class="btn btn-secondary btn-lg">Espace Connexion</a>
          </div>
        </div>
      </header>

      <!-- Key Pillars / ODD Section -->
      <section class="pillars-section">
        <div class="section-container">
          <div class="section-header">
            <h2>Notre Engagement & Alignement ODD</h2>
            <p>EcoCampus s'aligne directement sur les Objectifs de Développement Durable de l'ONU.</p>
          </div>
          <div class="grid-cols-3">
            <div class="pillar-card">
              <div class="pillar-icon">♻️</div>
              <h3>ODD 12 : Consommation Responsable</h3>
              <p>Tri sélectif, réduction des déchets plastiques, recyclage du papier et réemploi solidaire au quotidien.</p>
            </div>
            <div class="pillar-card">
              <div class="pillar-icon">🌍</div>
              <h3>ODD 13 : Action pour le Climat</h3>
              <p>Sensibilisation aux économies d’énergie, extinction des veilles informatiques et mobilité douce.</p>
            </div>
            <div class="pillar-card">
              <div class="pillar-icon">🎖️</div>
              <h3>Émulation & Reconnaissance</h3>
              <p>Validation par les gestionnaires du campus, classement dynamique et badges honorifiques (Débutant à Expert).</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Available Actions Preview (Live from API) -->
      <section class="actions-preview-section">
        <div class="section-container">
          <div class="section-header flex justify-between items-center">
            <div>
              <h2>Actions Écologiques Ouvertes</h2>
              <p>Découvrez les missions en cours prêtes à accueillir des volontaires.</p>
            </div>
            <a routerLink="/login" class="view-all-link">Voir toutes les actions →</a>
          </div>

          <app-loading-spinner *ngIf="loading()"></app-loading-spinner>

          <app-empty-state
            *ngIf="!loading() && availableActions().length === 0"
            title="Aucune action ouverte actuellement"
            description="Revenez très vite pour découvrir de nouveaux challenges écologiques sur le campus !"
          ></app-empty-state>

          <div class="grid-cols-3" *ngIf="!loading() && availableActions().length > 0">
            <div class="card card-hoverable action-card" *ngFor="let action of availableActions().slice(0, 6)">
              <div class="action-card-header">
                <span class="category-badge" *ngIf="action.categorie">{{ action.categorie.nom | uppercase }}</span>
                <span class="points-badge">+{{ action.points }} pts</span>
              </div>
              <div class="card-body">
                <h3 class="action-title">{{ action.titre }}</h3>
                <p class="action-desc">{{ (action.description || 'Action environnementale sur le campus.') | truncate:95 }}</p>
                <div class="action-meta">
                  <div class="meta-item">
                    <span>📍</span>
                    <span>{{ action.lieu ? action.lieu.nom + ' (' + action.lieu.batiment + ')' : 'Campus' }}</span>
                  </div>
                  <div class="meta-item">
                    <span>🗓️</span>
                    <span>Jusqu'au {{ action.dateFin | date:'dd/MM/yyyy' }}</span>
                  </div>
                  <div class="meta-item">
                    <span>👥</span>
                    <span>Capacité : {{ action.capaciteMax }} participants</span>
                  </div>
                </div>
              </div>
              <div class="card-footer">
                <a routerLink="/login" class="btn btn-outline-primary btn-sm w-full">Participer</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Footer -->
      <footer class="public-footer">
        <div class="footer-container">
          <div class="footer-brand">
            <span class="brand-icon">🌱</span>
            <strong>EcoCampus</strong> — Plateforme de valorisation des initiatives écologiques
          </div>
          <p class="footer-text">
            Projet Académique DS1 • Spring Boot & Angular • Développé selon les standards d'architecture logicielle.
          </p>
        </div>
      </footer>
    </div>
  `,
  styles: [`
    .landing-page {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      background: #f8fafc;
    }

    .public-nav {
      background: #ffffff;
      border-bottom: 1px solid var(--border-color);
      height: 64px;
      position: sticky;
      top: 0;
      z-index: 1000;
    }

    .nav-container {
      max-width: 1280px;
      margin: 0 auto;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 1.5rem;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 1.25rem;
      font-weight: 800;
      color: var(--color-primary-800);
    }

    .brand-icon {
      font-size: 1.5rem;
    }

    .nav-actions {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .hero-section {
      background: linear-gradient(135deg, #064e3b 0%, #047857 50%, #10b981 100%);
      color: #ffffff;
      padding: 5rem 1.5rem;
      text-align: center;
    }

    .hero-content {
      max-width: 800px;
      margin: 0 auto;
    }

    .hero-tag {
      display: inline-block;
      background: rgba(255, 255, 255, 0.15);
      border: 1px solid rgba(255, 255, 255, 0.3);
      padding: 0.25rem 0.875rem;
      border-radius: var(--radius-full);
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      margin-bottom: 1.25rem;
      backdrop-filter: blur(4px);
    }

    .hero-title {
      font-size: 2.75rem;
      font-weight: 900;
      line-height: 1.15;
      margin-bottom: 1.25rem;
      color: #ffffff;
      @media (max-width: 640px) {
        font-size: 2rem;
      }
    }

    .hero-subtitle {
      font-size: 1.125rem;
      line-height: 1.6;
      color: rgba(255, 255, 255, 0.9);
      margin-bottom: 2rem;
    }

    .hero-cta {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .section-container {
      max-width: 1280px;
      margin: 0 auto;
      padding: 4rem 1.5rem;
    }

    .section-header {
      margin-bottom: 2.5rem;
      h2 {
        font-size: 1.875rem;
        margin-bottom: 0.5rem;
      }
      p {
        font-size: 1rem;
      }
    }

    .pillars-section {
      background: #ffffff;
      border-bottom: 1px solid var(--border-color);
    }

    .pillar-card {
      background: #f8fafc;
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      padding: 2rem 1.5rem;
      transition: transform var(--transition-fast);
      &:hover {
        transform: translateY(-4px);
      }
      .pillar-icon {
        font-size: 2.5rem;
        margin-bottom: 1rem;
      }
      h3 {
        font-size: 1.125rem;
        margin-bottom: 0.75rem;
      }
      p {
        font-size: 0.875rem;
        line-height: 1.5;
      }
    }

    .actions-preview-section {
      background: var(--bg-body);
    }

    .view-all-link {
      font-weight: 600;
      font-size: 0.875rem;
    }

    .action-card {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .action-card-header {
      padding: 1rem 1.25rem;
      background: #f8fafc;
      border-bottom: 1px solid var(--border-color);
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .category-badge {
      font-size: 0.6875rem;
      font-weight: 700;
      color: var(--color-primary-700);
      background: var(--color-primary-100);
      padding: 2px 8px;
      border-radius: var(--radius-full);
      text-transform: uppercase;
    }

    .points-badge {
      font-size: 0.75rem;
      font-weight: 800;
      color: #92400e;
      background: #fef3c7;
      padding: 2px 8px;
      border-radius: var(--radius-full);
    }

    .action-title {
      font-size: 1.0625rem;
      margin-bottom: 0.5rem;
    }

    .action-desc {
      font-size: 0.8125rem;
      margin-bottom: 1rem;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .action-meta {
      display: flex;
      flex-direction: column;
      gap: 0.375rem;
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    .meta-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .w-full {
      width: 100%;
    }

    .public-footer {
      background: #0f172a;
      color: #94a3b8;
      padding: 3rem 1.5rem;
      margin-top: auto;
      text-align: center;
    }

    .footer-container {
      max-width: 800px;
      margin: 0 auto;
    }

    .footer-brand {
      color: #ffffff;
      font-size: 1rem;
      margin-bottom: 0.5rem;
    }

    .footer-text {
      font-size: 0.8125rem;
      line-height: 1.5;
    }
  `]
})
export class HomeComponent implements OnInit {
  private actionService = inject(ActionService);
  readonly auth = inject(AuthService);

  availableActions = signal<ActionEcologique[]>([]);
  loading = signal<boolean>(true);

  ngOnInit(): void {
    this.actionService.getDisponibles().subscribe({
      next: (actions) => {
        this.availableActions.set(actions);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }
}
