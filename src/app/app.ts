import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { DialogoComponent } from './shared/dialogo/dialogo.component';

@Component({
  imports: [RouterOutlet, DialogoComponent],
  selector: 'app-root',
  styleUrl: './app.css',
  template: `
    <router-outlet />
    <app-dialogo />
  `,
})
export class App {}
