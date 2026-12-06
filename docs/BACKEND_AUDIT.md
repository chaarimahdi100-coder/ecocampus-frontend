# EcoCampus — Audit Technique Approfondi du Backend Java Spring Boot

> **Projet :** EcoCampus (DS1 — Développement Web : Spring Boot, Spring Data JPA & MySQL)  
> **Auteur du rapport :** Senior Full-Stack Software Architect & Integration Engineer  
> **Date de l'audit :** 2026-11-29  
> **Statut :** AUDIT COMPLET RÉALISÉ  

---

## 1. Vue d'Ensemble de l'Architecture Backend

Le backend EcoCampus est une application Spring Boot REST monolithique modulaire respectant les principes de la Clean Architecture en 3 couches (Contrôleurs, Services Métier, Repositories JPA).

### 1.1 Stack Technique
- **Langage & Framework :** Java 21, Spring Boot (starter parent 4.1.1 / Spring 7 / Spring Boot 3/4 standards)
- **Persistance :** Spring Data JPA, Hibernate ORM
- **Pilote SGBD :** MySQL Connector/J (`com.mysql:mysql-connector-j`)
- **Sécurité & Chiffrement :** `spring-security-crypto` (BCryptPasswordEncoder avec sel aléatoire)
- **Validation :** Jakarta Bean Validation (`spring-boot-starter-validation`)
- **Tests :** JUnit 5, Spring Boot Starter Test, Mockito
- **Port d'Écoute :** `8085` (`server.port=${SERVER_PORT:8085}`)
- **Base URL locale :** `http://localhost:8085`

---

## 2. Modèle de Données & Relations JPA

Le système repose sur **8 entités JPA fondamentales** reliées par des contraintes d'intégrité strictes :

```mermaid
erDiagram
    CATEGORIE ||--o{ ACTION_ECOLOGIQUE : "1:N categorie_id"
    LIEU ||--o{ ACTION_ECOLOGIQUE : "1:N lieu_id"
    ETUDIANT ||--o{ PARTICIPATION : "1:N etudiant_id"
    ACTION_ECOLOGIQUE ||--o{ PARTICIPATION : "1:N action_ecologique_id"
    ETUDIANT ||--o{ ATTRIBUTION_BADGE : "1:N etudiant_id"
    BADGE ||--o{ ATTRIBUTION_BADGE : "1:N badge_id"
    ETUDIANT ||--o{ SIGNALEMENT : "1:N etudiant_id"
    LIEU ||--o{ SIGNALEMENT : "1:N lieu_id"
```

### 2.1 Description Détaillée des 8 Entités

| Entité | Table SQL | Propriétés Clés | Relations JPA |
| :--- | :--- | :--- | :--- |
| **`Etudiant`** | `etudiants` | `id`, `nom`, `prenom`, `email` *(unique)*, `motDePasse` *(`WRITE_ONLY`, BCrypt)*, `dateInscription`, `actif` | `@OneToMany` Participations, AttributionsBadge, Signalements (`@JsonIgnore`) |
| **`Categorie`** | `categories` | `id`, `nom` *(mandatory)*, `description` | `@OneToMany` ActionsEcologiques (`@JsonIgnore`) |
| **`Lieu`** | `lieux` | `id`, `nom`, `batiment`, `description` | `@OneToMany` ActionsEcologiques, Signalements (`@JsonIgnore`) |
| **`ActionEcologique`** | `actions_ecologiques` | `id`, `titre`, `description`, `points`, `dateDebut`, `dateFin`, `statut`, `capaciteMax` | `@ManyToOne` Categorie (EAGER), `@ManyToOne` Lieu (EAGER) |
| **`Participation`** | `participations` | `id`, `dateParticipation`, `statut`, `pointsObtenus`, `commentaire` | `@ManyToOne` Etudiant (EAGER), `@ManyToOne` ActionEcologique (EAGER) |
| **`Badge`** | `badges` | `id`, `nom` *(unique)*, `description`, `seuilPoints`, `niveau` | `@OneToMany` AttributionsBadge (`@JsonIgnore`) |
| **`AttributionBadge`** | `attributions_badges` | `id`, `dateObtention`, `pointsAuMomentObtention` | `@ManyToOne` Etudiant (EAGER), `@ManyToOne` Badge (EAGER) |
| **`Signalement`** | `signalements` | `id`, `titre`, `description`, `dateSignalement`, `typeProbleme`, `statut` | `@ManyToOne` Etudiant (EAGER), `@ManyToOne` Lieu (EAGER) |

### 2.2 Énumérations Métier (Enums)
- **`StatutAction`** : `A_VENIR`, `EN_COURS`, `TERMINEE`, `ANNULEE`
- **`StatutParticipation`** : `EN_ATTENTE`, `VALIDEE`, `REFUSEE`
- **`StatutSignalement`** : `EN_ATTENTE`, `EN_COURS`, `RESOLU`, `REJETE`
- **`TypeProbleme`** : `FUITE_EAU`, `GASPILLAGE_ENERGIE`, `DECHETS`, `EQUIPEMENT_ENDOMMAGE`, `AUTRE`
- **`NiveauBadge`** : `DEBUTANT`, `INTERMEDIAIRE`, `AVANCE`, `EXPERT`

---

## 3. Inventaire Exhaustif des Endpoints de l'API REST

### 3.1 Gestion des Étudiants (`/api/etudiants`)
- `POST /api/etudiants` : Crée un étudiant. Hashage BCrypt automatique du mot de passe. **Status 201 Created**.
- `GET /api/etudiants` : Liste tous les étudiants enregistrés. **Status 200 OK**.
- `GET /api/etudiants/{id}` : Récupère un étudiant par son identifiant unique. **Status 200 OK**.
- `PUT /api/etudiants/{id}` : Modifie les informations d'un étudiant. **Status 200 OK**.
- `DELETE /api/etudiants/{id}` : Supprime un étudiant et cascate ses dépendances. **Status 204 No Content**.
- `GET /api/etudiants/classement` : **[JPQL #2]** Récupère le classement des étudiants avec cumul des points validés. **Status 200 OK**.
- `GET /api/etudiants/{id}/badges` : Récupère l'historique des badges obtenus par un étudiant. **Status 200 OK**.
- `GET /api/etudiants/{id}/participations` : **[JPQL #5]** Récupère l'historique complet des participations d'un étudiant trié par date décroissante. **Status 200 OK**.

### 3.2 Gestion des Actions Écologiques (`/api/actions`)
- `POST /api/actions` : Crée une nouvelle action. **Status 201 Created**.
- `GET /api/actions` : Liste toutes les actions écologiques. **Status 200 OK**.
- `GET /api/actions/disponibles` : **[JPQL #1]** Actions au statut `EN_COURS` dont `dateFin >= CURRENT_DATE`. **Status 200 OK**.
- `GET /api/actions/populaires` : **[JPQL #3]** Actions ordonnées par nombre total de participations enregistrées. **Status 200 OK**.
- `GET /api/actions/{id}` : Récupère une action spécifique. **Status 200 OK**.
- `PUT /api/actions/{id}` : Met à jour une action. **Status 200 OK**.
- `PUT /api/actions/{id}/annuler` : Passe le statut de l'action à `ANNULEE`. **Status 200 OK**.
- `DELETE /api/actions/{id}` : Supprime une action. **Status 204 No Content**.

### 3.3 Gestion des Participations (`/api/participations`)
- `POST /api/participations` : Inscription d'un étudiant à une action. Vérifie capacité et non-doublon. Initialisé à `EN_ATTENTE` avec 0 point. **Status 201 Created**.
- `GET /api/participations` : Liste toutes les participations. **Status 200 OK**.
- `GET /api/participations/{id}` : Récupère une participation. **Status 200 OK**.
- `PUT /api/participations/{id}/valider` : Valide la participation, attribue les points de l'action et déclenche l'attribution automatique des badges mérités. **Status 200 OK**.
- `PUT /api/participations/{id}/refuser?commentaire=...` : Refuse la participation, points à 0. **Status 200 OK**.
- `GET /api/participations/etudiant/{etudiantId}` : **[JPQL #5]** Historique des participations d'un étudiant. **Status 200 OK**.
- `DELETE /api/participations/{id}` : Supprime une participation. **Status 204 No Content**.

### 3.4 Gestion des Badges et Attributions (`/api/badges`, `/api/attributions`)
- `POST /api/badges` : Crée un badge avec son seuil de points et son niveau. **Status 201 Created**.
- `GET /api/badges` : Liste tous les badges disponibles. **Status 200 OK**.
- `GET /api/badges/{id}` : Détail d'un badge. **Status 200 OK**.
- `PUT /api/badges/{id}` : Modifie un badge. **Status 200 OK**.
- `DELETE /api/badges/{id}` : Supprime un badge (interdit si déjà attribué). **Status 204 No Content**.
- `POST /api/badges/verifier/{etudiantId}` : Force la vérification des seuils de points et attribue les badges éligibles. **Status 200 OK**.
- `POST /api/attributions` : Attribution manuelle d'un badge à un étudiant. **Status 201 Created**.
- `GET /api/attributions` : Liste toutes les attributions. **Status 200 OK**.
- `GET /api/attributions/{id}` : Détail d'une attribution. **Status 200 OK**.
- `GET /api/attributions/etudiant/{etudiantId}` : Liste les attributions d'un étudiant. **Status 200 OK**.
- `DELETE /api/attributions/{id}` : Supprime une attribution. **Status 204 No Content**.

### 3.5 Gestion des Signalements d'Incidents (`/api/signalements`)
- `POST /api/signalements` : Déclare un incident écologique (statut initial `EN_ATTENTE`). **Status 201 Created**.
- `GET /api/signalements` : Liste tous les signalements. **Status 200 OK**.
- `GET /api/signalements/en-attente` : **[JPQL #4]** Liste les signalements en attente triés par date croissante (FIFO). **Status 200 OK**.
- `GET /api/signalements/{id}` : Récupère un signalement. **Status 200 OK**.
- `PUT /api/signalements/{id}/statut` : Met à jour le statut (`EN_COURS`, `RESOLU`, `REJETE`). **Status 200 OK**.
- `DELETE /api/signalements/{id}` : Supprime un signalement. **Status 204 No Content**.

### 3.6 Gestion des Référentiels : Catégories et Lieux (`/api/categories`, `/api/lieux`)
- `POST /api/categories`, `GET /api/categories`, `GET /api/categories/{id}`, `PUT /api/categories/{id}`, `DELETE /api/categories/{id}`
- `POST /api/lieux`, `GET /api/lieux`, `GET /api/lieux/{id}`, `PUT /api/lieux/{id}`, `DELETE /api/lieux/{id}`

---

## 4. Structures DTOs et Exemples de Payload

### 4.1 Requête `POST /api/etudiants` (EtudiantRequestDTO)
```json
{
  "nom": "Ben Ali",
  "prenom": "Amine",
  "email": "amine.benali@ecocampus.tn",
  "motDePasse": "etudiant123",
  "dateInscription": "2026-11-29",
  "actif": true
}
```

### 4.2 Réponse `GET /api/etudiants/classement` (List<ClassementEtudiantDTO>)
```json
[
  {
    "rang": 1,
    "etudiantId": 1,
    "nom": "Ben Ali",
    "prenom": "Amine",
    "email": "amine.benali@ecocampus.tn",
    "totalPoints": 50
  }
]
```

### 4.3 Requête `POST /api/actions` (ActionEcologiqueRequestDTO)
```json
{
  "titre": "Nettoyage du Jardin Central",
  "description": "Ramassage et tri des déchets autour du jardin",
  "points": 25,
  "dateDebut": "2026-11-01",
  "dateFin": "2026-11-30",
  "statut": "EN_COURS",
  "capaciteMax": 30,
  "categorieId": 1,
  "lieuId": 3
}
```

### 4.4 Réponse standard d'erreur (`GlobalExceptionHandler`)
```json
{
  "timestamp": "2026-11-29T13:45:00.123",
  "status": 409,
  "error": "Conflict",
  "message": "L'étudiant est déjà inscrit à cette action écologique."
}
```

---

## 5. Audit de Sécurité, Rôles & Authentification

### 5.1 Mécanisme d'Authentification Backend
> [!IMPORTANT]
> **CONSTAT DE L'AUDIT : NON IMPLÉMENTÉ DANS LE BACKEND (NOT VERIFIED)**
> - Le backend ne dispose pas d'un starter de sécurité Web (`spring-boot-starter-security`), ni de filtre JWT, ni de mécanisme de sessions HTTP avec cookie de session sécurisé.
> - Seul `spring-security-crypto` est présent dans le `pom.xml`, utilisé chirurgicalement pour le hachage BCrypt des mots de passe lors de `POST /api/etudiants` et `PUT /api/etudiants/{id}`.
> - **Absence de point de terminaison de connexion (`/api/auth/login`) :** Il n'existe aucun contrôleur ou route fournissant un token JWT ou validant un couple email/mot de passe dans l'API actuelle.
> - Le champ `motDePasse` est annoté `@JsonProperty(access = Access.WRITE_ONLY)` dans `Etudiant`, empêchant toute fuite du mot de passe haché dans les réponses JSON.

### 5.2 Rôles et Autorisations
> [!IMPORTANT]
> **CONSTAT DE L'AUDIT : ABSENCE DE RÔLES DANS LA BASE DE DONNÉES (NOT VERIFIED)**
> - L'entité `Etudiant` et la table SQL `etudiants` ne contiennent **aucun attribut de rôle** (ex: pas de colonne `role`, `roles` ou `is_admin`).
> - Tous les endpoints REST sont publiquement accessibles par défaut sur `http://localhost:8085`.
> - **Stratégie d'intégration frontend :**
>   L'application Angular gérera un contexte de session applicatif propre et explicite :
>   - **Mode Étudiant :** Sélection / Authentification d'un profil étudiant connecté (lié aux données réelles de l'API : ses participations, ses badges, ses signalements, inscription aux actions, affichage de son score).
>   - **Mode Administrateur EcoCampus :** Rôle de gestionnaire du campus permettant la validation/refus des participations, la création/modification d'actions, la gestion des catégories, des lieux, des badges, et le traitement des signalements.

### 5.3 Configuration CORS
> [!NOTE]
> Aucun `@CrossOrigin` n'est configuré sur les contrôleurs Spring Boot, et aucune classe `WebMvcConfigurer` n'est présente dans le backend.
> Pour assurer une intégration sans friction et sans modifier prématurément le code Java backend, **le serveur de développement Angular utilisera un proxy de développement (`proxy.conf.json`)** redirigeant `/api` vers `http://localhost:8085`. Une configuration d'environnement permettra également le ciblage direct.

---

## 6. Règles Métier Backend Vérifiées

1. **Unicité des Inscriptions :** Un étudiant ne peut s'inscrire qu'une seule fois à une même action (`DuplicateResourceException` -> HTTP 409).
2. **Capacité Maximale :** Inscription bloquée si le nombre d'inscriptions actives atteint `capaciteMax` (`BusinessRuleException` -> HTTP 400).
3. **Statut d'Action :** Inscription impossible si l'action est `ANNULEE` ou `TERMINEE`.
4. **Validation de Participation :**
   - Une participation ne peut être validée qu'une seule fois.
   - La validation attribue les points (`pointsObtenus = action.points`).
   - La validation déclenche automatiquement le calcul et l'attribution des badges éligibles (`badgeService.verifierEtAttribuerBadges`).
5. **Cohérence des Dates :** `dateFin >= dateDebut`.
6. **Suppression de Badge :** Interdite si le badge a déjà été attribué au moins une fois (`BusinessRuleException` -> HTTP 400).
7. **Signalements :** Initialement créés au statut `EN_ATTENTE`, transition possible vers `EN_COURS`, `RESOLU`, `REJETE`.

---

## 7. Matrice de Synthèse d'Intégration

| Ressource API | Méthodes Supportées | Prêt pour Intégration Frontend |
| :--- | :--- | :---: |
| Étudiants | GET, POST, PUT, DELETE, GET classement, GET badges, GET participations | **OUI** |
| Actions Écologiques | GET, POST, PUT, DELETE, GET disponibles, GET populaires, PUT annuler | **OUI** |
| Participations | GET, POST, DELETE, PUT valider, PUT refuser, GET historique étudiant | **OUI** |
| Badges & Attributions | GET, POST, PUT, DELETE, POST vérifier, POST attributions manuelles | **OUI** |
| Signalements | GET, POST, DELETE, GET en-attente, PUT statut | **OUI** |
| Catégories & Lieux | GET, POST, PUT, DELETE complet | **OUI** |
| Login / JWT Backend | Aucune route | **GÉRÉ CÔTÉ FRONTEND (Mock Session / Local Auth)** |
