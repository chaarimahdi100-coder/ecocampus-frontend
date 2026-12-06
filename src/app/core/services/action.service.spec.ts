import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ActionService } from './action.service';
import { ActionEcologique } from '../../shared/models/action.model';

describe('ActionService', () => {
  let service: ActionService;
  let httpMock: HttpTestingController;

  const mockActions: ActionEcologique[] = [
    {
      id: 1,
      titre: 'Nettoyage du Jardin',
      description: 'Collecte des déchets',
      points: 25,
      dateDebut: '2026-11-01',
      dateFin: '2026-11-30',
      statut: 'EN_COURS',
      capaciteMax: 30
    }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(ActionService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch all actions', () => {
    service.getAll().subscribe(actions => {
      expect(actions.length).toBe(1);
      expect(actions[0].titre).toBe('Nettoyage du Jardin');
    });

    const req = httpMock.expectOne('/api/actions');
    expect(req.request.method).toBe('GET');
    req.flush(mockActions);
  });

  it('should fetch available actions (JPQL #1)', () => {
    service.getDisponibles().subscribe(actions => {
      expect(actions.length).toBe(1);
      expect(actions[0].statut).toBe('EN_COURS');
    });

    const req = httpMock.expectOne('/api/actions/disponibles');
    expect(req.request.method).toBe('GET');
    req.flush(mockActions);
  });

  it('should cancel an action', () => {
    service.annuler(1).subscribe(action => {
      expect(action.statut).toBe('ANNULEE');
    });

    const req = httpMock.expectOne('/api/actions/1/annuler');
    expect(req.request.method).toBe('PUT');
    req.flush({ ...mockActions[0], statut: 'ANNULEE' });
  });
});
