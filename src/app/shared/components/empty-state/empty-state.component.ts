import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="empty-state">
      <div class="empty-icon">{{ icon }}</div>
      <h4 class="empty-title">{{ title }}</h4>
      <p class="empty-desc">{{ description }}</p>
      <div class="empty-action" *ngIf="actionLabel">
        <button class="btn btn-primary btn-sm" (click)="actionClicked.emit()">
          {{ actionLabel }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .empty-state {
      padding: 3.5rem 1.5rem;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: var(--bg-surface);
      border-radius: var(--radius-md);
      border: 1px dashed var(--border-color);
    }

    .empty-icon {
      font-size: 2.75rem;
      margin-bottom: 1rem;
      opacity: 0.8;
    }

    .empty-title {
      font-size: 1.125rem;
      font-weight: 700;
      color: var(--text-main);
      margin-bottom: 0.375rem;
    }

    .empty-desc {
      font-size: 0.875rem;
      color: var(--text-muted);
      max-width: 420px;
      line-height: 1.5;
      margin-bottom: 1.25rem;
    }

    .empty-action {
      margin-top: 0.5rem;
    }
  `]
})
export class EmptyStateComponent {
  @Input() icon: string = '🍃';
  @Input({ required: true }) title: string = 'Aucune donnée disponible';
  @Input() description: string = 'Il n’y a aucun élément à afficher pour le moment.';
  @Input() actionLabel?: string;
  @Output() actionClicked = new EventEmitter<void>();
}
