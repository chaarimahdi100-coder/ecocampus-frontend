import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Lieu, LieuRequestDTO } from '../../shared/models/referential.model';

@Injectable({
  providedIn: 'root'
})
export class LieuService {
  private http = inject(HttpClient);
  private readonly baseUrl = '/api/lieux';

  getAll(): Observable<Lieu[]> {
    return this.http.get<Lieu[]>(this.baseUrl);
  }

  getById(id: number): Observable<Lieu> {
    return this.http.get<Lieu>(`${this.baseUrl}/${id}`);
  }

  create(dto: LieuRequestDTO): Observable<Lieu> {
    return this.http.post<Lieu>(this.baseUrl, dto);
  }

  update(id: number, dto: LieuRequestDTO): Observable<Lieu> {
    return this.http.put<Lieu>(`${this.baseUrl}/${id}`, dto);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
