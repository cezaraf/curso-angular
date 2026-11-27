import {Component, inject} from '@angular/core';
import {RouterLink, RouterOutlet} from '@angular/router';
import Keycloak from 'keycloak-js';

@Component({
  imports: [
    RouterOutlet,
    RouterLink
  ],
  selector: 'app-layout',
  styleUrl: './layout.css',
  templateUrl: './layout.html',
})
export class Layout {

  private keycloak: Keycloak = inject(Keycloak)

  protected logout() {
    this.keycloak.logout()
  }
}
