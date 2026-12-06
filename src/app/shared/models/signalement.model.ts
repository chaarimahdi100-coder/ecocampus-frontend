import { Etudiant } from './etudiant.model';
import { Lieu } from './referential.model';

export type StatutSignalement = 'EN_ATTENTE' | 'EN_COURS' | 'RESOLU' | 'REJETE';

export type TypeProbleme =
  | 'FUITE_EAU'
  | 'GASPILLAGE_ENERGIE'
  | 'DECHETS'
  | 'EQUIPEMENT_ENDOMMAGE'
  | 'AUTRE';

export interface Signalement {
  id: number;
  titre: string;
  description: string;
  dateSignalement: string;
  typeProbleme: TypeProbleme;
  statut: StatutSignalement;
  etudiant: Etudiant;
  lieu: Lieu;
}

export interface SignalementRequestDTO {
  titre: string;
  description: string;
  typeProbleme: TypeProbleme;
  etudiantId: number;
  lieuId: number;
}

export interface StatutSignalementRequestDTO {
  statut: StatutSignalement;
}
