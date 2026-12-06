import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="stat-card">
      <div class="stat-icon" [ngClass]="theme">
        <ng-content select="[icon]"></ng-content>
      </div>
      <div class="stat-details">
        <div class="stat-label">{{ label }}</div>
        <div class="stat-value">{{ value }}</div>
        <div class="stat-subtext" *ngIf="subtext">{{ subtext }}</div>
      </div>
    </div>
  `,
  styles: [`
    .stat-card {
      background: #ffffff;
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      padding: 1.25rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      box-shadow: var(--shadow-sm);
      transition: transform var(--transition-fast), box-shadow var(--transition-fast);
      &:hover {
        transform: translateY(-2px);
        box-shadow: var(--shadow-md);
      }
    }

    .stat-icon {
      width: 52px;
      height: 52px;
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
      flex-shrink: 0;

      &.emerald { background-color: var(--color-primary-100); color: var(--color-primary-700); }
      &.amber { background-color: var(--color-accent-amber-light); color: var(--color-accent-amber); }
      &.blue { background-color: var(--color-accent-blue-light); color: var(--color-accent-blue); }
      &.purple { background-color: var(--color-accent-purple-light); color: var(--color-accent-purple); }
      &.danger { background-color: var(--color-danger-light); color: var(--color-danger); }
    }

    .stat-details {
      flex: 1;
      min-width: 0;
    }

    .stat-label {
      font-size: 0.8125rem;
      font-weight: 600;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .stat-value {
      font-size: 1.625rem;
      font-weight: 800;
      color: var(--text-main);
      line-height: 1.2;
      margin-top: 0.125rem;
    }

    .stat-subtext {
      font-size: 0.75rem;
      color: var(--text-subtle);
      margin-top: 0.25rem;
    }
  `]
})
export class StatCardComponent {
  @Input({ required: true }) label: string = '';
  @Input({ required: true }) value: string | number = '';
  @Input() subtext?: string;
  @Input() theme: 'emerald' | 'amber' | 'blue' | 'purple' | 'danger' = 'emerald';
}
