import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Categorie, CategorieRequestDTO } from '../../shared/models/referential.model';

@Injectable({
  providedIn: 'root'
})
export class CategorieService {
  private http = inject(HttpClient);
  private readonly baseUrl = '/api/categories';

  getAll(): Observable<Categorie[]> {
    return this.http.get<Categorie[]>(this.baseUrl);
  }

  getById(id: number): Observable<Categorie> {
    return this.http.get<Categorie>(`${this.baseUrl}/${id}`);
  }

  create(dto: CategorieRequestDTO): Observable<Categorie> {
    return this.http.post<Categorie>(this.baseUrl, dto);
  }

  update(id: number, dto: CategorieRequestDTO): Observable<Categorie> {
    return this.http.put<Categorie>(`${this.baseUrl}/${id}`, dto);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
