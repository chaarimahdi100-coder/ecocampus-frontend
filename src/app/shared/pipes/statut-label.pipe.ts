import { Pipe, PipeTransform } from '@angular/core';

const STATUT_LABELS: Record<string, string> = {
  // StatutAction
  EN_COURS: 'En cours',
  A_VENIR: 'À venir',
  TERMINEE: 'Terminée',
  ANNULEE: 'Annulée',
  // StatutParticipation
  EN_ATTENTE: 'En attente',
  VALIDEE: 'Validée',
  REFUSEE: 'Refusée',
  // StatutSignalement
  RESOLU: 'Résolu',
  REJETE: 'Rejeté',
  // NiveauBadge
  DEBUTANT: 'Débutant',
  INTERMEDIAIRE: 'Intermédiaire',
  AVANCE: 'Avancé',
  EXPERT: 'Expert',
  // TypeProbleme
  FUITE_EAU: 'Fuite d’eau',
  GASPILLAGE_ENERGIE: 'Gaspillage d’énergie',
  DECHETS: 'Déchets & Dépôts',
  EQUIPEMENT_ENDOMMAGE: 'Équipement dégradé',
  AUTRE: 'Autre incident'
};

/**
 * Transforme les énumérations brutes du backend DS1 (ex: EN_ATTENTE, FUITE_EAU)
 * en libellés français lisibles dans l'interface.
 */
@Pipe({
  name: 'statutLabel',
  standalone: true
})
export class StatutLabelPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) return 'Inconnu';
    return STATUT_LABELS[value] ?? value;
  }
}
