import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Badge, BadgeRequestDTO, AttributionBadge, AttributionBadgeRequestDTO } from '../../shared/models/badge.model';
import { AttributionBadgeService } from './attribution-badge.service';

@Injectable({
  providedIn: 'root'
})
export class BadgeService {
  private http = inject(HttpClient);
  private attributionService = inject(AttributionBadgeService);
  private readonly baseUrlBadges = '/api/badges';

  getAllBadges(): Observable<Badge[]> {
    return this.http.get<Badge[]>(this.baseUrlBadges);
  }

  getBadgeById(id: number): Observable<Badge> {
    return this.http.get<Badge>(`${this.baseUrlBadges}/${id}`);
  }

  createBadge(dto: BadgeRequestDTO): Observable<Badge> {
    return this.http.post<Badge>(this.baseUrlBadges, dto);
  }

  updateBadge(id: number, dto: BadgeRequestDTO): Observable<Badge> {
    return this.http.put<Badge>(`${this.baseUrlBadges}/${id}`, dto);
  }

  deleteBadge(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrlBadges}/${id}`);
  }

  verifierEtAttribuerBadges(etudiantId: number): Observable<AttributionBadge[]> {
    return this.http.post<AttributionBadge[]>(`${this.baseUrlBadges}/verifier/${etudiantId}`, {});
  }

  attribuerBadgeManuellement(dto: AttributionBadgeRequestDTO): Observable<AttributionBadge> {
    return this.attributionService.attribuerManuellement(dto);
  }

  getAllAttributions(): Observable<AttributionBadge[]> {
    return this.attributionService.getAll();
  }

  getAttributionsByEtudiant(etudiantId: number): Observable<AttributionBadge[]> {
    return this.attributionService.getByEtudiant(etudiantId);
  }

  deleteAttribution(id: number): Observable<void> {
    return this.attributionService.delete(id);
  }
}
