import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ActivatedRoute,
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import Keycloak from 'keycloak-js';
import { filter } from 'rxjs';
import { ItemMenu } from '../dto/dto';
import { CabecalhoService } from './cabecalho.service';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-layout',
  styleUrl: './layout.component.css',
  templateUrl: './layout.component.html',
})
export class LayoutComponent {
  private keycloak: Keycloak = inject(Keycloak);
  private router: Router = inject(Router);
  private activatedRoute: ActivatedRoute = inject(ActivatedRoute);
  private cabecalhoService: CabecalhoService = inject(CabecalhoService);

  protected readonly cabecalho = this.cabecalhoService.cabecalho;

  protected readonly menu: ItemMenu[] = [
    {
      rota: '/tipo-exame',
      rotulo: 'Tipo de exame',
    },
    {
      rota: '/paciente',
      rotulo: 'Paciente',
    },
    {
      rota: '/exame',
      rotulo: 'Exame',
    },
    {
      rota: '/pedido',
      rotulo: 'Pedido',
    },
  ];

  protected readonly usuario: string =
    this.keycloak.tokenParsed?.['name'] ??
    this.keycloak.tokenParsed?.['preferred_username'] ??
    '---';

  constructor() {
    this.cabecalhoService.atualizarTituloRota(this.activatedRoute);

    this.router.events
      .pipe(
        filter((evento) => evento instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.cabecalhoService.atualizarTituloRota(this.activatedRoute);
      });
  }

  protected aoAtivarRota(): void {
    this.cabecalhoService.atualizarTituloRota(this.activatedRoute);
  }

  protected aoDesativarRota(): void {
    this.cabecalhoService.limpar();
  }

  protected logout() {
    this.keycloak.logout({ redirectUri: window.location.origin });
  }
}
