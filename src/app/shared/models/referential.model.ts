export interface Categorie {
  id: number;
  nom: string;
  description?: string;
}

export interface CategorieRequestDTO {
  nom: string;
  description?: string;
}

export interface Lieu {
  id: number;
  nom: string;
  batiment: string;
  description?: string;
}

export interface LieuRequestDTO {
  nom: string;
  batiment: string;
  description?: string;
}
