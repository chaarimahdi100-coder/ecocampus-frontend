import { Injectable, signal, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Etudiant, EtudiantRequestDTO } from '../../shared/models/etudiant.model';
import { ToastService } from '../services/toast.service';

export type UserRole = 'STUDENT' | 'ADMIN';

const STORAGE_KEY_USER = 'ecocampus_current_user';
const STORAGE_KEY_ROLE = 'ecocampus_current_role';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private toast = inject(ToastService);

  private currentUserSignal = signal<Etudiant | null>(null);
  private currentRoleSignal = signal<UserRole>('STUDENT');

  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly currentRole = this.currentRoleSignal.asReadonly();

  readonly isAuthenticated = computed(() => this.currentUserSignal() !== null || this.currentRoleSignal() === 'ADMIN');
  readonly isStudent = computed(() => this.currentRoleSignal() === 'STUDENT' && this.currentUserSignal() !== null);
  readonly isAdmin = computed(() => this.currentRoleSignal() === 'ADMIN');

  constructor() {
    this.restoreSession();
  }

  private restoreSession(): void {
    try {
      const storedUser = localStorage.getItem(STORAGE_KEY_USER);
      const storedRole = localStorage.getItem(STORAGE_KEY_ROLE) as UserRole | null;

      if (storedRole) {
        this.currentRoleSignal.set(storedRole);
      }
      if (storedUser) {
        this.currentUserSignal.set(JSON.parse(storedUser));
      }
    } catch (e) {
      console.warn('Erreur lors de la restauration de la session locale', e);
      this.clearStorage();
    }
  }

  loginAsStudent(etudiant: Etudiant): void {
    this.currentUserSignal.set(etudiant);
    this.currentRoleSignal.set('STUDENT');
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(etudiant));
    localStorage.setItem(STORAGE_KEY_ROLE, 'STUDENT');
    this.toast.success('Connexion réussie', `Bienvenue ${etudiant.prenom} ${etudiant.nom} !`);
    this.router.navigate(['/app/dashboard']);
  }

  loginAsAdmin(): void {
    this.currentRoleSignal.set('ADMIN');
    localStorage.setItem(STORAGE_KEY_ROLE, 'ADMIN');
    this.toast.success('Espace Administration', 'Mode Gestionnaire EcoCampus activé.');
    this.router.navigate(['/admin/dashboard']);
  }

  switchToRole(role: UserRole): void {
    this.currentRoleSignal.set(role);
    localStorage.setItem(STORAGE_KEY_ROLE, role);
    if (role === 'ADMIN') {
      this.toast.info('Changement de vue', 'Vous êtes maintenant dans l’Espace Administration.');
      this.router.navigate(['/admin/dashboard']);
    } else {
      this.toast.info('Changement de vue', 'Vous êtes maintenant dans l’Espace Étudiant.');
      this.router.navigate(['/app/dashboard']);
    }
  }

  register(dto: EtudiantRequestDTO): Observable<Etudiant> {
    return this.http.post<Etudiant>('/api/etudiants', dto).pipe(
      tap(created => {
        this.loginAsStudent(created);
      })
    );
  }

  updateActiveUser(updated: Etudiant): void {
    this.currentUserSignal.set(updated);
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(updated));
  }

  logout(): void {
    this.clearStorage();
    this.currentUserSignal.set(null);
    this.currentRoleSignal.set('STUDENT');
    this.toast.info('Déconnexion', 'Vous avez été déconnecté avec succès.');
    this.router.navigate(['/login']);
  }

  private clearStorage(): void {
    localStorage.removeItem(STORAGE_KEY_USER);
    localStorage.removeItem(STORAGE_KEY_ROLE);
  }
}
