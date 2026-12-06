import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Signalement, SignalementRequestDTO, StatutSignalementRequestDTO } from '../../shared/models/signalement.model';

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private http = inject(HttpClient);
  private readonly baseUrl = '/api/signalements';

  create(dto: SignalementRequestDTO): Observable<Signalement> {
    return this.http.post<Signalement>(this.baseUrl, dto);
  }

  getAll(): Observable<Signalement[]> {
    return this.http.get<Signalement[]>(this.baseUrl);
  }

  getEnAttente(): Observable<Signalement[]> {
    return this.http.get<Signalement[]>(`${this.baseUrl}/en-attente`);
  }

  getById(id: number): Observable<Signalement> {
    return this.http.get<Signalement>(`${this.baseUrl}/${id}`);
  }

  updateStatut(id: number, dto: StatutSignalementRequestDTO): Observable<Signalement> {
    return this.http.put<Signalement>(`${this.baseUrl}/${id}/statut`, dto);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
