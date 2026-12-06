import { Etudiant } from './etudiant.model';
import { ActionEcologique } from './action.model';

export type StatutParticipation = 'EN_ATTENTE' | 'VALIDEE' | 'REFUSEE';

export interface Participation {
  id: number;
  dateParticipation: string;
  statut: StatutParticipation;
  pointsObtenus: number;
  commentaire?: string;
  etudiant: Etudiant;
  actionEcologique: ActionEcologique;
}

export interface ParticipationRequestDTO {
  etudiantId: number;
  actionEcologiqueId: number;
  commentaire?: string;
}
