# EcoCampus — Guide d'Intégration API & Protocole de Communication

> **Projet :** EcoCampus (Intégration Frontend Angular 19+ ↔ Backend Spring Boot 4.x / Java 21)  
> **Auteur :** Senior Full-Stack Software Architect & Integration Engineer  
> **Date :** 2026-11-29  
> **Statut :** INTÉGRATION VALIDÉE  

---

## 1. Topologie Réseau & Stratégie d'Intégration

### 1.1 Environnement et Ports d'Écoute
- **Backend Spring Boot REST API :** `http://localhost:8085`
- **Frontend Angular Application :** `http://localhost:4200`
- **SGBD MySQL :** `localhost:3306/ecocampus`

### 1.2 Résolution CORS via Proxy de Développement
Le backend Java d'origine ne disposant pas d'annotations `@CrossOrigin` ni de `WebMvcConfigurer`, l'application Angular utilise la passerelle de proxy standard (`proxy.conf.json`) :
```json
{
  "/api": {
    "target": "http://localhost:8085",
    "secure": false,
    "changeOrigin": true,
    "logLevel": "debug"
  }
}
```
Cette configuration élimine tout blocage de politique Same-Origin (CORS) en redirigeant de manière transparente les requêtes relatives `/api/*` vers le port `8085`.

---

## 2. Intégration Détaillée des 5 Requêtes JPQL

| N° | Requête JPQL Backend | Endpoint REST | Méthode Service Angular | Usage dans l'Interface |
| :---: | :--- | :--- | :--- | :--- |
| **JPQL 1** | `findActionsDisponibles()` | `GET /api/actions/disponibles` | `ActionService.getDisponibles()` | Vitrine de la page d'accueil, onglet "Disponibles" du catalogue d'actions, tableau de bord étudiant. |
| **JPQL 2** | `findClassementEtudiants()` | `GET /api/etudiants/classement` | `StudentService.getClassement()` | Page Podium & Classement général, rang affiché sur le tableau de bord personnel. |
| **JPQL 3** | `findActionsPopulaires()` | `GET /api/actions/populaires` | `ActionService.getPopulaires()` | Console d'administration : cartes des défis ayant mobilisé le plus de volontaires. |
| **JPQL 4** | `findSignalementsEnAttente()` | `GET /api/signalements/en-attente` | `ReportService.getEnAttente()` | File de traitement FIFO des incidents dans la console d'administration. |
| **JPQL 5** | `findHistoriqueEtudiant(...)` | `GET /api/participations/etudiant/{id}` | `ParticipationService.getHistoriqueEtudiant(id)` | Page "Mes Participations" et modal d'inspection d'un étudiant par l'admin. |

---

## 3. Matrice des Services Angular et Endpoints Backend

### 3.1 `StudentService` (`/api/etudiants`)
- `getAll()` : `GET /api/etudiants` -> `Observable<Etudiant[]>`
- `getById(id)` : `GET /api/etudiants/{id}` -> `Observable<Etudiant>`
- `create(dto)` : `POST /api/etudiants` -> `Observable<Etudiant>`
- `update(id, dto)` : `PUT /api/etudiants/{id}` -> `Observable<Etudiant>`
- `delete(id)` : `DELETE /api/etudiants/{id}` -> `Observable<void>`
- `getClassement()` : `GET /api/etudiants/classement` -> `Observable<ClassementEtudiantDTO[]>`
- `getBadges(id)` : `GET /api/etudiants/{id}/badges` -> `Observable<AttributionBadge[]>`
- `getParticipations(id)` : `GET /api/etudiants/{id}/participations` -> `Observable<Participation[]>`

### 3.2 `ActionService` (`/api/actions`)
- `getAll()` : `GET /api/actions` -> `Observable<ActionEcologique[]>`
- `getDisponibles()` : `GET /api/actions/disponibles` -> `Observable<ActionEcologique[]>`
- `getPopulaires()` : `GET /api/actions/populaires` -> `Observable<ActionPopulaireDTO[]>`
- `getById(id)` : `GET /api/actions/{id}` -> `Observable<ActionEcologique>`
- `create(dto)` : `POST /api/actions` -> `Observable<ActionEcologique>`
- `update(id, dto)` : `PUT /api/actions/{id}` -> `Observable<ActionEcologique>`
- `annuler(id)` : `PUT /api/actions/{id}/annuler` -> `Observable<ActionEcologique>`
- `delete(id)` : `DELETE /api/actions/{id}` -> `Observable<void>`

### 3.3 `ParticipationService` (`/api/participations`)
- `demander(dto)` : `POST /api/participations` -> `Observable<Participation>`
- `getAll()` : `GET /api/participations` -> `Observable<Participation[]>`
- `getById(id)` : `GET /api/participations/{id}` -> `Observable<Participation>`
- `valider(id)` : `PUT /api/participations/{id}/valider` -> `Observable<Participation>` *(Crédite les points et déclenche l'attribution automatique des badges)*
- `refuser(id, commentaire)` : `PUT /api/participations/{id}/refuser?commentaire=...` -> `Observable<Participation>`
- `getHistoriqueEtudiant(etudiantId)` : `GET /api/participations/etudiant/{id}` -> `Observable<Participation[]>`
- `delete(id)` : `DELETE /api/participations/{id}` -> `Observable<void>`

### 3.4 `BadgeService` (`/api/badges` & `/api/attributions`)
- `getAllBadges()` : `GET /api/badges` -> `Observable<Badge[]>`
- `createBadge(dto)` : `POST /api/badges` -> `Observable<Badge>`
- `updateBadge(id, dto)` : `PUT /api/badges/{id}` -> `Observable<Badge>`
- `deleteBadge(id)` : `DELETE /api/badges/{id}` -> `Observable<void>`
- `verifierEtAttribuerBadges(etudiantId)` : `POST /api/badges/verifier/{id}` -> `Observable<AttributionBadge[]>`
- `attribuerBadgeManuellement(dto)` : `POST /api/attributions` -> `Observable<AttributionBadge>`
- `getAllAttributions()` : `GET /api/attributions` -> `Observable<AttributionBadge[]>`
- `deleteAttribution(id)` : `DELETE /api/attributions/{id}` -> `Observable<void>`

### 3.5 `ReportService` (`/api/signalements`)
- `create(dto)` : `POST /api/signalements` -> `Observable<Signalement>`
- `getAll()` : `GET /api/signalements` -> `Observable<Signalement[]>`
- `getEnAttente()` : `GET /api/signalements/en-attente` -> `Observable<Signalement[]>`
- `updateStatut(id, dto)` : `PUT /api/signalements/{id}/statut` -> `Observable<Signalement>`
- `delete(id)` : `DELETE /api/signalements/{id}` -> `Observable<void>`

### 3.6 `ReferentialService` (`/api/categories` & `/api/lieux`)
- CRUD complet des Catégories (`/api/categories`)
- CRUD complet des Lieux (`/api/lieux`)

---

## 4. Gestion Centralisée des Erreurs HTTP

L'intercepteur HTTP Angular (`api.interceptor.ts`) intercepte toutes les réponses d'erreur émises par le `GlobalExceptionHandler` Spring Boot :
- **HTTP 400 Bad Request :** Règles métier violées (ex: capacité maximale atteinte, date de fin antérieure au début, double validation de points). Affiché en toast rouge explicite.
- **HTTP 409 Conflict :** Conflit d'intégrité (ex: étudiant déjà inscrit à cette action, email déjà utilisé).
- **HTTP 404 Not Found :** Ressource inexistante (ex: étudiant ou action introuvable).
- **HTTP 500 / Status 0 :** Message d'alerte spécifique informant l'utilisateur de vérifier le démarrage du backend sur le port 8085.

---

## 5. Scénario de Démonstration Complet (End-to-End)

1. **Visite Publique :** Ouvrir `http://localhost:4200`. La page d'accueil affiche les actions ouvertes issues de `GET /api/actions/disponibles`.
2. **Connexion Étudiant :** Cliquer sur "Connexion", choisir par exemple "Amine Ben Ali" (ou saisir `amine.benali@ecocampus.tn`).
3. **Tableau de Bord Étudiant :** Découvrir son score cumulé, ses badges débloqués, sa jauge de progression vers le badge suivant et ses participations.
4. **Inscription à une Action :** Cliquer sur "Actions Écologiques", sélectionner un défi ouvert et confirmer l'inscription avec un commentaire.
5. **Basculer en Mode Administrateur :** Depuis le header, cliquer sur "Basculer Admin".
6. **Validation de l'Inscription :** Dans "Valider Participations", repérer la demande en attente et cliquer sur "Valider ✓". Les points de l'action sont immédiatement crédités et le moteur de badges est déclenché.
7. **Retour Espace Étudiant :** Rebasculer en mode étudiant : le score est augmenté et le badge correspondant (ex: Graine Écolo ou Éco-Citoyen Actif) est débloqué.
8. **Signalement d'Incident :** Déclarer une fuite d'eau en bibliothèque. Côté admin, ouvrir "Traiter Signalements", prendre en charge l'incident (`EN_COURS`) puis le marquer comme `RESOLU`.
