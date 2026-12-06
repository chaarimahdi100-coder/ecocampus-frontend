# 🌱 EcoCampus — Frontend Angular (DS2) & Intégration API Spring Boot (DS1)

Application web frontend développée sous **Angular**, **TypeScript**, **HTML / SCSS** et **HttpClient**, constituant le volet **DS2** du projet académique **EcoCampus** connecté directement à l'API REST **Java Spring Boot / Spring Data JPA / MySQL (DS1)**.

- **Évaluation :** DS2 — Développement Web : Frontend Angular
- **Validateur / Collaborateur GitHub attendu :** `awadi.hatem@gmail.com`

---

## 📑 Sommaire

1. [Contexte Métier (Domaine EcoCampus)](#1-contexte-métier-domaine-ecocampus)
2. [Configuration de Connexion au Backend (DS1)](#2-configuration-de-connexion-au-backend-ds1)
3. [Les Routes Angular (Liste, Ajout, Modification, Détails)](#3-les-routes-angular-liste-ajout-modification-détails)
4. [Architecture & Concepts Angular DS2](#4-architecture--concepts-angular-ds2)
5. [Prérequis & Démarrage](#5-prérequis--démarrage)
6. [Exécution des Tests & Build](#6-exécution-des-tests--build)
7. [Documentation Technique Complémentaire](#7-documentation-technique-complémentaire)

---

## 1. Contexte Métier (Domaine EcoCampus)

**EcoCampus** répond aux enjeux environnementaux des campus universitaires (alignement sur les Objectifs de Développement Durable **ODD 12** et **ODD 13**) :

- **Actions Écologiques (`ActionEcologique`) :** Challenges organisés sur le campus (collecte de déchets, extinction des veilles, plantation), rattachés à une **Catégorie (`Categorie`)** et un **Lieu (`Lieu`)**, dotés d'une période (`dateDebut` → `dateFin`), d'une capacité maximale et d'un score en points.
- **Participations Étudiantes (`Participation`) :** Les **Étudiants (`Etudiant`)** s'inscrivent aux challenges (`EN_ATTENTE`, 0 point). Les administrateurs valident (`VALIDEE`, crédit des points + déclenchement automatique des badges) ou refusent (`REFUSEE`) les participations.
- **Gamification (`Badge`, `AttributionBadge`) :** Obtention de badges (`DEBUTANT` → `EXPERT`) selon les seuils de points cumulés, classement général dynamique via JPQL (`GET /api/etudiants/classement`), et attributions manuelles possibles.
- **Signalements d'Incidents (`Signalement`) :** Déclaration géolocalisée d'anomalies (`FUITE_EAU`, `GASPILLAGE_ENERGIE`, `DECHETS`, `EQUIPEMENT_ENDOMMAGE`, `AUTRE`) et suivi FIFO par l'administration (`EN_ATTENTE` → `EN_COURS` → `RESOLU` / `REJETE`).

---

## 2. Configuration de Connexion au Backend (DS1)

Le backend Spring Boot écoute sur **`http://localhost:8085`** (contexte `/`, endpoints sous `/api/...`) avec MySQL sur le port `3306`.

### 2.1 Mode Développement (Proxy Angular CLI)
Le backend DS1 n'exposant pas d'en-têtes CORS personnalisés (`@CrossOrigin`), le serveur de développement Angular utilise [proxy.conf.json](proxy.conf.json) référencé dans [angular.json](angular.json) :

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

Ainsi, toute requête émise par Angular vers `/api/...` est transmise de manière transparente à `http://localhost:8085/api/...`.

### 2.2 Environnements & Intercepteur HTTP
- **Développement ([src/environments/environment.ts](src/environments/environment.ts)) :** `apiUrl: '/api'`
- **Production ([src/environments/environment.prod.ts](src/environments/environment.prod.ts)) :** `apiUrl: 'http://localhost:8085/api'`
- **Intercepteur ([src/app/core/interceptors/api.interceptor.ts](src/app/core/interceptors/api.interceptor.ts)) :** Ajoute les en-têtes `Content-Type: application/json` et `Accept: application/json`, préfixe automatiquement `/api` selon l'environnement et normalise les erreurs HTTP (`0`, `400`, `404`, `409`, `500+`).

---

## 3. Les Routes Angular (Liste, Ajout, Modification, Détails)

Définies dans [src/app/app.routes.ts](src/app/app.routes.ts) avec chargement paresseux (*Lazy Loading*) et protection par gardes (`authGuard`, `adminGuard`) :

### Routes Publiques
| Route | Composant | Rôle |
| :--- | :--- | :--- |
| `/` | `HomeComponent` | Vitrine EcoCampus et actions ouvertes (`GET /api/actions/disponibles`) |
| `/login` | `LoginComponent` | Connexion étudiant ou bascule espace administration |
| `/register` | `RegisterComponent` | Inscription d'un nouvel étudiant (`POST /api/etudiants`) |

### Routes Espace Étudiant (`/app`, protégées par `authGuard`)
| Route | Vue / Type | Composant | Description |
| :--- | :--- | :--- | :--- |
| `/app/dashboard` | Tableau de bord | `StudentDashboardComponent` | KPIs, jauge prochain badge, actions recommandées |
| `/app/activities` | **Liste** | `ActivityListComponent` | Catalogue filtrable des actions (disponibles / toutes) |
| `/app/activities/:id` | **Détails** | `ActivityDetailComponent` | Fiche complète d'une action + gestion 404 |
| `/app/my-participations` | **Liste** | `MyParticipationsComponent` | Historique et annulation de ses participations |
| `/app/leaderboard` | Classement | `LeaderboardComponent` | Classement JPQL et galerie des badges |
| `/app/reports` | **Liste** | `ReportListComponent` | Liste des signalements sur le campus |
| `/app/reports/new` | **Ajout** | `ReportFormComponent` | Formulaire complet de déclaration d'incident |
| `/app/reports/:id` | **Détails** | `ReportDetailComponent` | Consultation détaillée d'un signalement + gestion 404 |
| `/app/profile` | **Modification** | `StudentProfileComponent` | Mise à jour des informations personnelles |

### Routes Espace Administration (`/admin`, protégées par `authGuard` & `adminGuard`)
| Route | Vue / Type | Composant | Description |
| :--- | :--- | :--- | :--- |
| `/admin/dashboard` | Tableau de bord | `AdminDashboardComponent` | Files d'attente participations et signalements FIFO |
| `/admin/participations` | **Liste / Arbitrage** | `AdminParticipationsComponent` | Validation (`VALIDEE`) / Refus (`REFUSEE`) / Suppression |
| `/admin/actions` | **Liste** | `AdminActionsComponent` | Gestion des actions et palmarès populaire |
| `/admin/actions/new` | **Ajout** | `ActionFormComponent` | Formulaire réactif de création d'action |
| `/admin/actions/:id/edit` | **Modification** | `ActionFormComponent` | Formulaire pré-rempli d'édition d'action |
| `/admin/actions/:id` | **Détails** | `ActivityDetailComponent` | Vue détaillée côté administrateur + gestion 404 |
| `/admin/reports` | **Liste** | `AdminReportsComponent` | File FIFO et évolution des statuts (`EN_COURS`, `RESOLU`, `REJETE`) |
| `/admin/reports/:id` | **Détails** | `ReportDetailComponent` | Fiche détaillée et actions de traitement |
| `/admin/students` | **Liste** | `AdminStudentsComponent` | Annuaire complet des étudiants |
| `/admin/students/new` | **Ajout** | `StudentFormComponent` | Création d'un compte étudiant |
| `/admin/students/:id/edit` | **Modification** | `StudentFormComponent` | Édition d'un compte étudiant |
| `/admin/students/:id` | **Détails** | `StudentDetailComponent` | Profil, badges et participations de l'étudiant |
| `/admin/referentials` | **CRUD Référentiels** | `AdminReferentialsComponent` | Catégories, Lieux, Badges et Attributions manuelles |

### Route Erreur
| Route | Composant | Description |
| :--- | :--- | :--- |
| `**` | `NotFoundComponent` | Page 404 pour toute URL inexistante |

---

## 4. Architecture & Concepts Angular DS2

### 4.1 Structure des dossiers (`src/app/`)
- **`core/services/`** — Un service Angular dédié par entité manipulée côté DS1 :
  - `StudentService` (`/api/etudiants`)
  - `ActionService` (`/api/actions`)
  - `ParticipationService` (`/api/participations`)
  - `ReportService` (`/api/signalements`)
  - `BadgeService` (`/api/badges`)
  - `AttributionBadgeService` (`/api/attributions`)
  - `CategorieService` (`/api/categories`)
  - `LieuService` (`/api/lieux`)
  - *(plus `ReferentialService` en façade rétrocompatible et `ToastService`)*
- **`shared/models/`** — Interfaces TypeScript strictes alignées 1:1 avec les entités, enums et DTOs Java du DS1.
- **`shared/pipes/`** — Pipes personnalisés :
  - `StatutLabelPipe` (`statutLabel`) : traduit les enums Java (`EN_ATTENTE`, `FUITE_EAU`, `DEBUTANT`, etc.).
  - `TruncatePipe` (`truncate`) : tronque proprement les descriptions longues.
  - Pipes Angular standards utilisés dans les vues : `date:'dd/MM/yyyy'`, `uppercase`, `lowercase`.
- **`shared/components/`** — Composants réutilisables avec `@Input`, `@Output`, `EventEmitter` :
  - `ActionCardComponent` (`@Input() action`, `@Input() isRegistered`, `@Output() viewDetails`, `@Output() participate`, hook `ngOnChanges`)
  - `StatusPillComponent` (`@Input() status`, hook `ngOnChanges` + pipe `statutLabel`)
  - `ModalComponent` (`@Input() ...`, `@Output() close`, `@Output() confirm`)
  - `EmptyStateComponent`, `StatCardComponent`, `LoadingSpinnerComponent`, `ToastContainerComponent`.
- **`features/`** & **`layout/`** — Vues métier et gabarit responsive (`HeaderComponent`, `SidebarComponent`).
- **Hooks du cycle de vie :**
  - `ngOnInit` : chargement initial des données API et lecture des paramètres de route.
  - `ngOnChanges` : recalcul des états d'éligibilité et styles dans `ActionCardComponent` et `StatusPillComponent` lorsque les `@Input` changent.
  - `ngOnDestroy` : désabonnement propre des flux `ActivatedRoute.paramMap` et requêtes HTTP via `Subject` + `takeUntil` dans `ActivityListComponent`, `ActivityDetailComponent`, `ActionFormComponent`, `StudentFormComponent`, `StudentDetailComponent`, `ReportFormComponent`, `ReportDetailComponent`.
- **Directives & Bindings :** Interpolation `{{ }}`, Property Binding `[disabled]`/`[routerLink]`, Event Binding `(click)`/`(ngSubmit)`, Two-way Binding `[(ngModel)]`, Directives structurelles `*ngIf` / `*ngFor` et attributives `[ngClass]` / `[ngStyle]`.

---

## 5. Prérequis & Démarrage

### Prérequis
- **Node.js** 18+ / 20+ / 24+ et **npm** 10+
- **Angular CLI** 22+
- **Java JDK** 21+ (ou 27) & **MySQL 8.0+**

### 1) Démarrer le Backend DS1
```powershell
$env:DB_PASSWORD="votre_mot_de_passe_mysql"
cd "c:\Users\user\Nouveau dossier\java\ds1 mini"
.\mvnw.cmd spring-boot:run
```
Le serveur démarre sur `http://localhost:8085`.

### 2) Démarrer le Frontend Angular DS2
```powershell
cd "c:\Users\user\Nouveau dossier\angular-projects\ecocampus-frontend"
npm install
npm start
```
Puis ouvrir **`http://localhost:4200`** dans le navigateur.

---

## 6. Exécution des Tests & Build

```bash
# Tests unitaires (Vitest)
npx ng test --watch=false

# Build de production
npm run build
```

---

## 7. Documentation Technique Complémentaire

- [Audit du Backend DS1](docs/BACKEND_AUDIT.md)
- [Architecture Frontend](docs/FRONTEND_ARCHITECTURE.md)
- [Guide d'Intégration API](docs/API_INTEGRATION.md)
- [Rapport de Tests & Revue Sécurité](docs/TEST_REPORT.md)
