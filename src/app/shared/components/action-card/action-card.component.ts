import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActionEcologique } from '../../models/action.model';
import { StatusPillComponent } from '../status-pill/status-pill.component';
import { TruncatePipe } from '../../pipes/truncate.pipe';

/**
 * Composant enfant réutilisable affichant une action écologique.
 * Reçoit les données depuis le composant parent via @Input et notifie
 * les actions utilisateur (sélection de détails, participation) via @Output / EventEmitter.
 */
@Component({
  selector: 'app-action-card',
  standalone: true,
  imports: [CommonModule, StatusPillComponent, TruncatePipe],
  template: `
    <div
      class="card card-hoverable action-grid-item"
      [ngClass]="{ 'action-registered': isRegistered, 'action-inactive': !canJoin && !isRegistered }"
    >
      <div
        class="item-header"
        [ngStyle]="{ 'border-top': isHighImpact ? '3px solid #10b981' : '3px solid #e2e8f0' }"
      >
        <span class="category-tag" *ngIf="action.categorie">{{ action.categorie.nom | uppercase }}</span>
        <span class="category-tag neutral-tag" *ngIf="!action.categorie">CAMPUS</span>
        <span class="points-tag">+{{ action.points }} pts</span>
      </div>

      <div class="card-body">
        <div class="status-indicator">
          <app-status-pill [status]="action.statut"></app-status-pill>
          <span class="user-participating-badge" *ngIf="isRegistered">
            ✓ Déjà inscrit
          </span>
        </div>

        <h3 class="action-card-title">{{ action.titre }}</h3>
        <p class="action-card-desc">
          {{ (action.description || 'Action environnementale sur le campus.') | truncate:95 }}
        </p>

        <div class="action-info-list">
          <div class="info-row">
            <span>📍</span>
            <span><strong>Lieu :</strong> {{ action.lieu?.nom || 'Campus' }} <span *ngIf="action.lieu?.batiment">({{ action.lieu?.batiment }})</span></span>
          </div>
          <div class="info-row">
            <span>🗓️</span>
            <span><strong>Période :</strong> {{ action.dateDebut | date:'dd/MM/yyyy' }} au {{ action.dateFin | date:'dd/MM/yyyy' }}</span>
          </div>
          <div class="info-row">
            <span>👥</span>
            <span><strong>Capacité max :</strong> {{ action.capaciteMax }} places</span>
          </div>
          <div class="info-row" *ngIf="timelineHint">
            <span>⏳</span>
            <span>{{ timelineHint }}</span>
          </div>
        </div>
      </div>

      <div class="card-footer actions-footer">
        <button type="button" class="btn btn-secondary btn-sm" (click)="viewDetails.emit(action.id)">
          Détails
        </button>
        <button
          type="button"
          class="btn btn-primary btn-sm"
          [disabled]="!canJoin"
          (click)="participate.emit(action)"
        >
          {{ isRegistered ? 'Inscrit' : (action.statut === 'ANNULEE' || action.statut === 'TERMINEE' ? 'Clôturée' : 'Participer') }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .action-grid-item {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      height: 100%;
      overflow: hidden;

      &.action-registered {
        border-color: var(--color-primary-300);
      }

      &.action-inactive {
        opacity: 0.85;
      }
    }

    .item-header {
      padding: 1rem 1.25rem;
      background: #f8fafc;
      border-bottom: 1px solid var(--border-color);
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .category-tag {
      font-size: 0.6875rem;
      font-weight: 700;
      color: var(--color-primary-800);
      background: var(--color-primary-100);
      padding: 2px 8px;
      border-radius: var(--radius-full);

      &.neutral-tag {
        color: #475569;
        background: #e2e8f0;
      }
    }

    .points-tag {
      font-size: 0.75rem;
      font-weight: 800;
      color: #92400e;
      background: #fef3c7;
      padding: 2px 8px;
      border-radius: var(--radius-full);
    }

    .status-indicator {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 0.75rem;
    }

    .user-participating-badge {
      font-size: 0.6875rem;
      font-weight: 700;
      color: var(--color-primary-700);
      background: var(--color-primary-50);
      padding: 2px 6px;
      border-radius: 4px;
      border: 1px solid var(--color-primary-200);
    }

    .action-card-title {
      font-size: 1.125rem;
      margin-bottom: 0.5rem;
    }

    .action-card-desc {
      font-size: 0.8125rem;
      color: var(--text-muted);
      line-height: 1.45;
      margin-bottom: 1rem;
      min-height: 2.35rem;
    }

    .action-info-list {
      display: flex;
      flex-direction: column;
      gap: 0.375rem;
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    .info-row {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .actions-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
  `]
})
export class ActionCardComponent implements OnInit, OnChanges {
  @Input({ required: true }) action!: ActionEcologique;
  @Input() isRegistered: boolean = false;

  @Output() viewDetails = new EventEmitter<number>();
  @Output() participate = new EventEmitter<ActionEcologique>();

  canJoin: boolean = true;
  isHighImpact: boolean = false;
  timelineHint: string = '';

  ngOnInit(): void {
    this.computeDisplayState();
  }

  /**
   * Recalcule l'éligibilité d'inscription et l'échéance dès qu'une @Input change.
   */
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['action'] || changes['isRegistered']) {
      this.computeDisplayState();
    }
  }

  private computeDisplayState(): void {
    if (!this.action) return;
    this.canJoin =
      !this.isRegistered &&
      this.action.statut !== 'ANNULEE' &&
      this.action.statut !== 'TERMINEE';
    this.isHighImpact = (this.action.points ?? 0) >= 30;

    if (this.action.dateFin) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const end = new Date(`${this.action.dateFin}T00:00:00`);
      const diffDays = Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      if (this.action.statut === 'ANNULEE') {
        this.timelineHint = 'Mission annulée';
      } else if (diffDays < 0) {
        this.timelineHint = 'Période terminée';
      } else if (diffDays === 0) {
        this.timelineHint = 'Dernier jour pour participer';
      } else {
        this.timelineHint = `${diffDays} jour(s) restant(s)`;
      }
    }
  }
}
