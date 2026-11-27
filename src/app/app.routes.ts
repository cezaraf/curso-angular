import { Routes } from '@angular/router';

import { authGuard } from './auth/auth.guard';
import { Layout } from './layout/layout';

export const routes: Routes = [
  {
    path: '',
    component: Layout,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'tipo-exame' },
      {
        path: 'tipo-exame',
        title: 'Tipo de exame',
        loadComponent: () => import('./pages/tipo-exame/tipo-exame.component').then((m) => m.TipoExameComponent),
      },
      {
        path: 'paciente',
        title: 'Paciente',
        loadComponent: () => import('./pages/paciente/paciente').then((m) => m.Paciente),
      },
      {
        path: 'exame',
        title: 'Exame',
        loadComponent: () => import('./pages/exame/exame').then((m) => m.Exame),
      },
      {
        path: 'pedido',
        title: 'Pedido',
        loadComponent: () => import('./pages/pedido/pedido').then((m) => m.Pedido),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];

