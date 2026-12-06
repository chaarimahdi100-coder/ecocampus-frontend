import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { CategorieService } from './categorie.service';
import { LieuService } from './lieu.service';
import { AttributionBadgeService } from './attribution-badge.service';

describe('Entity Referential & Attribution Services', () => {
  let httpMock: HttpTestingController;
  let categorieService: CategorieService;
  let lieuService: LieuService;
  let attributionService: AttributionBadgeService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    httpMock = TestBed.inject(HttpTestingController);
    categorieService = TestBed.inject(CategorieService);
    lieuService = TestBed.inject(LieuService);
    attributionService = TestBed.inject(AttributionBadgeService);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('CategorieService should call /api/categories', () => {
    categorieService.getAll().subscribe(res => expect(res.length).toBe(1));
    const req = httpMock.expectOne('/api/categories');
    expect(req.request.method).toBe('GET');
    req.flush([{ id: 1, nom: 'Recyclage' }]);
  });

  it('LieuService should call /api/lieux', () => {
    lieuService.getById(3).subscribe(res => expect(res.nom).toBe('Bloc A'));
    const req = httpMock.expectOne('/api/lieux/3');
    expect(req.request.method).toBe('GET');
    req.flush({ id: 3, nom: 'Bloc A', batiment: 'Principal' });
  });

  it('AttributionBadgeService should call /api/attributions', () => {
    attributionService.getByEtudiant(5).subscribe(res => expect(res).toEqual([]));
    const req = httpMock.expectOne('/api/attributions/etudiant/5');
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });
});
