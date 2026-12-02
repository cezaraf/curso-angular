import {Component, inject, OnInit, signal, WritableSignal} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {TipoExameService} from '../tipo-exame.service';
import {Page, PAGE_DEFAULT, Pageable, PAGEABLE_DEFAULT, TipoExame, TipoExameFiltro} from '../../../dto/dto';
import {lastValueFrom} from 'rxjs';
import {Router, RouterLink} from '@angular/router';
import {JsonPipe} from '@angular/common';

@Component({
  imports: [
    RouterLink
  ],
  providers: [HttpClient],
  selector: 'app-tipo-exame',
  styleUrl: './tipo-exame-listagem.component.css',
  templateUrl: './tipo-exame-listagem.component.html',
})
export class TipoExameListagemComponent implements OnInit {
  private router: Router = inject(Router)
  private service: TipoExameService = inject(TipoExameService)
  tiposExame: WritableSignal<Page<TipoExame>> = signal(PAGE_DEFAULT)
  pageable: Pageable = {...PAGEABLE_DEFAULT, sort: "codigo,asc"}
  filtros: TipoExameFiltro | any = {}
  private timeoutId: undefined | number = undefined;

  async ngOnInit() {
    await this.listarTiposExame();
  }

  private async listarTiposExame() {
    const tiposExame$ = this.service.listar(this.pageable, this.filtros)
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

  editar(tipoExame: TipoExame) {
    this.router.navigate(["/tipo-exame", tipoExame.id], {state: tipoExame})
  }

  excluir(tipoExame: TipoExame) {
    if (confirm(`Você realmente deseja excluir o tipo de exame ${tipoExame.nome}?`)) {
      this.service.excluir(tipoExame.id)
        .subscribe({
          next: () => this.listarTiposExame(),
          error: (mensagemErro) => alert(mensagemErro)
        })
    }
  }

  protected async filtrar(campo: string, input: HTMLInputElement) {
    this.debounce(async () => {
      if (input.value === '') {
        delete this.filtros[campo]
      } else {
        this.filtros[campo] = input.value
      }
      await this.listarTiposExame()
    })()
  }

  debounce(fn: () => {}, delay = 500) {
    return () => {
      clearTimeout(this.timeoutId);
      this.timeoutId = setTimeout(() => {
        fn()
      }, delay);
    };
  }

}
