import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Etudiant, EtudiantRequestDTO, ClassementEtudiantDTO } from '../../shared/models/etudiant.model';
import { AttributionBadge } from '../../shared/models/badge.model';
import { Participation } from '../../shared/models/participation.model';

@Injectable({
  providedIn: 'root'
})
export class StudentService {
  private http = inject(HttpClient);
  private readonly baseUrl = '/api/etudiants';

  getAll(): Observable<Etudiant[]> {
    return this.http.get<Etudiant[]>(this.baseUrl);
  }

  getById(id: number): Observable<Etudiant> {
    return this.http.get<Etudiant>(`${this.baseUrl}/${id}`);
  }

  create(dto: EtudiantRequestDTO): Observable<Etudiant> {
    return this.http.post<Etudiant>(this.baseUrl, dto);
  }

  update(id: number, dto: EtudiantRequestDTO): Observable<Etudiant> {
    return this.http.put<Etudiant>(`${this.baseUrl}/${id}`, dto);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  getClassement(): Observable<ClassementEtudiantDTO[]> {
    return this.http.get<ClassementEtudiantDTO[]>(`${this.baseUrl}/classement`);
  }

  getBadges(id: number): Observable<AttributionBadge[]> {
    return this.http.get<AttributionBadge[]>(`${this.baseUrl}/${id}/badges`);
  }

  getParticipations(id: number): Observable<Participation[]> {
    return this.http.get<Participation[]>(`${this.baseUrl}/${id}/participations`);
  }
}
