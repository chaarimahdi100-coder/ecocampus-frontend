import { Categorie } from './referential.model';
import { Lieu } from './referential.model';

export type StatutAction = 'A_VENIR' | 'EN_COURS' | 'TERMINEE' | 'ANNULEE';

export interface ActionEcologique {
  id: number;
  titre: string;
  description?: string;
  points: number;
  dateDebut: string;
  dateFin: string;
  statut: StatutAction;
  capaciteMax: number;
  categorie?: Categorie;
  lieu?: Lieu;
}

export interface ActionEcologiqueRequestDTO {
  titre: string;
  description?: string;
  points: number;
  dateDebut: string;
  dateFin: string;
  statut?: StatutAction;
  capaciteMax: number;
  categorieId?: number;
  lieuId?: number;
}

export interface ActionPopulaireDTO {
  actionId: number;
  titre: string;
  points: number;
  nombreParticipations: number;
}
