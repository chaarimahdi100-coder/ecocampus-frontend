import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';

export const routes: Routes = [
  // Public Routes
  {
    path: '',
    loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent)
  },

  // Student Protected Routes (Layout with Sidebar & Header)
  {
    path: 'app',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/student/dashboard/student-dashboard.component').then(m => m.StudentDashboardComponent)
      },
      {
        path: 'activities',
        loadComponent: () =>
          import('./features/activities/activity-list/activity-list.component').then(m => m.ActivityListComponent)
      },
      {
        path: 'activities/:id',
        loadComponent: () =>
          import('./features/activities/activity-detail/activity-detail.component').then(m => m.ActivityDetailComponent)
      },
      {
        path: 'my-participations',
        loadComponent: () =>
          import('./features/participations/my-participations/my-participations.component').then(m => m.MyParticipationsComponent)
      },
      {
        path: 'leaderboard',
        loadComponent: () =>
          import('./features/gamification/leaderboard/leaderboard.component').then(m => m.LeaderboardComponent)
      },
      {
        path: 'reports',
        loadComponent: () =>
          import('./features/reports/report-list/report-list.component').then(m => m.ReportListComponent)
      },
      {
        path: 'reports/new',
        loadComponent: () =>
          import('./features/reports/report-form/report-form.component').then(m => m.ReportFormComponent)
      },
      {
        path: 'reports/:id',
        loadComponent: () =>
          import('./features/reports/report-detail/report-detail.component').then(m => m.ReportDetailComponent)
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./features/student/profile/student-profile.component').then(m => m.StudentProfileComponent)
      }
    ]
  },

  // Administrator Protected Routes (Layout with Admin Mode)
  {
    path: 'admin',
    component: MainLayoutComponent,
    canActivate: [authGuard, adminGuard],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/admin/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent)
      },
      {
        path: 'participations',
        loadComponent: () =>
          import('./features/admin/participations-management/admin-participations.component').then(m => m.AdminParticipationsComponent)
      },
      {
        path: 'actions',
        loadComponent: () =>
          import('./features/admin/actions-management/admin-actions.component').then(m => m.AdminActionsComponent)
      },
      {
        path: 'actions/new',
        loadComponent: () =>
          import('./features/admin/action-form/action-form.component').then(m => m.ActionFormComponent)
      },
      {
        path: 'actions/:id/edit',
        loadComponent: () =>
          import('./features/admin/action-form/action-form.component').then(m => m.ActionFormComponent)
      },
      {
        path: 'actions/:id',
        loadComponent: () =>
          import('./features/activities/activity-detail/activity-detail.component').then(m => m.ActivityDetailComponent)
      },
      {
        path: 'reports',
        loadComponent: () =>
          import('./features/admin/reports-management/admin-reports.component').then(m => m.AdminReportsComponent)
      },
      {
        path: 'reports/:id',
        loadComponent: () =>
          import('./features/reports/report-detail/report-detail.component').then(m => m.ReportDetailComponent)
      },
      {
        path: 'students',
        loadComponent: () =>
          import('./features/admin/students-management/admin-students.component').then(m => m.AdminStudentsComponent)
      },
      {
        path: 'students/new',
        loadComponent: () =>
          import('./features/admin/student-form/student-form.component').then(m => m.StudentFormComponent)
      },
      {
        path: 'students/:id/edit',
        loadComponent: () =>
          import('./features/admin/student-form/student-form.component').then(m => m.StudentFormComponent)
      },
      {
        path: 'students/:id',
        loadComponent: () =>
          import('./features/admin/student-detail/student-detail.component').then(m => m.StudentDetailComponent)
      },
      {
        path: 'referentials',
        loadComponent: () =>
          import('./features/admin/referentials-management/admin-referentials.component').then(m => m.AdminReferentialsComponent)
      }
    ]
  },

  // 404 Not Found Wildcard
  {
    path: '**',
    loadComponent: () => import('./features/not-found/not-found.component').then(m => m.NotFoundComponent)
  }
];
