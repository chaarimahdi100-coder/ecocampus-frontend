import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Participation, ParticipationRequestDTO } from '../../shared/models/participation.model';

@Injectable({
  providedIn: 'root'
})
export class ParticipationService {
  private http = inject(HttpClient);
  private readonly baseUrl = '/api/participations';

  demander(dto: ParticipationRequestDTO): Observable<Participation> {
    return this.http.post<Participation>(this.baseUrl, dto);
  }

  getAll(): Observable<Participation[]> {
    return this.http.get<Participation[]>(this.baseUrl);
  }

  getById(id: number): Observable<Participation> {
    return this.http.get<Participation>(`${this.baseUrl}/${id}`);
  }

  valider(id: number): Observable<Participation> {
    return this.http.put<Participation>(`${this.baseUrl}/${id}/valider`, {});
  }

  refuser(id: number, commentaire?: string): Observable<Participation> {
    let params = new HttpParams();
    if (commentaire) {
      params = params.set('commentaire', commentaire);
    }
    return this.http.put<Participation>(`${this.baseUrl}/${id}/refuser`, {}, { params });
  }

  getHistoriqueEtudiant(etudiantId: number): Observable<Participation[]> {
    return this.http.get<Participation[]>(`${this.baseUrl}/etudiant/${etudiantId}`);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
