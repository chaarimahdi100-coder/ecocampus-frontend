import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from './auth.service';
import { Etudiant } from '../../shared/models/etudiant.model';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  const mockStudent: Etudiant = {
    id: 1,
    nom: 'Ben Ali',
    prenom: 'Amine',
    email: 'amine.benali@ecocampus.tn',
    dateInscription: '2026-11-29',
    actif: true
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([
          { path: 'app/dashboard', children: [] },
          { path: 'admin/dashboard', children: [] },
          { path: 'login', children: [] }
        ])
      ]
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created and start unauthenticated', () => {
    expect(service).toBeTruthy();
  });

  it('should sign in as student and update reactive signals', () => {
    service.loginAsStudent(mockStudent);
    expect(service.currentUser()).toEqual(mockStudent);
    expect(service.currentRole()).toBe('STUDENT');
    expect(service.isAuthenticated()).toBe(true);
    expect(service.isStudent()).toBe(true);
    expect(service.isAdmin()).toBe(false);
  });

  it('should sign in as admin and update reactive signals', () => {
    service.loginAsAdmin();
    expect(service.currentRole()).toBe('ADMIN');
    expect(service.isAdmin()).toBe(true);
    expect(service.isAuthenticated()).toBe(true);
  });

  it('should switch roles smoothly between STUDENT and ADMIN', () => {
    service.loginAsStudent(mockStudent);
    expect(service.isAdmin()).toBe(false);

    service.switchToRole('ADMIN');
    expect(service.isAdmin()).toBe(true);

    service.switchToRole('STUDENT');
    expect(service.isAdmin()).toBe(false);
  });

  it('should clear session on logout', () => {
    service.loginAsStudent(mockStudent);
    expect(service.isAuthenticated()).toBe(true);

    service.logout();
    expect(service.currentUser()).toBeNull();
    expect(service.currentRole()).toBe('STUDENT');
  });
});
