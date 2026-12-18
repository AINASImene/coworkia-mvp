import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: 'dashboard',
    component: DashboardComponent,
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./pages/register/register.component').then((m) => m.RegisterComponent),
  },
  {
    path: 'zones',
    loadComponent: () => import('./pages/zones/zones.component').then((m) => m.ZonesComponent),
  },
  {
    path: 'workstations',
    loadComponent: () =>
      import('./pages/workstations/workstations.component').then((m) => m.WorkstationsComponent),
  },
  {
    path: 'reservations',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/reservations/reservations.component').then((m) => m.ReservationsComponent),
  },
  {
    path: 'occupancy',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/occupancy/occupancy.component').then((m) => m.OccupancyComponent),
  },
  {
    path: '**',
    redirectTo: 'dashboard',
  },
];
