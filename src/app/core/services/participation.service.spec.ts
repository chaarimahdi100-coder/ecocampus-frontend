import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ParticipationService } from './participation.service';
import { Participation } from '../../shared/models/participation.model';

describe('ParticipationService', () => {
  let service: ParticipationService;
  let httpMock: HttpTestingController;

  const mockParticipation: Participation = {
    id: 1,
    dateParticipation: '2026-11-29',
    statut: 'EN_ATTENTE',
    pointsObtenus: 0,
    etudiant: {
      id: 1,
      nom: 'Ben Ali',
      prenom: 'Amine',
      email: 'amine.benali@ecocampus.tn',
      dateInscription: '2026-11-29',
      actif: true
    },
    actionEcologique: {
      id: 1,
      titre: 'Nettoyage du Jardin',
      points: 25,
      dateDebut: '2026-11-01',
      dateFin: '2026-11-30',
      statut: 'EN_COURS',
      capaciteMax: 30
    }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(ParticipationService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should validate a participation and grant points', () => {
    service.valider(1).subscribe(p => {
      expect(p.statut).toBe('VALIDEE');
      expect(p.pointsObtenus).toBe(25);
    });

    const req = httpMock.expectOne('/api/participations/1/valider');
    expect(req.request.method).toBe('PUT');
    req.flush({ ...mockParticipation, statut: 'VALIDEE', pointsObtenus: 25 });
  });

  it('should refuse a participation with comment', () => {
    service.refuser(1, 'Non présent').subscribe(p => {
      expect(p.statut).toBe('REFUSEE');
    });

    const req = httpMock.expectOne(r => r.url === '/api/participations/1/refuser' && r.params.get('commentaire') === 'Non présent');
    expect(req.request.method).toBe('PUT');
    req.flush({ ...mockParticipation, statut: 'REFUSEE', pointsObtenus: 0 });
  });
});
