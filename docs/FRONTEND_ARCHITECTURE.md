# EcoCampus — Spécification de l'Architecture Frontend Angular

> **Projet :** EcoCampus Frontend  
> **Technologies :** Angular 19+ (Standalone Components, Signals, Reactive Forms, SCSS)  
> **Date de rédaction :** 2026-11-29  
> **Statut :** SPÉCIFICATION VALIDÉE  

---

## 1. Principes Directeurs & Objectifs d'Ingénierie

1. **Adhérence Stricte au Backend :** Les modèles TypeScript reflètent exactement les DTOs et entités Spring Data JPA sans altération ni invention.
2. **Architecture Réactive Moderne (Angular Signals) :** Utilisation des Signals (`signal`, `computed`, `effect`) pour un état prédictible, fluide et sans surcharge de change detection.
3. **Composants Standalone (Standalone Components) :** Zéro `NgModule` superflu, arborescence légère, arborescence modulaire et lazy-loading natif des routes.
4. **Design System Éco-Responsable & Professionnel :** Palette inspirée de la nature (vert émeraude, menthe, ardoise sobre, blanc pur), composants accessibles (WCAG 2.1 AA), responsive (mobile, tablette, desktop).
5. **Gestion Résiliente des Erreurs :** Intercepteur HTTP centralisé capturant les statuts 400, 401, 403, 404, 409 et 500 avec notifications toasts non-intrusives.

---

## 2. Arborescence du Projet Frontend

```
src/
├── app/
│   ├── core/                           # Services singletons, gardes, intercepteurs
│   │   ├── auth/
│   │   │   ├── auth.service.ts         # Gestion de la session active (Étudiant / Admin)
│   │   │   ├── auth.guard.ts           # Protection des routes authentifiées
│   │   │   └── admin.guard.ts          # Protection de la zone d'administration
│   │   ├── interceptors/
│   │   │   ├── api.interceptor.ts      # Préfixe d'URL et gestion centralisée des erreurs
│   │   ├── services/
│   │   │   ├── student.service.ts      # Appels REST /api/etudiants
│   │   │   ├── action.service.ts       # Appels REST /api/actions
│   │   │   ├── participation.service.ts# Appels REST /api/participations
│   │   │   ├── badge.service.ts        # Appels REST /api/badges & /api/attributions
│   │   │   ├── report.service.ts       # Appels REST /api/signalements
│   │   │   ├── referential.service.ts  # Appels REST /api/categories & /api/lieux
│   │   │   └── toast.service.ts        # Système de notifications visuelles
│   ├── shared/                         # Composants réutilisables, modèles, pipes
│   │   ├── models/
│   │   │   ├── etudiant.model.ts
│   │   │   ├── action.model.ts
│   │   │   ├── participation.model.ts
│   │   │   ├── badge.model.ts
│   │   │   ├── signalement.model.ts
│   │   │   ├── referential.model.ts
│   │   │   └── api-response.model.ts
│   │   ├── components/
│   │   │   ├── toast-container/        # Affichage des toasts d'alerte/succès
│   │   │   ├── modal/                  # Boîte de dialogue accessible & générique
│   │   │   ├── stat-card/              # Carte d'indicateur clé de performance
│   │   │   ├── status-pill/            # Badge de statut stylisé selon énumération
│   │   │   ├── empty-state/            # Vue d'état vide avec illustration/icône
│   │   │   └── loading-spinner/        # Indicateur de chargement
│   │   ├── pipes/
│   │   │   └── time-ago.pipe.ts        # Formatage lisible des dates
│   ├── layout/                         # Gabarits de mise en page
│   │   ├── main-layout/
│   │   │   ├── header/                 # Barre de navigation haute avec profil & rôle
│   │   │   └── sidebar/                # Menu latéral rétractable étudiant/admin
│   │   └── public-layout/              # Header simplifié pour l'accueil et l'auth
│   ├── features/                       # Fonctionnalités métier par domaine
│   │   ├── home/                       # Page d'accueil publique & vitrine d'impact
│   │   ├── auth/                       # Connexion, inscription, sélection de rôle
│   │   ├── student/
│   │   │   ├── dashboard/              # Tableau de bord étudiant (score, badges, actions recommandées)
│   │   │   ├── profile/                # Profil étudiant et récapitulatif
│   │   ├── activities/
│   │   │   ├── activity-list/          # Catalogue des actions avec filtres (disponibles, catégorie, recherche)
│   │   │   └── activity-detail/        # Vue détaillée d'une action et bouton d'inscription
│   │   ├── participations/
│   │   │   └── my-participations/      # Historique des participations et statuts (JPQL #5)
│   │   ├── gamification/
│   │   │   ├── leaderboard/            # Classement général des étudiants (JPQL #2)
│   │   │   └── badges-showcase/        # Galerie de badges débloqués & à débloquer
│   │   ├── reports/
│   │   │   ├── report-form/            # Déclaration d'un incident avec lieu et type
│   │   │   └── report-list/            # Mes signalements et suivi d'intervention
│   │   └── admin/
│   │       ├── admin-dashboard/        # KPIs d'impact, signalements urgents, participations en attente
│   │       ├── actions-management/     # CRUD actions, annulation, actions populaires (JPQL #3)
│   │       ├── participations-management/# File de validation/refus des participations
│   │       ├── reports-management/     # Traitement des signalements en attente (JPQL #4)
│   │       ├── students-management/    # Gestion des comptes étudiants
│   │       └── referentials-management/# Gestion des catégories, lieux et badges
│   ├── app.routes.ts                   # Table de routage principale
│   ├── app.config.ts                   # Configuration globale (ProvideHttpClient, ProvideRouter)
│   └── app.component.ts                # Composant racine
├── assets/
│   ├── icons/                          # Icônes SVG optimisées
│   └── images/                         # Illustrations écologiques
└── environments/
    ├── environment.ts                  # Configuration de développement
    └── environment.prod.ts             # Configuration de production
```

---

## 3. Stratégie de Routage

| Chemin Route | Composant | Garde d'Accès | Description |
| :--- | :--- | :--- | :--- |
| `/` | `HomeComponent` | Public | Page d'accueil publique |
| `/login` | `LoginComponent` | Public | Connexion étudiant ou accès administration |
| `/register` | `RegisterComponent` | Public | Inscription d'un nouvel étudiant |
| `/app/dashboard` | `StudentDashboardComponent` | `AuthGuard` | Tableau de bord étudiant personnel |
| `/app/activities` | `ActivityListComponent` | `AuthGuard` | Catalogue des actions écologiques |
| `/app/activities/:id` | `ActivityDetailComponent` | `AuthGuard` | Détail d'une action & inscription |
| `/app/my-participations` | `MyParticipationsComponent` | `AuthGuard` | Historique de mes participations |
| `/app/leaderboard` | `LeaderboardComponent` | `AuthGuard` | Classement dynamique et badges |
| `/app/reports` | `ReportListComponent` | `AuthGuard` | Signalements d'incidents environnementaux |
| `/app/profile` | `StudentProfileComponent` | `AuthGuard` | Profil de l'étudiant connecté |
| `/admin/dashboard` | `AdminDashboardComponent` | `AdminGuard` | Tableau de bord administratif |
| `/admin/actions` | `AdminActionsComponent` | `AdminGuard` | Gestion des actions écologiques |
| `/admin/participations`| `AdminParticipationsComponent`| `AdminGuard`| Validation/Refus des participations |
| `/admin/reports` | `AdminReportsComponent` | `AdminGuard` | Traitement des signalements (FIFO) |
| `/admin/students` | `AdminStudentsComponent` | `AdminGuard` | Gestion des étudiants du campus |
| `/admin/referentials` | `AdminReferentialsComponent` | `AdminGuard` | Catégories, Lieux et Badges |
| `**` | `NotFoundComponent` | Public | Page d'erreur 404 |

---

## 4. Gestion de l'Authentification et des Rôles

Puisque le backend Java ne possède pas de JWT ni de table de rôles (voir `BACKEND_AUDIT.md`), l'architecture frontend intègre un modèle de session explicite :
- **`AuthService` :**
  - Maintient un Signal réactif `currentUser: WritableSignal<Etudiant | null>` et `currentRole: WritableSignal<'STUDENT' | 'ADMIN'>`.
  - Persistance dans `localStorage` pour maintenir la session après rechargement.
  - Connexion : Sélection ou saisie d'un compte étudiant existant ou création d'un nouveau profil via `POST /api/etudiants`.
  - Bascule de mode : Permet à l'utilisateur de commuter instantanément entre la vue **Étudiant Actif** et la vue **Responsable Éco-Campus (Admin)**.
  - Déconnexion : Nettoie l'état local et redirige vers `/login`.

---

## 5. Stratégie d'Intégration API & CORS

- **Développement :** Fichier `proxy.conf.json` qui transfère toutes les requêtes `/api/*` vers `http://localhost:8085`.
- **Environnement :** `environment.ts` configure `apiUrl: '/api'` (utilisant le proxy) ou l'URL absolue directe `http://localhost:8085/api`.
- **Traitement d'erreur uniforme :** L'intercepteur HTTP convertit les erreurs d'intégrité (409) et de règles métier (400) renvoyées par Spring Boot en messages explicites pour l'utilisateur.
