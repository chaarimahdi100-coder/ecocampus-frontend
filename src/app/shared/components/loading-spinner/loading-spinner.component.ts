import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="spinner-container" [class.full-page]="fullPage">
      <div class="spinner" [style.width.px]="size" [style.height.px]="size"></div>
      <p class="spinner-message" *ngIf="message">{{ message }}</p>
    </div>
  `,
  styles: [`
    .spinner-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 2.5rem 1rem;
      gap: 1rem;
    }

    .spinner-container.full-page {
      min-height: 60vh;
    }

    .spinner {
      border: 3px solid rgba(16, 185, 129, 0.15);
      border-top-color: var(--color-primary-600);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .spinner-message {
      font-size: 0.875rem;
      color: var(--text-muted);
      font-weight: 500;
    }
  `]
})
export class LoadingSpinnerComponent {
  @Input() size: number = 36;
  @Input() message?: string = 'Chargement des données...';
  @Input() fullPage: boolean = false;
}
