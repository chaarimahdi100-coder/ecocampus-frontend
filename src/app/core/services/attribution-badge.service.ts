import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AttributionBadge, AttributionBadgeRequestDTO } from '../../shared/models/badge.model';

@Injectable({
  providedIn: 'root'
})
export class AttributionBadgeService {
  private http = inject(HttpClient);
  private readonly baseUrl = '/api/attributions';

  getAll(): Observable<AttributionBadge[]> {
    return this.http.get<AttributionBadge[]>(this.baseUrl);
  }

  getById(id: number): Observable<AttributionBadge> {
    return this.http.get<AttributionBadge>(`${this.baseUrl}/${id}`);
  }

  getByEtudiant(etudiantId: number): Observable<AttributionBadge[]> {
    return this.http.get<AttributionBadge[]>(`${this.baseUrl}/etudiant/${etudiantId}`);
  }

  attribuerManuellement(dto: AttributionBadgeRequestDTO): Observable<AttributionBadge> {
    return this.http.post<AttributionBadge>(this.baseUrl, dto);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
