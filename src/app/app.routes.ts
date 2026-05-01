import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'login',
    canActivate: [guestGuard()],
    loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    canActivate: [guestGuard()],
    loadComponent: () => import('./pages/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'dashboard',
    canActivate: [authGuard()],
    loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'clients',
    canActivate: [authGuard(['admin', 'superadmin'])],
    loadComponent: () => import('./pages/clients/clients.component').then(m => m.ClientsComponent)
  },
  {
    path: 'credit-request',
    canActivate: [authGuard()],
    loadComponent: () => import('./pages/credit-request/credit-request.component').then(m => m.CreditRequestComponent)
  },
  {
    path: 'tracking',
    canActivate: [authGuard(['admin', 'superadmin'])],
    loadComponent: () => import('./pages/tracking/tracking.component').then(m => m.TrackingComponent)
  },
  {
    path: 'users',
    canActivate: [authGuard(['superadmin'])],
    loadComponent: () => import('./pages/users/users.component').then(m => m.UsersComponent)
  },
  { path: '**', redirectTo: 'login' }
];
