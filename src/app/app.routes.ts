import { Routes } from '@angular/router';
import { adminGuard } from './core/auth/admin-guard';
import { authGuard } from './core/auth/auth-guard';

export const routes: Routes = [
  {
    path: 'login',
    title: 'Iniciar sesión · WePlanet',
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: 'register',
    title: 'Crear cuenta · WePlanet',
    loadComponent: () => import('./features/auth/register/register').then((m) => m.Register),
  },
  {
    path: '',
    loadComponent: () => import('./layouts/main-layout/main-layout').then((m) => m.MainLayout),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard',
      },
      {
        path: 'dashboard',
        title: 'Mis viajes · WePlanet',
        loadComponent: () => import('./features/trips/trip-list/trip-list').then((m) => m.TripList),
      },
      {
        path: 'trips/new',
        title: 'Nuevo viaje · WePlanet',
        loadComponent: () => import('./features/trips/trip-form/trip-form').then((m) => m.TripForm),
      },
      {
        path: 'trips/:id/edit',
        title: 'Editar viaje · WePlanet',
        loadComponent: () => import('./features/trips/trip-form/trip-form').then((m) => m.TripForm),
      },
      {
        path: 'trips/:id',
        title: 'Viaje · WePlanet',
        loadComponent: () =>
          import('./features/trips/trip-detail/trip-detail').then((m) => m.TripDetail),
      },
      {
        path: 'calendar',
        title: 'Calendario · WePlanet',
        loadComponent: () => import('./features/calendar/calendar').then((m) => m.Calendar),
      },
      {
        path: 'profile',
        title: 'Mi perfil · WePlanet',
        loadComponent: () => import('./features/profile/profile').then((m) => m.Profile),
      },
      {
        path: 'notifications',
        title: 'Notificaciones · WePlanet',
        loadComponent: () =>
          import('./features/notifications/notifications').then((m) => m.Notifications),
      },
      {
        path: 'admin',
        title: 'Administración · WePlanet',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./features/admin/admin-panel/admin-panel').then((m) => m.AdminPanel),
      },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
