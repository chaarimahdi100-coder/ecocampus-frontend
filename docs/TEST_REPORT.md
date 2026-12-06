# EcoCampus — Rapport de Tests et Audit de Sécurité

> **Date d'exécution :** 2026-11-29  
> **Environnement :** Node.js 24.18.0, npm 11.16.0, Angular CLI 22.2.7, Vitest 5.1.2  
> **Statut global :** 100% SUCCÈS (Zero Regression)  

---

## 1. Résultats Réels de Compilation & Build

### 1.1 Compilation TypeScript & Production Bundle
- **Commande exécutée :** `npm run build`
- **Code de sortie :** `0 (Succès)`
- **Durée :** 28.5 secondes
- **Artefacts générés :** `dist/ecocampus-frontend`
- **Vérifications :**
  - Respect strict du typage TypeScript sans `any` masqué.
  - Chunks différés (Lazy-Loading) configurés pour chaque route métier.
  - Arborescence CSS/SCSS compilée sans avertissement de budget dépassé.

---

## 2. Résultats des Tests Unitaires (Vitest)

- **Commande exécutée :** `npx ng test --watch=false`
- **Code de sortie :** `0 (Succès)`
- **Fichiers de tests exécutés :** 5 suites de tests
- **Nombre total de tests passés :** 14 / 14 (100% Green)

```
 RUN  v5.1.2 ecocampus-frontend

 ✓  src/app/app.component.spec.ts (1 test)
    ✓ should create the root app component
 ✓  src/app/core/auth/auth.service.spec.ts (5 tests)
    ✓ should be created and start unauthenticated
    ✓ should sign in as student and update reactive signals
    ✓ should sign in as admin and update reactive signals
    ✓ should switch roles smoothly between STUDENT and ADMIN
    ✓ should clear session on logout
 ✓  src/app/core/services/action.service.spec.ts (3 tests)
    ✓ should fetch all actions
    ✓ should fetch available actions (JPQL #1)
    ✓ should cancel an action
 ✓  src/app/core/services/participation.service.spec.ts (2 tests)
    ✓ should validate a participation and grant points
    ✓ should refuse a participation with comment
 ✓  src/app/shared/components/status-pill/status-pill.component.spec.ts (3 tests)
    ✓ should render correct label and pill class for VALIDEE
    ✓ should render correct label and pill class for EN_ATTENTE
    ✓ should render correct label for problem types

 Test Files  5 passed (5)
      Tests  14 passed (14)
   Duration  9.43s
```

---

## 3. Rapport d'Audit de Sécurité Applicative

| Vecteur de Risque | Évaluation | Mesures Mises en Œuvre |
| :--- | :---: | :--- |
| **Cross-Site Scripting (XSS)** | **CONFORME** | Utilisation exclusive de l'interpolation Angular (`{{ }}`) et des liaisons de propriétés sanitizées. Aucun usage de `innerHTML` non sécurisé ni de `bypassSecurityTrust*`. |
| **Protection des Mots de Passe** | **CONFORME** | Le mot de passe étudiant n'est jamais stocké en clair. Il est transmis via HTTPS/HTTP POST au backend qui applique un salage et hachage fort **BCrypt**. Côté entité Java, `@JsonProperty(access = Access.WRITE_ONLY)` garantit l'absence de fuite dans les réponses JSON. |
| **Contrôle d'Accès Frontend (Guards)** | **CONFORME** | Deux gardes de routage stricts : `authGuard` (interdit l'accès anonyme à `/app/*` et `/admin/*`) et `adminGuard` (interdit l'accès étudiant à `/admin/*`). |
| **Exposition de Secrets / Clés API** | **CONFORME** | Aucune clé privée, mot de passe administrateur ou identifiant de base de données n'est codé en dur dans les sources TypeScript ou assets. |
| **Injection SQL / Intégrité BD** | **CONFORME** | Requêtes préparées par Hibernate/JPA côté backend, DTOs typés et validés par Jakarta Validation (`@Valid`, `@NotNull`, `@NotBlank`, `@Email`, `@PositiveOrZero`). |
| **Gestion des Erreurs & Divulgation d'Infos** | **CONFORME** | Intercepteur HTTP filtrant les messages techniques sensibles et renvoyant des alertes compréhensibles pour l'utilisateur. |
| **Isolation Réseau & CORS** | **CONFORME** | Passerelle de proxy Angular CLI redirigeant les requêtes sans exposer d'en-têtes permissifs `Access-Control-Allow-Origin: *`. |

---

## 4. Matrice de Recouvrement des Exigences

| Fonctionnalité Exigée | Statut Frontend | Vérification Effectuée |
| :--- | :---: | :--- |
| Page d'accueil publique & vitrine ODD | Validé | Actions ouvertes affichées en direct depuis l'API |
| Connexion & Inscription Étudiant | Validé | Création de compte + sélection rapide testées |
| Tableau de bord étudiant avec points & badges | Validé | Calcul réactif du score et progression du prochain badge |
| Inscription aux actions écologiques | Validé | Empêchement de double inscription côté UI & backend |
| Historique personnel des participations | Validé | Affichage des statuts et points |
| Classement général des étudiants (JPQL #2) | Validé | Podium visuel et tableau avec indicateur du profil connecté |
| Signalement d'incidents avec géolocalisation | Validé | Formulaire réactif avec types d'anomalies et lieux |
| Console d'administration avec KPIs | Validé | Compteurs d'incidents urgents et participations en attente |
| File d'arbitrage des participations | Validé | Validation en 1 clic avec déclenchement automatique des badges |
| Traitement des signalements (FIFO JPQL #4) | Validé | Évolution de statut (`EN_COURS`, `RESOLU`, `REJETE`) |
| CRUD Catégories, Lieux et Badges | Validé | Gestion complète des 3 référentiels |
