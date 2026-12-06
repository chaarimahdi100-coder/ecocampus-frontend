import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Categorie, CategorieRequestDTO, Lieu, LieuRequestDTO } from '../../shared/models/referential.model';
import { CategorieService } from './categorie.service';
import { LieuService } from './lieu.service';

@Injectable({
  providedIn: 'root'
})
export class ReferentialService {
  private categorieService = inject(CategorieService);
  private lieuService = inject(LieuService);

  // Catégories (déléguées à CategorieService)
  getCategories(): Observable<Categorie[]> {
    return this.categorieService.getAll();
  }

  getCategoryById(id: number): Observable<Categorie> {
    return this.categorieService.getById(id);
  }

  createCategory(dto: CategorieRequestDTO): Observable<Categorie> {
    return this.categorieService.create(dto);
  }

  updateCategory(id: number, dto: CategorieRequestDTO): Observable<Categorie> {
    return this.categorieService.update(id, dto);
  }

  deleteCategory(id: number): Observable<void> {
    return this.categorieService.delete(id);
  }

  // Lieux (délégués à LieuService)
  getLieux(): Observable<Lieu[]> {
    return this.lieuService.getAll();
  }

  getLieuById(id: number): Observable<Lieu> {
    return this.lieuService.getById(id);
  }

  createLieu(dto: LieuRequestDTO): Observable<Lieu> {
    return this.lieuService.create(dto);
  }

  updateLieu(id: number, dto: LieuRequestDTO): Observable<Lieu> {
    return this.lieuService.update(id, dto);
  }

  deleteLieu(id: number): Observable<void> {
    return this.lieuService.delete(id);
  }
}
