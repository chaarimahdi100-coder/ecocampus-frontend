export interface Etudiant {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  motDePasse?: string;
  dateInscription: string;
  actif: boolean;
}

export interface EtudiantRequestDTO {
  nom: string;
  prenom: string;
  email: string;
  motDePasse?: string;
  dateInscription?: string;
  actif?: boolean;
}

export interface ClassementEtudiantDTO {
  rang: number;
  etudiantId: number;
  nom: string;
  prenom: string;
  email: string;
  totalPoints: number;
}
