import { Etudiant } from './etudiant.model';

export type NiveauBadge = 'DEBUTANT' | 'INTERMEDIAIRE' | 'AVANCE' | 'EXPERT';

export interface Badge {
  id: number;
  nom: string;
  description?: string;
  seuilPoints: number;
  niveau: NiveauBadge;
}

export interface BadgeRequestDTO {
  nom: string;
  description?: string;
  seuilPoints: number;
  niveau: NiveauBadge;
}

export interface AttributionBadge {
  id: number;
  dateObtention: string;
  pointsAuMomentObtention: number;
  etudiant: Etudiant;
  badge: Badge;
}

export interface AttributionBadgeRequestDTO {
  etudiantId: number;
  badgeId: number;
}
