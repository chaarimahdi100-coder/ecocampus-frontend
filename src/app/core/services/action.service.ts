import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ActionEcologique, ActionEcologiqueRequestDTO, ActionPopulaireDTO } from '../../shared/models/action.model';

@Injectable({
  providedIn: 'root'
})
export class ActionService {
  private http = inject(HttpClient);
  private readonly baseUrl = '/api/actions';

  getAll(): Observable<ActionEcologique[]> {
    return this.http.get<ActionEcologique[]>(this.baseUrl);
  }

  getDisponibles(): Observable<ActionEcologique[]> {
    return this.http.get<ActionEcologique[]>(`${this.baseUrl}/disponibles`);
  }

  getPopulaires(): Observable<ActionPopulaireDTO[]> {
    return this.http.get<ActionPopulaireDTO[]>(`${this.baseUrl}/populaires`);
  }

  getById(id: number): Observable<ActionEcologique> {
    return this.http.get<ActionEcologique>(`${this.baseUrl}/${id}`);
  }

  create(dto: ActionEcologiqueRequestDTO): Observable<ActionEcologique> {
    return this.http.post<ActionEcologique>(this.baseUrl, dto);
  }

  update(id: number, dto: ActionEcologiqueRequestDTO): Observable<ActionEcologique> {
    return this.http.put<ActionEcologique>(`${this.baseUrl}/${id}`, dto);
  }

  annuler(id: number): Observable<ActionEcologique> {
    return this.http.put<ActionEcologique>(`${this.baseUrl}/${id}/annuler`, {});
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
