import { Component, OnInit, OnDestroy, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { ActionService } from '../../../core/services/action.service';
import { CategorieService } from '../../../core/services/categorie.service';
import { ParticipationService } from '../../../core/services/participation.service';
import { StudentService } from '../../../core/services/student.service';
import { AuthService } from '../../../core/auth/auth.service';
import { ActionEcologique } from '../../../shared/models/action.model';
import { Categorie } from '../../../shared/models/referential.model';
import { ActionCardComponent } from '../../../shared/components/action-card/action-card.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-activity-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    ActionCardComponent,
    LoadingSpinnerComponent,
    EmptyStateComponent,
    ModalComponent
  ],
  template: `
    <div class="activities-page">
      <!-- Page Header -->
      <div class="page-header">
        <div>
          <h1>Actions Écologiques du Campus</h1>
          <p>Explorez les défis environnementaux, inscrivez-vous et collectez des points éco-citoyens.</p>
        </div>
      </div>

      <!-- Controls & Filter Toolbar -->
      <div class="toolbar-card card">
        <div class="card-body">
          <div class="toolbar-row">
            <!-- Filter Tabs -->
            <div class="filter-tabs">
              <button
                class="tab-btn"
                [class.active]="filterMode() === 'disponibles'"
                (click)="switchFilterMode('disponibles')"
              >
                🌿 Disponibles & Ouvertes
              </button>
              <button
                class="tab-btn"
                [class.active]="filterMode() === 'all'"
                (click)="switchFilterMode('all')"
              >
                📋 Toutes les Actions
              </button>
            </div>

            <!-- Search & Category Filters -->
            <div class="search-filters">
              <div class="search-input-wrapper">
                <input
                  type="text"
                  class="form-control"
                  placeholder="Rechercher par titre, description..."
                  [(ngModel)]="searchQuery"
                />
              </div>

              <select class="form-control category-select" [(ngModel)]="selectedCategory">
                <option value="">Toutes catégories</option>
                <option *ngFor="let cat of categories()" [value]="cat.id">
                  {{ cat.nom }}
                </option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- Loading State -->
      <app-loading-spinner *ngIf="loading()"></app-loading-spinner>

      <!-- Error State -->
      <div class="card error-banner" *ngIf="!loading() && loadError()">
        <div class="card-body flex justify-between items-center">
          <span>⚠️ {{ loadError() }}</span>
          <button class="btn btn-sm btn-secondary" (click)="loadActions()">Réessayer</button>
        </div>
      </div>

      <!-- Empty State -->
      <app-empty-state
        *ngIf="!loading() && !loadError() && filteredActions().length === 0"
        title="Aucune action écologique trouvée"
        description="Essayez de modifier vos filtres ou revenez bientôt pour de nouveaux défis."
      ></app-empty-state>

      <!-- Action Cards Grid (Parent -> Child via @Input, Child -> Parent via @Output / EventEmitter) -->
      <div class="grid-cols-3" *ngIf="!loading() && !loadError() && filteredActions().length > 0">
        <app-action-card
          *ngFor="let action of filteredActions()"
          [action]="action"
          [isRegistered]="isUserRegistered(action.id)"
          (viewDetails)="navigateToDetails($event)"
          (participate)="openJoinModal($event)"
        ></app-action-card>
      </div>

      <!-- Join Modal -->
      <app-modal
        [isOpen]="actionToJoin() !== null"
        [title]="'Inscription : ' + (actionToJoin()?.titre || '')"
        confirmText="Confirmer mon inscription"
        (close)="actionToJoin.set(null)"
        (confirm)="confirmJoin()"
      >
        <div *ngIf="actionToJoin() as act">
          <p class="modal-info-text">
            Vous êtes sur le point de vous inscrire à ce défi écologique. Dès réalisation, votre participation sera validée par l'administration pour vous attribuer <strong>+{{ act.points }} points</strong>.
          </p>
          <div class="action-summary-box">
            <div>📍 <strong>Lieu :</strong> {{ act.lieu?.nom }} ({{ act.lieu?.batiment }})</div>
            <div>🗓️ <strong>Date limite :</strong> {{ act.dateFin }}</div>
            <div>👥 <strong>Capacité :</strong> {{ act.capaciteMax }} participants</div>
          </div>
          <div class="form-group mt-4">
            <label for="commentInput">Commentaire / Message d'inscription (optionnel) :</label>
            <input
              id="commentInput"
              type="text"
              class="form-control"
              [(ngModel)]="participationComment"
              placeholder="Ex: Présent dès 14h avec gants et sacs..."
            />
          </div>
        </div>
      </app-modal>
    </div>
  `,
  styles: [`
    .activities-page {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .page-header h1 {
      font-size: 1.625rem;
      margin-bottom: 0.25rem;
    }

    .toolbar-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .filter-tabs {
      display: flex;
      background: #f1f5f9;
      border-radius: var(--radius-sm);
      padding: 3px;
    }

    .tab-btn {
      border: none;
      background: transparent;
      padding: 6px 14px;
      font-size: 0.8125rem;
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

    .search-filters {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      flex: 1;
      justify-content: flex-end;
      min-width: 280px;
    }

    .search-input-wrapper {
      max-width: 320px;
      width: 100%;
    }

    .category-select {
      max-width: 200px;
    }

    .action-grid-item {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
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
      text-transform: uppercase;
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
      line-height: 1.4;
      margin-bottom: 1rem;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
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

    .action-summary-box {
      background: #f8fafc;
      border: 1px solid var(--border-color);
      border-radius: var(--radius-sm);
      padding: 0.875rem;
      font-size: 0.8125rem;
      display: flex;
      flex-direction: column;
      gap: 0.375rem;
      margin-top: 0.75rem;
    }

    .modal-info-text {
      font-size: 0.875rem;
      color: var(--text-muted);
      line-height: 1.5;
    }

    .mt-4 {
      margin-top: 1rem;
    }
  `]
})
export class ActivityListComponent implements OnInit, OnDestroy {
  private actionService = inject(ActionService);
  private categorieService = inject(CategorieService);
  private participationService = inject(ParticipationService);
  private studentService = inject(StudentService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  private router = inject(Router);
  private destroy$ = new Subject<void>();

  loading = signal<boolean>(true);
  loadError = signal<string | null>(null);
  actions = signal<ActionEcologique[]>([]);
  categories = signal<Categorie[]>([]);
  userParticipatingActionIds = signal<Set<number>>(new Set());

  filterMode = signal<'disponibles' | 'all'>('disponibles');
  private searchQuerySignal = signal<string>('');
  private selectedCategorySignal = signal<string>('');

  get searchQuery(): string {
    return this.searchQuerySignal();
  }
  set searchQuery(val: string) {
    this.searchQuerySignal.set(val);
  }

  get selectedCategory(): string {
    return this.selectedCategorySignal();
  }
  set selectedCategory(val: string) {
    this.selectedCategorySignal.set(val);
  }

  actionToJoin = signal<ActionEcologique | null>(null);
  participationComment: string = '';

  filteredActions = computed(() => {
    let list = this.actions();
    const query = this.searchQuerySignal().trim().toLowerCase();
    const catId = this.selectedCategorySignal() ? Number(this.selectedCategorySignal()) : null;

    if (query) {
      list = list.filter(a =>
        a.titre.toLowerCase().includes(query) ||
        (a.description && a.description.toLowerCase().includes(query)) ||
        (a.lieu && a.lieu.nom.toLowerCase().includes(query))
      );
    }

    if (catId) {
      list = list.filter(a => a.categorie && a.categorie.id === catId);
    }

    return list;
  });

  ngOnInit(): void {
    this.loadCategories();
    this.loadUserParticipations();
    this.loadActions();
  }

  /**
   * Annule les abonnements HTTP en cours à la destruction du composant pour éviter toute fuite mémoire.
   */
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadCategories(): void {
    this.categorieService.getAll()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (cats) => this.categories.set(cats)
      });
  }

  loadUserParticipations(): void {
    const user = this.auth.currentUser();
    if (user) {
      this.studentService.getParticipations(user.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (parts) => {
            const ids = new Set(parts.map(p => p.actionEcologique.id));
            this.userParticipatingActionIds.set(ids);
          }
        });
    }
  }

  switchFilterMode(mode: 'disponibles' | 'all'): void {
    this.filterMode.set(mode);
    this.loadActions();
  }

  loadActions(): void {
    this.loading.set(true);
    this.loadError.set(null);
    const obs = this.filterMode() === 'disponibles'
      ? this.actionService.getDisponibles()
      : this.actionService.getAll();

    obs.pipe(takeUntil(this.destroy$)).subscribe({
      next: (data) => {
        this.actions.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.loadError.set(err.message || 'Impossible de charger les actions écologiques.');
        this.toast.error('Erreur de chargement', this.loadError()!);
      }
    });
  }

  isUserRegistered(actionId: number): boolean {
    return this.userParticipatingActionIds().has(actionId);
  }

  navigateToDetails(actionId: number): void {
    this.router.navigate(['/app/activities', actionId]);
  }

  openJoinModal(action: ActionEcologique): void {
    this.actionToJoin.set(action);
    this.participationComment = '';
  }

  confirmJoin(): void {
    const action = this.actionToJoin();
    const user = this.auth.currentUser();
    if (!action || !user) return;

    this.participationService.demander({
      etudiantId: user.id,
      actionEcologiqueId: action.id,
      commentaire: this.participationComment.trim() || undefined
    }).subscribe({
      next: () => {
        this.toast.success('Inscription réussie !', `Votre participation à "${action.titre}" a été soumise.`);
        this.actionToJoin.set(null);
        this.userParticipatingActionIds.update(set => new Set([...set, action.id]));
      },
      error: (err) => {
        this.toast.error('Erreur', err.message || 'Impossible de s’inscrire.');
      }
    });
  }
}
