import {Component, inject, OnInit, signal, WritableSignal} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {TipoExameService} from './tipo-exame.service';
import {Page, PAGE_DEFAULT, Pageable, PAGEABLE_DEFAULT, TipoExame} from '../../dto/dto';
import {lastValueFrom} from 'rxjs';

@Component({
  imports: [],
  providers: [HttpClient],
  selector: 'app-tipo-exame',
  styleUrl: './tipo-exame.component.css',
  templateUrl: './tipo-exame.component.html',
})
export class TipoExameComponent implements OnInit {
  private service: TipoExameService = inject(TipoExameService)
  tiposExame: WritableSignal<Page<TipoExame>> = signal(PAGE_DEFAULT)
  pageable: Pageable = { ...PAGEABLE_DEFAULT, sort: "codigo,asc" }

  async ngOnInit() {
    await this.listarTiposExame();
  }

  private async listarTiposExame() {
    const tiposExame$ = this.service.listar(this.pageable)
    const tiposExame = await lastValueFrom(tiposExame$)
    this.tiposExame.update(() => tiposExame)
  }

  protected ehParaExibirBotaoAnterior() {
    return this.tiposExame()?.page?.number == 0
  }

  protected async paginaAnterior() {
    this.pageable.page--
    await this.listarTiposExame()
  }

  protected async proximaPagina() {
    this.pageable.page++
    await this.listarTiposExame()
  }

  protected ehParaExibirBotaoProximo() {
    return (this.tiposExame()?.page?.number + 1) == this.tiposExame()?.page?.totalPages
  }
}
