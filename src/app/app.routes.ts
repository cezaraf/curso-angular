import { Routes } from '@angular/router';

import { authGuard } from './auth/auth.guard';
import { LayoutComponent } from './layout/layout.component';

export const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'tipo-exame' },
      {
        path: 'tipo-exame',
        title: 'Tipo de exame',
        loadComponent: () => import('./pages/tipo-exame/listagem/tipo-exame-listagem.component').then((m) => m.TipoExameListagemComponent),
      },
      {
        path: 'tipo-exame/novo',
        title: 'Cadastro de Tipo de Exame',
        data: {
          role: "1234"
        },
        loadComponent: () => import('./pages/tipo-exame/formulario/tipo-exame-formulario.component').then((m) => m.TipoExameFormularioComponent),
      },
      {
        path: 'tipo-exame/:id',
        title: 'Edição de Tipo de Exame',
        data: {
          role: "1234"
        },
        loadComponent: () => import('./pages/tipo-exame/formulario/tipo-exame-formulario.component').then((m) => m.TipoExameFormularioComponent),
      },
      {
        path: 'paciente',
        title: 'Paciente',
        loadComponent: () =>
          import('./pages/paciente/listagem/paciente-listagem.component').then(
            (m) => m.PacienteListagemComponent,
          ),
      },
      {
        path: 'paciente/novo',
        title: 'Cadastro de Paciente',
        loadComponent: () =>
          import('./pages/paciente/formulario/paciente-formulario.component').then(
            (m) => m.PacienteFormularioComponent,
          ),
      },
      {
        path: 'paciente/:id',
        title: 'Edição de Paciente',
        loadComponent: () =>
          import('./pages/paciente/formulario/paciente-formulario.component').then(
            (m) => m.PacienteFormularioComponent,
          ),
      },
      {
        path: 'exame',
        title: 'Exame',
        loadComponent: () =>
          import('./pages/exame/listagem/exame-listagem.component').then(
            (m) => m.ExameListagemComponent,
          ),
      },
      {
        path: 'exame/novo',
        title: 'Cadastro de Exame',
        loadComponent: () =>
          import('./pages/exame/formulario/exame-formulario.component').then(
            (m) => m.ExameFormularioComponent,
          ),
      },
      {
        path: 'exame/:id',
        title: 'Edição de Exame',
        loadComponent: () =>
          import('./pages/exame/formulario/exame-formulario.component').then(
            (m) => m.ExameFormularioComponent,
          ),
      },
      {
        path: 'pedido',
        title: 'Pedido',
        loadComponent: () =>
          import('./pages/pedido/listagem/pedido-listagem.component').then(
            (m) => m.PedidoListagemComponent,
          ),
      },
      {
        path: 'pedido/novo',
        title: 'Cadastro de Pedido',
        loadComponent: () =>
          import('./pages/pedido/formulario/pedido-formulario.component').then(
            (m) => m.PedidoFormularioComponent,
          ),
      },
      {
        path: 'pedido/:id',
        title: 'Edição de Pedido',
        loadComponent: () =>
          import('./pages/pedido/formulario/pedido-formulario.component').then(
            (m) => m.PedidoFormularioComponent,
          ),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];

