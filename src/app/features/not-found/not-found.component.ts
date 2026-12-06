import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="not-found-page">
      <div class="card not-found-card">
        <div class="card-body">
          <div class="code">404</div>
          <h2>Page Introuvable</h2>
          <p>La page que vous recherchez n'existe pas ou a été déplacée.</p>
          <div class="mt-4">
            <a routerLink="/" class="btn btn-primary">Retour à l'accueil</a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .not-found-page {
      min-height: 80vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem;
    }

    .not-found-card {
      max-width: 460px;
      width: 100%;
      text-align: center;
      padding: 2rem;
    }

    .code {
      font-size: 4rem;
      font-weight: 900;
      color: var(--color-primary-600);
      line-height: 1;
      margin-bottom: 0.5rem;
    }

    h2 {
      font-size: 1.5rem;
      margin-bottom: 0.5rem;
    }

    p {
      color: var(--text-muted);
      font-size: 0.9375rem;
    }

    .mt-4 {
      margin-top: 1.5rem;
    }
  `]
})
export class NotFoundComponent {}
