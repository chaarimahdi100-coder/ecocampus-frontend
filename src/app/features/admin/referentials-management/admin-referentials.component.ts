import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CategorieService } from '../../../core/services/categorie.service';
import { LieuService } from '../../../core/services/lieu.service';
import { BadgeService } from '../../../core/services/badge.service';
import { AttributionBadgeService } from '../../../core/services/attribution-badge.service';
import { StudentService } from '../../../core/services/student.service';
import { Categorie, CategorieRequestDTO, Lieu, LieuRequestDTO } from '../../../shared/models/referential.model';
import { Badge, BadgeRequestDTO, AttributionBadge, AttributionBadgeRequestDTO, NiveauBadge } from '../../../shared/models/badge.model';
import { Etudiant } from '../../../shared/models/etudiant.model';
import { StatusPillComponent } from '../../../shared/components/status-pill/status-pill.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-admin-referentials',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    StatusPillComponent,
    LoadingSpinnerComponent,
    ModalComponent
  ],
  template: `
    <div class="admin-referentials-page">
      <div class="page-header">
        <h1>Référentiels & Paramétrages ÉcoCampus 🏷️</h1>
        <p>Gérez les catégories thématiques, les lieux physiques, le catalogue des badges et les attributions manuelles.</p>
      </div>

      <!-- Navigation Tabs -->
      <div class="tabs-toolbar card">
        <div class="card-body">
          <div class="filter-tabs">
            <button
              class="tab-btn"
              [class.active]="activeTab() === 'categories'"
              (click)="activeTab.set('categories')"
            >
              📂 Catégories ({{ categories().length }})
            </button>
            <button
              class="tab-btn"
              [class.active]="activeTab() === 'lieux'"
              (click)="activeTab.set('lieux')"
            >
              📍 Lieux du Campus ({{ lieux().length }})
            </button>
            <button
              class="tab-btn"
              [class.active]="activeTab() === 'badges'"
              (click)="activeTab.set('badges')"
            >
              🎖️ Catalogue des Badges ({{ badges().length }})
            </button>
            <button
              class="tab-btn"
              [class.active]="activeTab() === 'attributions'"
              (click)="activeTab.set('attributions')"
            >
              🏅 Attributions Manuelles
            </button>
          </div>
        </div>
      </div>

      <app-loading-spinner *ngIf="loading()"></app-loading-spinner>

      <!-- ================= TAB 1: CATEGORIES ================= -->
      <div *ngIf="!loading() && activeTab() === 'categories'" class="tab-panel">
        <div class="panel-header flex justify-between items-center mb-4">
          <h3>Catégories d'Actions Écologiques</h3>
          <button class="btn btn-primary btn-sm" (click)="openCreateCategoryModal()">
            + Nouvelle Catégorie
          </button>
        </div>

        <div class="card">
          <div class="table-responsive">
            <table class="table">
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>Description</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let cat of categories()">
                  <td><strong>{{ cat.nom }}</strong></td>
                  <td>{{ cat.description || '-' }}</td>
                  <td>
                    <div class="btn-group">
                      <button class="btn btn-sm btn-secondary" (click)="openEditCategoryModal(cat)">✏️</button>
                      <button class="btn btn-sm btn-secondary btn-del" (click)="deleteCategory(cat.id)">🗑️</button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- ================= TAB 2: LIEUX ================= -->
      <div *ngIf="!loading() && activeTab() === 'lieux'" class="tab-panel">
        <div class="panel-header flex justify-between items-center mb-4">
          <h3>Lieux & Bâtiments du Campus</h3>
          <button class="btn btn-primary btn-sm" (click)="openCreateLieuModal()">
            + Nouveau Lieu
          </button>
        </div>

        <div class="card">
          <div class="table-responsive">
            <table class="table">
              <thead>
                <tr>
                  <th>Nom du Lieu</th>
                  <th>Bâtiment</th>
                  <th>Description</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let l of lieux()">
                  <td><strong>{{ l.nom }}</strong></td>
                  <td>{{ l.batiment }}</td>
                  <td>{{ l.description || '-' }}</td>
                  <td>
                    <div class="btn-group">
                      <button class="btn btn-sm btn-secondary" (click)="openEditLieuModal(l)">✏️</button>
                      <button class="btn btn-sm btn-secondary btn-del" (click)="deleteLieu(l.id)">🗑️</button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- ================= TAB 3: BADGES ================= -->
      <div *ngIf="!loading() && activeTab() === 'badges'" class="tab-panel">
        <div class="panel-header flex justify-between items-center mb-4">
          <h3>Catalogue des Badges & Seuils de Points</h3>
          <button class="btn btn-primary btn-sm" (click)="openCreateBadgeModal()">
            + Nouveau Badge
          </button>
        </div>

        <div class="card">
          <div class="table-responsive">
            <table class="table">
              <thead>
                <tr>
                  <th>Badge</th>
                  <th>Niveau</th>
                  <th>Seuil de Points</th>
                  <th>Description</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let b of badges()">
                  <td><strong>{{ b.nom }}</strong></td>
                  <td><app-status-pill [status]="b.niveau"></app-status-pill></td>
                  <td><span class="badge-pill pill-warning">{{ b.seuilPoints }} pts</span></td>
                  <td>{{ b.description }}</td>
                  <td>
                    <div class="btn-group">
                      <button class="btn btn-sm btn-secondary" (click)="openEditBadgeModal(b)">✏️</button>
                      <button class="btn btn-sm btn-secondary btn-del" (click)="deleteBadge(b.id)">🗑️</button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- ================= TAB 4: MANUAL ATTRIBUTIONS ================= -->
      <div *ngIf="!loading() && activeTab() === 'attributions'" class="tab-panel">
        <div class="panel-header flex justify-between items-center mb-4">
          <h3>Attributions de Badges Enregistrées</h3>
          <button class="btn btn-primary btn-sm" (click)="openManualAwardModal = true">
            + Attribuer un Badge à un Étudiant
          </button>
        </div>

        <div class="card">
          <div class="table-responsive">
            <table class="table">
              <thead>
                <tr>
                  <th>Étudiant Bénéficiaire</th>
                  <th>Badge Attribué</th>
                  <th>Niveau</th>
                  <th>Points à l'Obtention</th>
                  <th>Date d'Obtention</th>
                  <th>Révocation</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let attr of attributions()">
                  <td>
                    <strong>{{ attr.etudiant.prenom }} {{ attr.etudiant.nom }}</strong>
                    <div class="sub-text">{{ attr.etudiant.email | lowercase }}</div>
                  </td>
                  <td><strong>{{ attr.badge.nom }}</strong></td>
                  <td><app-status-pill [status]="attr.badge.niveau"></app-status-pill></td>
                  <td>{{ attr.pointsAuMomentObtention }} pts</td>
                  <td>{{ attr.dateObtention | date:'dd/MM/yyyy' }}</td>
                  <td>
                    <button class="btn btn-sm btn-secondary btn-del" (click)="deleteAttribution(attr.id)">
                      Révoquer ✕
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Modals -->

      <!-- 1. Category Modal -->
      <app-modal
        [isOpen]="categoryModalOpen"
        [title]="editingCategoryId ? 'Modifier Catégorie' : 'Nouvelle Catégorie'"
        [confirmDisabled]="catForm.invalid || submitting()"
        (close)="categoryModalOpen = false"
        (confirm)="submitCategory()"
      >
        <form [formGroup]="catForm">
          <div class="form-group">
            <label for="catNom">Nom de la catégorie <span class="required">*</span></label>
            <input
              id="catNom"
              type="text"
              class="form-control"
              [class.is-invalid]="isControlInvalid(catForm, 'nom')"
              formControlName="nom"
            />
            <div class="form-error" *ngIf="isControlInvalid(catForm, 'nom')">
              Le nom de la catégorie est obligatoire (minimum 2 caractères).
            </div>
          </div>
          <div class="form-group">
            <label for="catDesc">Description</label>
            <textarea id="catDesc" rows="3" class="form-control" formControlName="description"></textarea>
          </div>
        </form>
      </app-modal>

      <!-- 2. Lieu Modal -->
      <app-modal
        [isOpen]="lieuModalOpen"
        [title]="editingLieuId ? 'Modifier Lieu' : 'Nouveau Lieu'"
        [confirmDisabled]="lieuForm.invalid || submitting()"
        (close)="lieuModalOpen = false"
        (confirm)="submitLieu()"
      >
        <form [formGroup]="lieuForm">
          <div class="form-group">
            <label for="lieuNom">Nom du lieu <span class="required">*</span></label>
            <input
              id="lieuNom"
              type="text"
              class="form-control"
              [class.is-invalid]="isControlInvalid(lieuForm, 'nom')"
              formControlName="nom"
            />
            <div class="form-error" *ngIf="isControlInvalid(lieuForm, 'nom')">
              Le nom du lieu est obligatoire.
            </div>
          </div>
          <div class="form-group">
            <label for="lieuBat">Bâtiment <span class="required">*</span></label>
            <input
              id="lieuBat"
              type="text"
              class="form-control"
              [class.is-invalid]="isControlInvalid(lieuForm, 'batiment')"
              formControlName="batiment"
            />
            <div class="form-error" *ngIf="isControlInvalid(lieuForm, 'batiment')">
              Le bâtiment est obligatoire.
            </div>
          </div>
          <div class="form-group">
            <label for="lieuDesc">Description</label>
            <textarea id="lieuDesc" rows="3" class="form-control" formControlName="description"></textarea>
          </div>
        </form>
      </app-modal>

      <!-- 3. Badge Modal -->
      <app-modal
        [isOpen]="badgeModalOpen"
        [title]="editingBadgeId ? 'Modifier Badge' : 'Nouveau Badge'"
        [confirmDisabled]="badgeForm.invalid || submitting()"
        (close)="badgeModalOpen = false"
        (confirm)="submitBadge()"
      >
        <form [formGroup]="badgeForm">
          <div class="form-group">
            <label for="badgeNom">Nom du badge <span class="required">*</span></label>
            <input
              id="badgeNom"
              type="text"
              class="form-control"
              [class.is-invalid]="isControlInvalid(badgeForm, 'nom')"
              formControlName="nom"
            />
            <div class="form-error" *ngIf="isControlInvalid(badgeForm, 'nom')">
              Le nom du badge est obligatoire (minimum 2 caractères).
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="badgeNiv">Niveau <span class="required">*</span></label>
              <select id="badgeNiv" class="form-control" formControlName="niveau">
                <option value="DEBUTANT">Débutant</option>
                <option value="INTERMEDIAIRE">Intermédiaire</option>
                <option value="AVANCE">Avancé</option>
                <option value="EXPERT">Expert</option>
              </select>
            </div>
            <div class="form-group">
              <label for="badgeSeuil">Seuil de points <span class="required">*</span></label>
              <input
                id="badgeSeuil"
                type="number"
                min="0"
                class="form-control"
                [class.is-invalid]="isControlInvalid(badgeForm, 'seuilPoints')"
                formControlName="seuilPoints"
              />
              <div class="form-error" *ngIf="isControlInvalid(badgeForm, 'seuilPoints')">
                Le seuil doit être positif ou nul.
              </div>
            </div>
          </div>
          <div class="form-group">
            <label for="badgeDesc">Description honorifique</label>
            <textarea id="badgeDesc" rows="3" class="form-control" formControlName="description"></textarea>
          </div>
        </form>
      </app-modal>

      <!-- 4. Manual Award Modal -->
      <app-modal
        [isOpen]="openManualAwardModal"
        title="Attribuer manuellement un badge"
        confirmText="Attribuer le badge"
        [confirmDisabled]="!selectedAwardStudentId || !selectedAwardBadgeId || submitting()"
        (close)="openManualAwardModal = false"
        (confirm)="submitManualAward()"
      >
        <div class="form-group">
          <label for="awardEtudiant">Sélectionner l'étudiant <span class="required">*</span></label>
          <select id="awardEtudiant" class="form-control" [(ngModel)]="selectedAwardStudentId">
            <option [ngValue]="null">Choisir un étudiant...</option>
            <option *ngFor="let s of students()" [ngValue]="s.id">
              {{ s.prenom }} {{ s.nom }} ({{ s.email }})
            </option>
          </select>
        </div>

        <div class="form-group">
          <label for="awardBadge">Sélectionner le badge <span class="required">*</span></label>
          <select id="awardBadge" class="form-control" [(ngModel)]="selectedAwardBadgeId">
            <option [ngValue]="null">Choisir un badge...</option>
            <option *ngFor="let b of badges()" [ngValue]="b.id">
              {{ b.nom }} ({{ b.niveau }} - {{ b.seuilPoints }} pts)
            </option>
          </select>
        </div>
      </app-modal>
    </div>
  `,
  styles: [`
    .admin-referentials-page {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .filter-tabs {
      display: flex;
      background: #f1f5f9;
      border-radius: var(--radius-sm);
      padding: 3px;
      flex-wrap: wrap;
    }

    .tab-btn {
      border: none;
      background: transparent;
      padding: 8px 16px;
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

    .mb-4 {
      margin-bottom: 1rem;
    }

    .sub-text {
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    .btn-group {
      display: flex;
      align-items: center;
      gap: 0.25rem;
    }

    .btn-del:hover {
      background: #fee2e2;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }
  `]
})
export class AdminReferentialsComponent implements OnInit {
  private categorieService = inject(CategorieService);
  private lieuService = inject(LieuService);
  private badgeService = inject(BadgeService);
  private attributionService = inject(AttributionBadgeService);
  private studentService = inject(StudentService);
  private toast = inject(ToastService);
  private fb = inject(FormBuilder);

  loading = signal<boolean>(true);
  submitting = signal<boolean>(false);
  activeTab = signal<'categories' | 'lieux' | 'badges' | 'attributions'>('categories');

  categories = signal<Categorie[]>([]);
  lieux = signal<Lieu[]>([]);
  badges = signal<Badge[]>([]);
  attributions = signal<AttributionBadge[]>([]);
  students = signal<Etudiant[]>([]);

  // Modals state
  categoryModalOpen: boolean = false;
  editingCategoryId: number | null = null;
  catForm = this.fb.group({
    nom: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    description: ['']
  });

  lieuModalOpen: boolean = false;
  editingLieuId: number | null = null;
  lieuForm = this.fb.group({
    nom: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    batiment: ['', [Validators.required, Validators.maxLength(100)]],
    description: ['']
  });

  badgeModalOpen: boolean = false;
  editingBadgeId: number | null = null;
  badgeForm = this.fb.group({
    nom: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    description: [''],
    seuilPoints: [50, [Validators.required, Validators.min(0)]],
    niveau: ['DEBUTANT' as NiveauBadge, [Validators.required]]
  });

  openManualAwardModal: boolean = false;
  selectedAwardStudentId: number | null = null;
  selectedAwardBadgeId: number | null = null;

  ngOnInit(): void {
    this.loadAll();
  }

  isControlInvalid(form: FormGroup, field: string): boolean {
    const c = form.get(field);
    return !!(c && c.invalid && (c.dirty || c.touched));
  }

  loadAll(): void {
    this.loading.set(true);

    this.categorieService.getAll().subscribe(c => this.categories.set(c));
    this.lieuService.getAll().subscribe(l => this.lieux.set(l));
    this.badgeService.getAllBadges().subscribe(b => this.badges.set(b));
    this.attributionService.getAll().subscribe(a => this.attributions.set(a));
    this.studentService.getAll().subscribe({
      next: (s) => {
        this.students.set(s);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.toast.error('Erreur', err.message || 'Erreur lors du chargement des référentiels.');
      }
    });
  }

  // --- Category Methods ---
  openCreateCategoryModal(): void {
    this.editingCategoryId = null;
    this.catForm.reset({ nom: '', description: '' });
    this.categoryModalOpen = true;
  }

  openEditCategoryModal(cat: Categorie): void {
    this.editingCategoryId = cat.id;
    this.catForm.patchValue({ nom: cat.nom, description: cat.description || '' });
    this.categoryModalOpen = true;
  }

  submitCategory(): void {
    if (this.catForm.invalid) {
      this.catForm.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    const dto: CategorieRequestDTO = {
      nom: this.catForm.value.nom!.trim(),
      description: this.catForm.value.description?.trim() || undefined
    };

    if (this.editingCategoryId) {
      this.categorieService.update(this.editingCategoryId, dto).subscribe({
        next: (updated) => {
          this.submitting.set(false);
          this.toast.success('Modifié', `Catégorie "${updated.nom}" actualisée.`);
          this.categoryModalOpen = false;
          this.categories.update(list => list.map(c => c.id === updated.id ? updated : c));
        },
        error: (err) => {
          this.submitting.set(false);
          this.toast.error('Erreur', err.message);
        }
      });
    } else {
      this.categorieService.create(dto).subscribe({
        next: (created) => {
          this.submitting.set(false);
          this.toast.success('Créée', `Catégorie "${created.nom}" ajoutée.`);
          this.categoryModalOpen = false;
          this.categories.update(list => [...list, created]);
        },
        error: (err) => {
          this.submitting.set(false);
          this.toast.error('Erreur', err.message);
        }
      });
    }
  }

  deleteCategory(id: number): void {
    if (!confirm('Supprimer cette catégorie ?')) return;
    this.categorieService.delete(id).subscribe({
      next: () => {
        this.toast.success('Supprimée', 'Catégorie supprimée.');
        this.categories.update(list => list.filter(c => c.id !== id));
      },
      error: (err) => this.toast.error('Erreur', err.message)
    });
  }

  // --- Lieu Methods ---
  openCreateLieuModal(): void {
    this.editingLieuId = null;
    this.lieuForm.reset({ nom: '', batiment: '', description: '' });
    this.lieuModalOpen = true;
  }

  openEditLieuModal(l: Lieu): void {
    this.editingLieuId = l.id;
    this.lieuForm.patchValue({ nom: l.nom, batiment: l.batiment, description: l.description || '' });
    this.lieuModalOpen = true;
  }

  submitLieu(): void {
    if (this.lieuForm.invalid) {
      this.lieuForm.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    const dto: LieuRequestDTO = {
      nom: this.lieuForm.value.nom!.trim(),
      batiment: this.lieuForm.value.batiment!.trim(),
      description: this.lieuForm.value.description?.trim() || undefined
    };

    if (this.editingLieuId) {
      this.lieuService.update(this.editingLieuId, dto).subscribe({
        next: (updated) => {
          this.submitting.set(false);
          this.toast.success('Modifié', `Lieu "${updated.nom}" actualisé.`);
          this.lieuModalOpen = false;
          this.lieux.update(list => list.map(l => l.id === updated.id ? updated : l));
        },
        error: (err) => {
          this.submitting.set(false);
          this.toast.error('Erreur', err.message);
        }
      });
    } else {
      this.lieuService.create(dto).subscribe({
        next: (created) => {
          this.submitting.set(false);
          this.toast.success('Créé', `Lieu "${created.nom}" ajouté.`);
          this.lieuModalOpen = false;
          this.lieux.update(list => [...list, created]);
        },
        error: (err) => {
          this.submitting.set(false);
          this.toast.error('Erreur', err.message);
        }
      });
    }
  }

  deleteLieu(id: number): void {
    if (!confirm('Supprimer ce lieu ?')) return;
    this.lieuService.delete(id).subscribe({
      next: () => {
        this.toast.success('Supprimé', 'Lieu supprimé.');
        this.lieux.update(list => list.filter(l => l.id !== id));
      },
      error: (err) => this.toast.error('Erreur', err.message)
    });
  }

  // --- Badge Methods ---
  openCreateBadgeModal(): void {
    this.editingBadgeId = null;
    this.badgeForm.reset({
      nom: '',
      description: '',
      seuilPoints: 50,
      niveau: 'DEBUTANT'
    });
    this.badgeModalOpen = true;
  }

  openEditBadgeModal(b: Badge): void {
    this.editingBadgeId = b.id;
    this.badgeForm.patchValue({
      nom: b.nom,
      description: b.description || '',
      seuilPoints: b.seuilPoints,
      niveau: b.niveau
    });
    this.badgeModalOpen = true;
  }

  submitBadge(): void {
    if (this.badgeForm.invalid) {
      this.badgeForm.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    const fv = this.badgeForm.value;
    const dto: BadgeRequestDTO = {
      nom: fv.nom!.trim(),
      description: fv.description?.trim() || undefined,
      seuilPoints: Number(fv.seuilPoints),
      niveau: fv.niveau as NiveauBadge
    };

    if (this.editingBadgeId) {
      this.badgeService.updateBadge(this.editingBadgeId, dto).subscribe({
        next: (updated) => {
          this.submitting.set(false);
          this.toast.success('Badge modifié', `"${updated.nom}" actualisé.`);
          this.badgeModalOpen = false;
          this.badges.update(list => list.map(b => b.id === updated.id ? updated : b));
        },
        error: (err) => {
          this.submitting.set(false);
          this.toast.error('Erreur', err.message);
        }
      });
    } else {
      this.badgeService.createBadge(dto).subscribe({
        next: (created) => {
          this.submitting.set(false);
          this.toast.success('Badge créé', `"${created.nom}" ajouté au catalogue.`);
          this.badgeModalOpen = false;
          this.badges.update(list => [...list, created]);
        },
        error: (err) => {
          this.submitting.set(false);
          this.toast.error('Erreur', err.message);
        }
      });
    }
  }

  deleteBadge(id: number): void {
    if (!confirm('Supprimer ce badge ?')) return;
    this.badgeService.deleteBadge(id).subscribe({
      next: () => {
        this.toast.success('Supprimé', 'Badge supprimé.');
        this.badges.update(list => list.filter(b => b.id !== id));
      },
      error: (err) => this.toast.error('Suppression impossible', err.message)
    });
  }

  // --- Manual Attribution ---
  submitManualAward(): void {
    if (!this.selectedAwardStudentId || !this.selectedAwardBadgeId) {
      this.toast.warning('Champs requis', 'Veuillez sélectionner un étudiant et un badge.');
      return;
    }

    this.submitting.set(true);
    const dto: AttributionBadgeRequestDTO = {
      etudiantId: this.selectedAwardStudentId,
      badgeId: this.selectedAwardBadgeId
    };

    this.attributionService.attribuerManuellement(dto).subscribe({
      next: (attr) => {
        this.submitting.set(false);
        this.toast.success('Badge attribué !', `Le badge "${attr.badge.nom}" a été attribué.`);
        this.openManualAwardModal = false;
        this.selectedAwardStudentId = null;
        this.selectedAwardBadgeId = null;
        this.attributions.update(list => [attr, ...list]);
      },
      error: (err) => {
        this.submitting.set(false);
        this.toast.error('Erreur', err.message);
      }
    });
  }

  deleteAttribution(id: number): void {
    if (!confirm('Révoquer cette attribution de badge ?')) return;
    this.attributionService.delete(id).subscribe({
      next: () => {
        this.toast.success('Révocation réussie', 'Le badge a été retiré.');
        this.attributions.update(list => list.filter(a => a.id !== id));
      },
      error: (err) => this.toast.error('Erreur', err.message)
    });
  }
}
