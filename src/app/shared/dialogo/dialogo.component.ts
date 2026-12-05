import { Component, inject, OnDestroy, ViewEncapsulation } from '@angular/core';
import { DialogoService } from './dialogo.service';

@Component({
  selector: 'app-dialogo',
  template: '',
  styleUrl: './dialogo.component.css',
  encapsulation: ViewEncapsulation.None,
})
export class DialogoComponent implements OnDestroy {
  private readonly dialogoService = inject(DialogoService);

  ngOnDestroy(): void {
    this.dialogoService.fecharTodos();
  }
}
